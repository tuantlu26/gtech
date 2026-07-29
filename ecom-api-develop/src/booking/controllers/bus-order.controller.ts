import {
  Controller,
  Post,
  Get,
  Put,
  Param,
  Body,
  Query,
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  ValidationPipe,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { BusOrderService } from '../services/bus-order.service';
import { CreateBusOrderDto } from '../dto/create-bus-order.dto';
import { BusOrderResponseDto } from '../dto/bus-order-response.dto';
import { UpdateOrderStatusDto } from '../dto/update-order-status.dto';
import { TicketLookupDto } from '../dto/ticket-lookup.dto';
import { BusOrderFiltersDto } from '../dto/bus-order-filters.dto';
import {
  isQrCodeExpired,
  getQrRemainingTime,
} from '../../shared/utils/qr-expiration.utils';
import { BusOrderStatus } from '../entities/bus-order.entity';

@ApiTags('Orders')
@Controller('api/v1/orders')
export class BusOrderController {
  constructor(private readonly busOrderService: BusOrderService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new bus order' })
  @ApiResponse({
    status: 201,
    description: 'Order created successfully',
    type: BusOrderResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation failed',
  })
  async createOrder(
    @Body(ValidationPipe) createOrderDto: CreateBusOrderDto,
  ): Promise<BusOrderResponseDto> {
    return await this.busOrderService.createBusOrder(createOrderDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  @ApiResponse({
    status: 200,
    description: 'Order details',
    type: BusOrderResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  async getOrderById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<BusOrderResponseDto> {
    const order = await this.busOrderService.getOrderById(id);
    if (!order) {
      throw new BadRequestException('Order not found');
    }

    return this.busOrderService.mapToResponseDto(order);
  }

  @Get(':id/payment-status')
  @ApiResponse({
    status: 200,
    description: 'Payment status',
    type: 'string',
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  @ApiOperation({ summary: 'Check order payment status' })
  async checkPaymentStatus(@Param('id', ParseUUIDPipe) id: string) {
    return await this.busOrderService.checkPaymentStatus(id);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all orders with filtering and pagination',
    description:
      'Retrieve all bus orders with optional filters for ticket number, departure date, status, and other search parameters',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page',
    example: 20,
  })
  @ApiQuery({
    name: 'ticket_number',
    required: false,
    description: 'Filter by ticket number',
    example: 'TKT-20241230-0001',
  })
  @ApiQuery({
    name: 'departure_date',
    required: false,
    description: 'Filter by departure date (YYYY-MM-DD)',
    example: '2024-12-30',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter by order status',
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'failed'],
  })
  @ApiQuery({
    name: 'payment_status',
    required: false,
    description: 'Filter by payment status',
    enum: ['pending', 'paid', 'failed', 'refunded'],
  })
  @ApiQuery({
    name: 'order_number',
    required: false,
    description: 'Search by order number',
    example: 'BO202412300001',
  })
  @ApiQuery({
    name: 'customer_name',
    required: false,
    description: 'Search by customer name',
    example: 'John Doe',
  })
  @ApiQuery({
    name: 'customer_phone',
    required: false,
    description: 'Search by customer phone',
    example: '+84901234567',
  })
  @ApiResponse({
    status: 200,
    description: 'List of orders with filters applied',
    schema: {
      type: 'object',
      properties: {
        orders: {
          type: 'array',
          items: { $ref: '#/components/schemas/BusOrderResponseDto' },
        },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
        totalPages: { type: 'number' },
      },
    },
  })
  async getAllOrders(@Query(ValidationPipe) filters: BusOrderFiltersDto) {
    const result = await this.busOrderService.getAllOrdersWithFilters(filters);
    return {
      orders: result.orders.map((order) =>
        this.busOrderService.mapToResponseDto(order),
      ),
      total: result.total,
      page: filters.page || 1,
      limit: filters.limit || 20,
      totalPages: Math.ceil(result.total / (filters.limit || 20)),
    };
  }

  @Put(':id/status')
  @ApiOperation({
    summary: 'Test paid flow - Update order to paid and issue tickets',
    description:
      'Testing endpoint to simulate payment confirmation and ticket issuance flow',
  })
  @ApiResponse({
    status: 200,
    description: 'Order status updated successfully',
    type: BusOrderResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation failed or order not found',
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  async updateOrderStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ValidationPipe) updateStatusDto: UpdateOrderStatusDto,
  ): Promise<BusOrderResponseDto> {
    console.log('🔥 API CALLED - Update Order Status:', {
      orderId: id,
      requestBody: updateStatusDto,
      timestamp: new Date().toISOString(),
    });

    try {
      const result = await this.busOrderService.updatePaymentStatus(
        id,
        updateStatusDto,
      );
      console.log('✅ API SUCCESS - Order Status Updated:', {
        orderId: id,
        paymentStatus: result.payment_status,
        status: result.status,
        ticketCount: result.tickets?.length || 0,
      });
      return result;
    } catch (error) {
      console.error('❌ API ERROR - Update Order Status Failed:', {
        orderId: id,
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  @Post('tickets/lookup')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Lookup ticket by phone number and ticket number',
    description:
      'Tìm kiếm thông tin vé dựa trên số điện thoại và mã vé. Số điện thoại sẽ được tự động chuẩn hóa để hỗ trợ nhiều định dạng (+84985507055, 0985507055, 84985507055)',
  })
  @ApiResponse({
    status: 200,
    description: 'Ticket found successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            ticket_number: { type: 'string' },
            external_ticket_id: { type: 'string' },
            bus_schedule_id: { type: 'string' },
            dropoff_id: { type: 'string' },
            departure_date: { type: 'string' },
            quantity: { type: 'number' },
            price: { type: 'number' },
            status: { type: 'string' },
            departure_location: { type: 'string' },
            arrival_location: { type: 'string' },
            departure_time: { type: 'string' },
            arrival_time: { type: 'string' },
            seat_number: { type: 'string' },
            bus_order: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                order_number: { type: 'string' },
                customer_name: { type: 'string' },
                customer_phone: { type: 'string' },
                status: { type: 'string' },
                payment_status: { type: 'string' },
                total_amount: { type: 'number' },
                created_at: { type: 'string' },
              },
            },
          },
        },
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Ticket not found',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
        error: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation failed',
  })
  async lookupTicket(@Body(ValidationPipe) ticketLookupDto: TicketLookupDto) {
    const { phone_number, ticket_number } = ticketLookupDto;

    try {
      const ticket = await this.busOrderService.lookupTicket(
        phone_number,
        ticket_number,
      );

      console.log('🚀 ~ BusOrderController ~ lookupTicket ~ ticket:', ticket);

      if (!ticket) {
        return {
          success: false,
          message: 'Không tìm thấy vé với thông tin đã cung cấp',
          error: 'TICKET_NOT_FOUND',
        };
      }

      return {
        success: true,
        data: {
          id: ticket.id,
          ticket_number: ticket.ticket_number,
          external_ticket_id: ticket.external_ticket_id,
          bus_schedule_id: ticket.bus_schedule_id,
          dropoff_id: ticket.dropoff_id,
          departure_date: ticket.departure_date,
          quantity: ticket.quantity,
          price: ticket.price,
          status: ticket.status,
          ticket_type: ticket.ticket_type,
          departure_location: ticket.departure_location,
          arrival_location: ticket.arrival_location,
          departure_time:
            ticket.departure_time ||
            ticket.external_ticket_data?.departure_time ||
            '00:00:00',
          arrival_time:
            ticket.arrival_time ||
            ticket.external_ticket_data?.arrival_time ||
            '00:00:00',
          seat_number: ticket.seat_number,
          created_at: ticket.created_at,
          updated_at: ticket.updated_at,
          // Include busSchedule and busDropoff for frontend compatibility
          busSchedule: ticket.busSchedule || {
            id: ticket.bus_schedule_id,
            departure_time:
              ticket.departure_time ||
              ticket.external_ticket_data?.departure_time ||
              '00:00:00',
            arrival_time:
              ticket.arrival_time ||
              ticket.external_ticket_data?.arrival_time ||
              '00:00:00',
            price: parseFloat(ticket.price as string) || 0,
            available_seats: 0,
            status: 'active',
            bus: {
              id: 'unknown',
              license_plate: 'N/A',
              brand: 'N/A',
              model: 'N/A',
              bus_type: 'chair',
              seats: 35,
              description: 'Thông tin xe buýt đang được cập nhật',
              is_active: true,
              fleet: {
                id: 'unknown',
                name: 'Công ty vận tải',
                description: 'Thông tin nhà xe đang được cập nhật',
                policy: '',
                phone_number: '',
              },
            },
            departure_place: {
              id: 0,
              name: ticket.departure_location || 'Điểm đi',
              type: 'station',
              code: 'DEP',
            },
          },
          busDropoff: ticket.busDropoff || {
            id: ticket.dropoff_id,
            location_name: ticket.arrival_location || 'Điểm đến',
            duration_minutes: 120,
            ticket_price: parseFloat(ticket.price as string) || 0,
            dropoff_order: 1,
            arrival_place: {
              id: 0,
              name: ticket.arrival_location || 'Điểm đến',
              type: 'station',
              code: 'ARR',
            },
          },
          order: ticket.bus_order
            ? {
                id: ticket.bus_order.id,
                order_number: ticket.bus_order.order_number,
                customer_name: ticket.bus_order.customer_name,
                customer_phone: ticket.bus_order.customer_phone,
                customer_email: ticket.bus_order.customer_email,
                status: ticket.bus_order.status,
                payment_status: ticket.bus_order.payment_status,
                payment_method: ticket.bus_order.payment_method,
                total_amount: ticket.bus_order.total_amount,
                notes: ticket.bus_order.notes,
                created_at: ticket.bus_order.created_at,
                updated_at: ticket.bus_order.updated_at,
              }
            : null,
        },
        message: 'Tìm thấy thông tin vé thành công',
      };
    } catch (error) {
      console.error('❌ TICKET LOOKUP ERROR:', {
        phone_number,
        ticket_number,
        error: error.message,
        stack: error.stack,
      });

      return {
        success: false,
        message: 'Có lỗi xảy ra khi tìm kiếm vé',
        error: 'INTERNAL_SERVER_ERROR',
      };
    }
  }

  @Get(':id/qr-status')
  @ApiOperation({
    summary: 'Check QR code status',
    description: 'Check if QR code is still valid and get remaining time',
  })
  @ApiResponse({
    status: 200,
    description: 'QR code status retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        orderId: {
          type: 'string',
          example: '123e4567-e89b-12d3-a456-426614174000',
        },
        isExpired: { type: 'boolean', example: false },
        remainingTimeSeconds: { type: 'number', example: 45 },
        expiresAt: { type: 'string', example: '2024-01-01T00:01:00Z' },
        orderStatus: { type: 'string', example: 'pending' },
        message: {
          type: 'string',
          example:
            'QR code has expired. Order has been marked as failed. Please create a new order.',
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  async getQrStatus(@Param('id', ParseUUIDPipe) id: string) {
    const order = await this.busOrderService.getOrderById(id);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const isExpired = isQrCodeExpired(order.qr_code_expires_at);
    const remainingTime = getQrRemainingTime(order.qr_code_expires_at);

    // If QR is expired but order is still pending, mark it as failed
    if (
      isExpired &&
      order.status === BusOrderStatus.PENDING &&
      order.payment_status === 'pending'
    ) {
      await this.busOrderService.markOrderAsFailed(id, 'QR code expired');
    }

    return {
      orderId: id,
      isExpired,
      remainingTimeSeconds: remainingTime,
      expiresAt: order.qr_code_expires_at,
      orderStatus: order.status.toLowerCase(),
      ...(isExpired && {
        message:
          'QR code has expired. Order has been marked as failed. Please create a new order.',
      }),
    };
  }

  @Get('admin/test')
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({
    status: 200,
    description: 'Service is healthy',
  })
  async healthCheck(): Promise<{ message: string; timestamp: string }> {
    return {
      message: 'Bus order service is running',
      timestamp: new Date().toISOString(),
    };
  }
}
