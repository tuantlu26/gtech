import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UseGuards,
  Req,
  Query,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CalculateOrderPriceDto, CreateOrderDto } from './dto/create-order.dto';
import { CreateExternalOrderDto } from './dto/create-external-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatisticsQueryDto } from './dto/order-statistics-query.dto';
import { OrderStatisticsResponseDto } from './dto/order-statistics-response.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiSecurity,
} from '@nestjs/swagger';
import { Order } from './entities/order.entity';
import { Auth } from '../auth/decorators/auth.decorator';
import { FleetAccess } from '../auth/decorators/fleet-access.decorator';
import { FleetPermissionGuard } from '../auth/guards/fleet-permission.guard';
import { ApiKeyGuard } from '../auth/guards/api-key.guard';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('orders')
@Auth()
@Controller({
  path: 'orders',
  version: '1',
})
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @FleetAccess()
  @UseGuards(FleetPermissionGuard)
  @ApiOperation({
    summary: 'Create a new order with issuer tracking',
    description:
      'Creates a new order and tracks which employee and fleet issued it. Retailers can only create orders for their assigned fleets.',
  })
  @ApiResponse({
    status: 201,
    description: 'The order has been successfully created.',
    type: Order,
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - No access to required fleet.',
  })
  create(@Body() createOrderDto: CreateOrderDto, @Req() request: any) {
    const { user } = request;
    return this.orderService.createOrderWithIssuer(
      createOrderDto,
      user.id,
      user.role,
    );
  }

  @Post('external')
  @Public()
  @UseGuards(ApiKeyGuard)
  @ApiOperation({
    summary: 'Create a new order from external service',
    description:
      'Creates a new order from an external service using API key authentication. This endpoint allows other services to create orders and issue tickets without user authentication.',
  })
  @ApiSecurity('api-key', ['x-api-key'])
  @ApiResponse({
    status: 201,
    description: 'The order has been successfully created by external service.',
    type: Order,
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing API key.',
  })
  createFromExternalService(@Body() createOrderDto: CreateExternalOrderDto) {
    return this.orderService.createFromExternalSystem(createOrderDto);
  }

  @Post('price')
  @Public()
  @UseGuards(ApiKeyGuard)
  async calculateOrderPrice(@Body() body: CalculateOrderPriceDto) {
    try {
      return await this.orderService.calculateOrderPrice(body);
    } catch (error) {
      console.log('🚀 ~ order.controller.ts:98: error=', error);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all orders' })
  @ApiResponse({
    status: 200,
    description: 'List of all orders.',
    type: [Order],
  })
  findAll() {
    return this.orderService.findAll();
  }

  @Get('statistics')
  @ApiOperation({
    summary: 'Get order statistics',
    description: `
      Retrieve comprehensive order statistics including ticket counts, payment method breakdowns, and employee performance data.

      **Filters:**
      - Date Range: Filter by date range (start_date, end_date)
      - Employee: Filter by specific employee (employee_id)
      - Ticket Issuer: Filter by who issued the tickets (ticket_issuer_id)
      - Sales Channel: Filter by sales channel (online, counter)
      - Search: Search across ticket number, customer name, phone, and email within orders

      **Access Control:**
      - Admin/Manager: Can see all statistics regardless of employee_id filter
      - Retailer: Can see statistics from their assigned fleets when no employee_id is provided
    `,
  })
  @ApiResponse({
    status: 200,
    description: 'Order statistics retrieved successfully.',
    type: OrderStatisticsResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  getStatistics(
    @Query() queryDto: OrderStatisticsQueryDto,
    @Req() request: any,
  ) {
    const { user } = request;
    return this.orderService.getOrderStatistics(queryDto, user.id, user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a single order by ID' })
  @ApiParam({ name: 'id', description: 'Order ID', type: String })
  @ApiResponse({
    status: 200,
    description: 'The found order record',
    type: Order,
  })
  @ApiResponse({ status: 404, description: 'Order not found.' })
  findOne(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an existing order' })
  @ApiParam({ name: 'id', description: 'Order ID', type: String })
  @ApiResponse({
    status: 200,
    description: 'The order has been successfully updated.',
    type: Order,
  })
  @ApiResponse({ status: 404, description: 'Order not found.' })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.orderService.update(id, updateOrderDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an order' })
  @ApiParam({ name: 'id', description: 'Order ID', type: String })
  @ApiResponse({
    status: 200,
    description: 'The order has been successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Order not found.' })
  remove(@Param('id') id: string) {
    return this.orderService.remove(id);
  }

  @Post('reservations/:reservationReference/activate')
  @Public()
  @UseGuards(ApiKeyGuard)
  @ApiOperation({
    summary: 'Activate reserved tickets after payment confirmation',
    description:
      'Changes ticket status from RESERVED to ACTIVE after successful payment. Used by external booking systems.',
  })
  @ApiParam({
    name: 'reservationReference',
    description: 'Reservation reference',
    type: String,
  })
  @ApiSecurity('api-key', ['x-api-key'])
  @ApiResponse({
    status: 200,
    description: 'Tickets have been successfully activated.',
  })
  @ApiResponse({ status: 404, description: 'No reserved tickets found.' })
  @ApiResponse({ status: 400, description: 'Reservation has expired.' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing API key.',
  })
  activateReservedTickets(
    @Param('reservationReference') reservationReference: string,
  ) {
    return this.orderService.activateReservedTickets(reservationReference);
  }

  @Post('reservations/:reservationReference/cancel')
  @Public()
  @UseGuards(ApiKeyGuard)
  @ApiOperation({
    summary: 'Cancel reserved tickets',
    description:
      'Changes ticket status from RESERVED to CANCELLED when payment fails or times out. Used by external booking systems.',
  })
  @ApiParam({
    name: 'reservationReference',
    description: 'Reservation reference',
    type: String,
  })
  @ApiSecurity('api-key', ['x-api-key'])
  @ApiResponse({
    status: 200,
    description: 'Tickets have been successfully cancelled.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing API key.',
  })
  cancelReservedTickets(
    @Param('reservationReference') reservationReference: string,
  ) {
    return this.orderService.cancelReservedTickets(reservationReference);
  }
}
