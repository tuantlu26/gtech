import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import {
  BusOrder,
  BusOrderStatus,
  PaymentStatus,
  PaymentMethod,
} from '../entities/bus-order.entity';
import { BusTicket, TicketStatus } from '../entities/bus-ticket.entity';
import {
  CreateBusOrderDto,
  CreateTicketDto,
} from '../dto/create-bus-order.dto';
import { BusOrderResponseDto } from '../dto/bus-order-response.dto';
import { UpdateOrderStatusDto } from '../dto/update-order-status.dto';
import { BusOrderFiltersDto } from '../dto/bus-order-filters.dto';
import { MicroserviceClientService } from '../../shared/services/microservice-client.service';
// TransportMicroserviceService removed - using MicroserviceClientService transport methods
import { BidvOpenApiService } from '../../bidv-openapi/bidv-openapi.service';
import { IBidvGenerateQrCodeReq } from '../../bidv-openapi/interfaces/bidv-openapi.interface';
import { generateAlphanumericCode } from '../../shared/utils/generate-random-code.utils';
import { normalizePhoneNumber } from '../../shared/utils/phone.utils';
import {
  isQrCodeExpired,
  getQrRemainingTime,
} from '../../shared/utils/qr-expiration.utils';
import { ReservationStatus } from '../entities/bus-order.entity';

// DTOs for fleet service communication (moved from fleet-service-client)
export interface CustomerInfoDto {
  name: string;
  phone: string;
  email?: string;
}

export interface TicketReservationDto {
  bus_schedule_id: string;
  dropoff_id: string;
  departure_date: string;
  quantity: number;
}

export interface CreateReservedTicketsDto {
  reservation_reference: string;
  customer: CustomerInfoDto;
  tickets: TicketReservationDto[];
  reservation_duration_minutes?: number;
}

export interface ReservedTicketResponseDto {
  id: string;
  ticket_number: string;
  bus_schedule_id: string;
  dropoff_id: string;
  departure_date: Date;
  price: number;
  reservation_reference: string;
  reserved_until: Date;
}

export interface CreateReservedTicketsResponse {
  success: boolean;
  tickets: ReservedTicketResponseDto[];
  reservation_expires_at: Date;
  total_amount: number;
  ticket_count: number;
}

export interface ExternalOrderRequest {
  system_id: string;
  payment_method: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  reservation_reference?: string; // Add reservation_reference for RESERVED tickets
  tickets: {
    bus_schedule_id: string;
    dropoff_id: string;
    departure_date: string;
    quantity: number;
  }[];
}

export interface ExternalOrderResponse {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  payment_method: string;
  total_amount: number;
  status: string;
  issued_by_system?: string;
  external_system_name?: string;
  reservation_reference?: string;
  reservation_expires_at?: string;
  created_at: string;
  updated_at: string;
  tickets: {
    id: string;
    ticket_number: string;
    bus_schedule_id: string;
    dropoff_id: string;
    external_order_id: string;
    departure_date: string;
    departure_time: string;
    price: number;
    customer_name: string;
    customer_phone: string;
    customer_email?: string;
    status: string;
    sale_channel: string;
    notes?: string;
    reservation_reference?: string;
    reserved_until?: string;
    created_at: string;
    updated_at: string;
    bus_schedule?: {
      id: string;
      bus_id: string;
      departure_place_id: number;
      departure_time: string;
      days_of_week: number[];
      price?: number;
      available_seats: number;
      status: string;
      notes?: string;
      is_active: boolean;
      created_at: string;
      updated_at: string;
      bus?: {
        id: string;
        license_plate: string;
        brand: string;
        model: string;
        bus_type: string;
        seats: number;
        description?: string;
        images?: any[];
        is_active: boolean;
        fleet_id: string;
        created_at: string;
        updated_at: string;
        fleet?: {
          id: string;
          name: string;
          description?: string;
          phone_number?: string;
          policy?: string;
          images?: any[];
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
      };
      departure_place?: {
        id: number;
        parentId?: number;
        type: string;
        name: string;
        tags: string;
        level: number;
        code: string;
      };
    };
    dropoff?: {
      id: string;
      bus_schedule_id: string;
      arrival_place_id: number;
      location_name: string;
      duration_minutes: number;
      ticket_price: number;
      dropoff_order: number;
      is_active: boolean;
      created_at: string;
      updated_at: string;
      arrival_place?: {
        id: number;
        parentId?: number;
        type: string;
        name: string;
        tags: string;
        level: number;
        code: string;
      };
    };
  }[];
}

export interface ICalculateOrderPriceResponse {
  totalAmount: number;
  dataTickets: Record<string, number>;
}

export interface ICalculateOrderTicket {
  id: string;
  quantity: number;
  dropoff_id: string;
}

@Injectable()
export class BusOrderService {
  private readonly logger = new Logger(BusOrderService.name);
  private readonly externalServiceName = 'fleet-service';
  private readonly systemId = '1Platform';

  constructor(
    @InjectRepository(BusOrder)
    private readonly busOrderRepository: Repository<BusOrder>,
    @InjectRepository(BusTicket)
    private readonly busTicketRepository: Repository<BusTicket>,
    private readonly microserviceClient: MicroserviceClientService,
    private readonly configService: ConfigService,
    private readonly bidvOpenApiService: BidvOpenApiService,
    // transportService removed - using microserviceClient transport methods
  ) {}

  async checkPaymentStatus(orderId: string) {
    const order = await this.busOrderRepository.findOneBy({
      id: orderId,
    });
    if (!order) throw new NotFoundException('order not found');

    return order.payment_status;
  }

  private async calculateOrderPrice(
    tickets: CreateTicketDto[],
  ): Promise<ICalculateOrderPriceResponse> {
    const requestId = this.generateRequestId();

    this.logger.debug(
      `[${requestId}] Calculate order price by external system`,
      {
        serviceName: this.externalServiceName,
      },
    );

    try {
      const body: ICalculateOrderTicket[] = tickets.map((item, index) => ({
        dropoff_id: item.dropoff_id,
        id: `temp_${index}`, // Generate temporary ID for calculation
        quantity: item.quantity,
      }));

      const response =
        await this.microserviceClient.request<ICalculateOrderPriceResponse>(
          this.externalServiceName,
          '/orders/price',
          {
            method: 'POST',
            data: {
              tickets: body,
            },
          },
        );

      this.logger.log(
        `[${requestId}] Successfully calculate order price by external system`,
        {
          totalAmount: response.totalAmount,
        },
      );

      return response;
    } catch (error) {
      this.logger.error(
        `[${requestId}] Failed to calculate order price by external system`,
        {
          error: error.message,
        },
      );

      throw error;
    }
  }

  /**
   * Create bus order with ticket reservation (prevents overbooking)
   */
  async createBusOrder(
    createOrderDto: CreateBusOrderDto,
  ): Promise<BusOrderResponseDto> {
    this.logger.log('Creating bus order with ticket reservation', {
      customerName: createOrderDto.customer_name,
      customerPhone: createOrderDto.customer_phone,
      ticketCount: createOrderDto.tickets.length,
    });

    try {
      // Step 1: Check availability in fleet service
      await this.checkTicketAvailability(createOrderDto.tickets);

      // Step 2: Generate unique reservation reference
      const reservationReference = this.generateReservationReference();

      // Step 3: Calculate order price (needed for local order creation)
      const orderPrice = await this.calculateOrderPrice(createOrderDto.tickets);

      // Step 4: Create local order with basic data (no external tickets yet)
      const localOrder = await this.createOrderLocally(
        createOrderDto,
        orderPrice,
      );

      // Step 5: Add reservation reference to the local order
      const reservationExpiresAt = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes
      await this.busOrderRepository.update(localOrder.id, {
        reservation_reference: reservationReference,
        reservation_status: ReservationStatus.RESERVED,
        reservation_expires_at: reservationExpiresAt,
        notes: `Order created with reservation: ${reservationReference}`,
      });

      // Step 5.1: Refetch the localOrder with updated reservation data
      const localOrderWithReservation = await this.busOrderRepository.findOne({
        where: { id: localOrder.id },
        relations: ['tickets', 'departure_place', 'arrival_place'],
      });

      // Step 6: Issue RESERVED tickets via external system (fleet service)
      this.logger.log('Issuing RESERVED tickets via external system', {
        orderId: localOrderWithReservation.id,
        customerName: createOrderDto.customer_name,
        reservationReference: reservationReference,
      });

      const externalResponse = await this.sendOrderToExternalSystem(
        createOrderDto,
        localOrderWithReservation,
        reservationReference, // Pass reservation reference to create RESERVED tickets
      );

      // Step 7: Update order with external response data and create local tickets
      const updatedOrder = await this.updateOrderWithExternalResponse(
        localOrderWithReservation,
        externalResponse,
      );

      // Step 8: Generate QR code for payment (2 minutes expiration to match reservation)
      const qrData = await this.generateQrCodeForOrder(updatedOrder);

      // Step 9: Update order with payment data
      const qrExpirationTime = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes
      const finalOrder = await this.updateOrderWithPaymentData(
        updatedOrder.id,
        qrData,
        qrExpirationTime,
      );

      this.logger.log('Successfully created order with RESERVED tickets', {
        orderId: finalOrder.id,
        orderNumber: finalOrder.order_number,
        reservationReference,
        externalOrderId: externalResponse.id,
        ticketCount: externalResponse.tickets?.length || 0,
        totalAmount: externalResponse.total_amount,
      });

      return this.mapToResponseDto(finalOrder);
    } catch (error) {
      this.logger.error('Failed to create bus order with ticket reservation', {
        error: error.message,
        stack: error.stack,
        customerName: createOrderDto.customer_name,
        customerPhone: createOrderDto.customer_phone,
      });
      throw error;
    }
  }

  /**
   * Create bus order with immediate ticket issuance to external system (OLD FLOW - DEPRECATED)
   */
  async createBusOrderLegacy(
    createOrderDto: CreateBusOrderDto,
  ): Promise<BusOrderResponseDto> {
    this.logger.log('Creating bus order with immediate ticket issuance', {
      customerName: createOrderDto.customer_name,
      customerPhone: createOrderDto.customer_phone,
      ticketCount: createOrderDto.tickets.length,
    });

    try {
      // Step 1: Check availability in fleet service
      await this.checkTicketAvailability(createOrderDto.tickets);

      // Step 2: Calculate order price
      const orderPrice = await this.calculateOrderPrice(createOrderDto.tickets);

      // Step 3: Create local order first
      const localOrder = await this.createOrderLocally(
        createOrderDto,
        orderPrice,
      );

      // Step 4: IMMEDIATELY issue tickets to external system
      this.logger.log('Immediately issuing tickets to external system', {
        orderId: localOrder.id,
        customerName: createOrderDto.customer_name,
      });

      const externalResponse = await this.sendOrderToExternalSystem(
        createOrderDto,
        localOrder,
      );

      // Step 5: Update order with external response data (populates external fields)
      const updatedOrder = await this.updateOrderWithExternalResponse(
        localOrder,
        externalResponse,
      );

      // Step 6: Generate QR code for payment (2 minutes expiration)
      const qrData = await this.generateQrCodeForOrder(updatedOrder);

      // Step 7: Update order with payment data
      // Create QR expiration time (2 minutes from now to match original behavior)
      const qrExpirationTime = new Date(Date.now() + 2 * 60 * 1000);
      const finalOrder = await this.updateOrderWithPaymentData(
        updatedOrder.id,
        qrData,
        qrExpirationTime,
      );

      this.logger.log(
        'Successfully created order with immediate external integration',
        {
          orderId: finalOrder.id,
          externalOrderId: finalOrder.external_order_id,
          hasExternalData: !!finalOrder.external_response_data,
          ticketCount: finalOrder.tickets?.length || 0,
        },
      );

      return this.mapToResponseDto(finalOrder);
    } catch (error) {
      this.logger.error(
        'Failed to create bus order with immediate integration',
        {
          error: error.message,
          stack: error.stack,
          customerName: createOrderDto.customer_name,
          customerPhone: createOrderDto.customer_phone,
        },
      );
      throw error;
    }
  }

  private async generateCustomerId(): Promise<string> {
    try {
      const customerId = generateAlphanumericCode().toUpperCase();

      const order = await this.busOrderRepository.findOneBy({
        customer_id: customerId,
        status: BusOrderStatus.PENDING,
      });
      if (order) return await this.generateCustomerId();

      return customerId;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create order and tickets locally first
   */
  private async createOrderLocally(
    createOrderDto: CreateBusOrderDto,
    orderPrice: ICalculateOrderPriceResponse,
  ): Promise<BusOrder> {
    this.logger.debug('Creating order locally', {
      customerName: createOrderDto.customer_name,
      ticketCount: createOrderDto.tickets.length,
    });

    try {
      // Generate local order number
      const orderNumber = await this.generateOrderNumber();

      // Create bus order entity with customer data
      const busOrder = this.busOrderRepository.create({
        order_number: orderNumber,
        customer_name: createOrderDto.customer_name,
        customer_phone: createOrderDto.customer_phone,
        customer_email: createOrderDto.customer_email || '',
        departure_place_id: createOrderDto.departure_place_id,
        arrival_place_id: createOrderDto.arrival_place_id,
        departure_date: createOrderDto.departure_date,
        payment_method: PaymentMethod.CASH,
        payment_status: PaymentStatus.PENDING,
        status: BusOrderStatus.PENDING,
        total_amount: orderPrice.totalAmount,
        notes: `Order created for ${createOrderDto.customer_name}`,
      });

      // Save order
      const savedOrder = await this.busOrderRepository.save(busOrder);

      // Create and save tickets
      const tickets = [];
      for (let i = 0; i < createOrderDto.tickets.length; i++) {
        const ticketRequest = createOrderDto.tickets[i];
        const ticketNumber = await this.generateTicketNumber();

        const busTicket = this.busTicketRepository.create({
          bus_order_id: savedOrder.id,
          ticket_number: ticketNumber,
          bus_schedule_id: ticketRequest.bus_schedule_id,
          dropoff_id: ticketRequest.dropoff_id,
          departure_date: ticketRequest.departure_date,
          quantity: ticketRequest.quantity,
          price: orderPrice.dataTickets[`temp_${i}`] ?? 0, // Use temporary ID from calculation
          status: TicketStatus.PENDING,
          ticket_type: 'One Way', // Default ticket type since it's not in the DTO anymore
        });

        const savedTicket = await this.busTicketRepository.save(busTicket);
        tickets.push(savedTicket);
      }

      // Load order with tickets and place information
      const orderWithTickets = await this.busOrderRepository.findOne({
        where: { id: savedOrder.id },
        relations: ['tickets', 'departure_place', 'arrival_place'],
      });

      this.logger.log('Successfully created order locally', {
        orderId: savedOrder.id,
        orderNumber: savedOrder.order_number,
        ticketCount: tickets.length,
      });

      return orderWithTickets;
    } catch (error) {
      this.logger.error('Failed to create order locally', {
        error: error.message,
        customerName: createOrderDto.customer_name,
      });
      throw new BadRequestException(
        `Failed to create order locally: ${error.message}`,
      );
    }
  }

  /**
   * Send order to external system
   */
  async sendOrderToExternalSystem(
    createOrderDto: CreateBusOrderDto,
    localOrder: BusOrder,
    reservationReference?: string, // Add reservationReference parameter
  ): Promise<ExternalOrderResponse> {
    const requestId = this.generateRequestId();

    this.logger.debug(`[${requestId}] Sending order to external system`, {
      localOrderId: localOrder.id,
      customerName: createOrderDto.customer_name,
      serviceName: this.externalServiceName,
    });

    try {
      const externalRequest: ExternalOrderRequest = {
        system_id: this.systemId,
        payment_method: createOrderDto.payment_method || 'Cash',
        customer_name: createOrderDto.customer_name,
        customer_phone: createOrderDto.customer_phone,
        customer_email: createOrderDto.customer_email,
        reservation_reference: reservationReference, // Add reservation_reference
        tickets: localOrder.tickets.map((ticket) => ({
          bus_schedule_id: ticket.bus_schedule_id,
          dropoff_id: ticket.dropoff_id,
          departure_date: ticket.departure_date,
          quantity: ticket.quantity,
        })),
      };

      // Add reservation_reference if it's a reservation order
      if (reservationReference) {
        externalRequest.reservation_reference = reservationReference;
      }

      const response =
        await this.microserviceClient.request<ExternalOrderResponse>(
          this.externalServiceName,
          '/orders/external',
          {
            method: 'POST',
            data: externalRequest,
          },
        );

      this.logger.log(
        `[${requestId}] Successfully sent order to external system`,
        {
          localOrderId: localOrder.id,
          externalOrderId: response.id,
          totalAmount: response.total_amount,
        },
      );

      return response;
    } catch (error) {
      this.logger.error(
        `[${requestId}] Failed to send order to external system`,
        {
          error: error.message,
          localOrderId: localOrder.id,
          customerName: createOrderDto.customer_name,
        },
      );

      // Mark order as failed
      await this.busOrderRepository.update(localOrder.id, {
        status: BusOrderStatus.FAILED,
        notes: `${localOrder.notes} - Failed to send to external system: ${error.message}`,
      });

      throw new BadRequestException(
        `Failed to send order to external system: ${error.message}`,
      );
    }
  }

  /**
   * Update local order with external response
   */
  private async updateOrderWithExternalResponse(
    localOrder: BusOrder,
    externalResponse: ExternalOrderResponse,
  ): Promise<BusOrder> {
    this.logger.debug('Updating local order with external response', {
      localOrderId: localOrder.id,
      externalOrderId: externalResponse.id,
    });

    try {
      // Update order with external data
      const updatedOrderData = {
        ...localOrder,
        external_order_id: externalResponse.id,
        customer_name:
          externalResponse.customer_name || localOrder.customer_name,
        customer_phone:
          externalResponse.customer_phone || localOrder.customer_phone,
        customer_email:
          externalResponse.customer_email || localOrder.customer_email,
        payment_method:
          this.mapPaymentMethod(externalResponse.payment_method) ||
          localOrder.payment_method,
        status: this.mapExternalStatus(externalResponse.status),
        total_amount: externalResponse.total_amount,
        external_response_data: externalResponse,
      };

      await this.busOrderRepository.save(updatedOrderData);

            // Update tickets with external data using enhanced relation data
      for (const externalTicket of externalResponse.tickets) {
        // Match local ticket by bus_schedule_id and dropoff_id (since external tickets from fleet service don't have local_ticket_id)
        const localTicket = localOrder.tickets.find(
          (ticket) =>
            ticket.bus_schedule_id === externalTicket.bus_schedule_id &&
            ticket.dropoff_id === externalTicket.dropoff_id
        );

        // Extract location names from enhanced external data
        const departureLocation = externalTicket.bus_schedule?.departure_place?.name || '';
        const arrivalLocation = externalTicket.dropoff?.arrival_place?.name || '';
        const arrivalTime = this.calculateArrivalTime(
          externalTicket.departure_time,
          externalTicket.dropoff?.duration_minutes || 0
        );

        if (localTicket) {
          await this.busTicketRepository.save({
            ...localTicket,
            external_ticket_id: externalTicket.id,
            price: externalTicket.price,
            status: TicketStatus.RESERVED,
            departure_location: departureLocation,
            arrival_location: arrivalLocation,
            departure_time: externalTicket.departure_time,
            arrival_time: arrivalTime,
            external_ticket_data: externalTicket,
          });
        } else {
          console.warn('⚠️ LOCAL TICKET NOT FOUND FOR ENHANCED DATA:', {
            externalTicketId: externalTicket.id,
            busScheduleId: externalTicket.bus_schedule_id,
            dropoffId: externalTicket.dropoff_id,
            availableLocalTickets: localOrder.tickets.map((t) => ({
              id: t.id,
              bus_schedule_id: t.bus_schedule_id,
              dropoff_id: t.dropoff_id,
            })),
          });
        }
      }

      // Load updated order with tickets
      const orderWithTickets = await this.busOrderRepository.findOne({
        where: { id: localOrder.id },
        relations: ['tickets'],
      });

      this.logger.log('Successfully updated order with external response', {
        orderId: localOrder.id,
        externalOrderId: externalResponse.id,
        totalAmount: externalResponse.total_amount,
      });

      return orderWithTickets;
    } catch (error) {
      this.logger.error('Failed to update order with external response', {
        error: error.message,
        localOrderId: localOrder.id,
        externalOrderId: externalResponse.id,
      });
      throw new BadRequestException(
        `Failed to update order with external response: ${error.message}`,
      );
    }
  }

  /**
   * Get order by ID with tickets and place information
   */
  async getOrderById(id: string): Promise<BusOrder | null> {
    return await this.busOrderRepository.findOne({
      where: { id },
      relations: ['tickets', 'user', 'departure_place', 'arrival_place'],
    });
  }

  /**
   * Calculate arrival time based on departure time and duration
   */
  private calculateArrivalTime(
    departureTime: string,
    durationMinutes: number,
  ): string {
    try {
      if (!departureTime || !durationMinutes) {
        return null;
      }

      // Parse departure time (format: "HH:MM:SS")
      const [hours, minutes, seconds] = departureTime.split(':').map(Number);

      // Create date object for calculation (using today as base)
      const departureDate = new Date();
      departureDate.setHours(hours, minutes, seconds || 0, 0);

      // Add duration in minutes
      const arrivalDate = new Date(
        departureDate.getTime() + durationMinutes * 60000,
      );

      // Format back to "HH:MM:SS"
      const arrivalHours = arrivalDate.getHours().toString().padStart(2, '0');
      const arrivalMinutes = arrivalDate
        .getMinutes()
        .toString()
        .padStart(2, '0');
      const arrivalSeconds = arrivalDate
        .getSeconds()
        .toString()
        .padStart(2, '0');

      return `${arrivalHours}:${arrivalMinutes}:${arrivalSeconds}`;
    } catch (error) {
      this.logger.warn('Failed to calculate arrival time', {
        departureTime,
        durationMinutes,
        error: error.message,
      });
      return null;
    }
  }

  /**
   * Lookup ticket by phone number and ticket number
   * Searches directly in external_response_data.tickets for the ticket_number
   */
  async lookupTicket(
    phoneNumber: string,
    ticketNumber: string,
  ): Promise<any | null> {
    // Normalize the input phone number to E164 format
    const normalizedPhoneNumber = normalizePhoneNumber(phoneNumber);

    this.logger.log('Looking up ticket in external_response_data', {
      originalPhoneNumber: phoneNumber,
      normalizedPhoneNumber,
      ticketNumber,
    });

    try {
      // Find orders that match the phone number (search with both original and normalized)
      // This ensures backward compatibility with existing data
      const orders = await this.busOrderRepository.find({
        where: [
          { customer_phone: phoneNumber },
          { customer_phone: normalizedPhoneNumber },
        ],
        select: [
          'id',
          'order_number',
          'customer_name',
          'customer_phone',
          'customer_email',
          'payment_status',
          'status',
          'total_amount',
          'created_at',
          'external_response_data',
        ],
      });

      this.logger.log('Orders found', {
        count: orders.length,
        orderIds: orders.map((o) => o.id),
        customerPhones: orders.map((o) => o.customer_phone),
      });

      if (!orders || orders.length === 0) {
        this.logger.warn('No orders found for phone number', { phoneNumber });
        return null;
      }

      // Search through each order's external_response_data for the ticket
      for (const order of orders) {
        this.logger.log('Processing order', {
          orderId: order.id,
          orderNumber: order.order_number,
          hasExternalData: !!order.external_response_data,
        });

        if (!order.external_response_data) {
          this.logger.warn('Order has no external_response_data', {
            orderId: order.id,
          });
          continue;
        }

        let externalData;
        try {
          externalData =
            typeof order.external_response_data === 'string'
              ? JSON.parse(order.external_response_data)
              : order.external_response_data;

          this.logger.log('Parsed external_response_data', {
            orderId: order.id,
            hasTickets: !!externalData?.tickets,
            ticketsCount: externalData?.tickets?.length || 0,
            ticketNumbers:
              externalData?.tickets?.map((t: any) => t.ticket_number) || [],
          });
        } catch (parseError) {
          this.logger.warn('Failed to parse external_response_data', {
            orderId: order.id,
            error: parseError.message,
            dataType: typeof order.external_response_data,
            dataPreview:
              typeof order.external_response_data === 'string'
                ? order.external_response_data.substring(0, 100)
                : 'object',
          });
          continue;
        }

        // Check if tickets array exists and search for the ticket_number
        if (externalData?.tickets && Array.isArray(externalData.tickets)) {
          this.logger.log('Searching for ticket in tickets array', {
            orderId: order.id,
            searchingFor: ticketNumber,
            availableTickets: externalData.tickets.map((t: any) => ({
              ticket_number: t.ticket_number,
              id: t.id,
            })),
          });

          const foundTicket = externalData.tickets.find(
            (ticket: any) => ticket.ticket_number === ticketNumber,
          );

          if (foundTicket) {
            this.logger.log('Ticket found in external_response_data', {
              orderId: order.id,
              ticketId: foundTicket.id,
              ticketNumber: foundTicket.ticket_number,
            });

            // Calculate arrival_time if it's null and we have the required data
            let calculatedArrivalTime = foundTicket.arrival_time;

            // If arrival_time is null, calculate it from departure_time + duration_minutes
            if (!calculatedArrivalTime) {
              const departureTime =
                foundTicket.departure_time ||
                foundTicket.bus_schedule?.departure_time;
              const durationMinutes = foundTicket.dropoff?.duration_minutes;

              if (departureTime && durationMinutes) {
                calculatedArrivalTime = this.calculateArrivalTime(
                  departureTime,
                  durationMinutes,
                );
              }
            }

            // Return the ticket data with customer information
            return {
              // Ticket information from external_response_data
              id: foundTicket.id,
              ticket_number: foundTicket.ticket_number,
              bus_schedule_id: foundTicket.bus_schedule_id,
              dropoff_id: foundTicket.dropoff_id,
              departure_date: foundTicket.departure_date,
              departure_time:
                foundTicket.departure_time ||
                foundTicket.bus_schedule?.departure_time,
              arrival_time: calculatedArrivalTime,
              price: foundTicket.price,
              customer_name: foundTicket.customer_name,
              customer_phone: foundTicket.customer_phone,
              customer_email: foundTicket.customer_email,
              status: foundTicket.status,
              sale_channel: foundTicket.sale_channel,
              external_order_id: foundTicket.external_order_id,
              notes: foundTicket.notes,
              created_at: foundTicket.created_at,
              updated_at: foundTicket.updated_at,
              // Enhanced bus schedule information from external data - use camelCase for controller
              busSchedule: foundTicket.bus_schedule
                ? {
                    id: foundTicket.bus_schedule.id,
                    bus_id: foundTicket.bus_schedule.bus_id,
                    departure_place_id:
                      foundTicket.bus_schedule.departure_place_id,
                    departure_time: foundTicket.bus_schedule.departure_time,
                    arrival_time: calculatedArrivalTime,
                    days_of_week: foundTicket.bus_schedule.days_of_week,
                    price: foundTicket.bus_schedule.price || foundTicket.price,
                    available_seats: foundTicket.bus_schedule.available_seats,
                    status: foundTicket.bus_schedule.status,
                    notes: foundTicket.bus_schedule.notes,
                    is_active: foundTicket.bus_schedule.is_active,
                    created_at: foundTicket.bus_schedule.created_at,
                    updated_at: foundTicket.bus_schedule.updated_at,
                    // Complete bus information
                    bus: foundTicket.bus_schedule.bus
                      ? {
                          id: foundTicket.bus_schedule.bus.id,
                          license_plate:
                            foundTicket.bus_schedule.bus.license_plate,
                          brand: foundTicket.bus_schedule.bus.brand,
                          model: foundTicket.bus_schedule.bus.model,
                          bus_type: foundTicket.bus_schedule.bus.bus_type,
                          seats: foundTicket.bus_schedule.bus.seats,
                          description: foundTicket.bus_schedule.bus.description,
                          images: foundTicket.bus_schedule.bus.images,
                          is_active: foundTicket.bus_schedule.bus.is_active,
                          fleet_id: foundTicket.bus_schedule.bus.fleet_id,
                          created_at: foundTicket.bus_schedule.bus.created_at,
                          updated_at: foundTicket.bus_schedule.bus.updated_at,
                          // Complete fleet information
                          fleet: foundTicket.bus_schedule.bus.fleet
                            ? {
                                id: foundTicket.bus_schedule.bus.fleet.id,
                                name: foundTicket.bus_schedule.bus.fleet.name,
                                description:
                                  foundTicket.bus_schedule.bus.fleet
                                    .description,
                                phone_number:
                                  foundTicket.bus_schedule.bus.fleet
                                    .phone_number,
                                policy:
                                  foundTicket.bus_schedule.bus.fleet.policy,
                                images:
                                  foundTicket.bus_schedule.bus.fleet.images,
                                is_active:
                                  foundTicket.bus_schedule.bus.fleet.is_active,
                                created_at:
                                  foundTicket.bus_schedule.bus.fleet.created_at,
                                updated_at:
                                  foundTicket.bus_schedule.bus.fleet.updated_at,
                              }
                            : null,
                        }
                      : null,
                    // Complete departure place information
                    departure_place: foundTicket.bus_schedule.departure_place
                      ? {
                          id: foundTicket.bus_schedule.departure_place.id,
                          parentId:
                            foundTicket.bus_schedule.departure_place.parentId,
                          type: foundTicket.bus_schedule.departure_place.type,
                          name: foundTicket.bus_schedule.departure_place.name,
                          tags: foundTicket.bus_schedule.departure_place.tags,
                          level: foundTicket.bus_schedule.departure_place.level,
                          code: foundTicket.bus_schedule.departure_place.code,
                        }
                      : null,
                  }
                : null,
              // Complete dropoff information from external data - use camelCase for controller
              busDropoff: foundTicket.dropoff
                ? {
                    id: foundTicket.dropoff.id,
                    bus_schedule_id: foundTicket.dropoff.bus_schedule_id,
                    arrival_place_id: foundTicket.dropoff.arrival_place_id,
                    location_name: foundTicket.dropoff.location_name,
                    duration_minutes: foundTicket.dropoff.duration_minutes,
                    ticket_price: foundTicket.dropoff.ticket_price,
                    dropoff_order: foundTicket.dropoff.dropoff_order,
                    is_active: foundTicket.dropoff.is_active,
                    created_at: foundTicket.dropoff.created_at,
                    updated_at: foundTicket.dropoff.updated_at,
                    // Complete arrival place information
                    arrival_place: foundTicket.dropoff.arrival_place
                      ? {
                          id: foundTicket.dropoff.arrival_place.id,
                          parentId: foundTicket.dropoff.arrival_place.parentId,
                          type: foundTicket.dropoff.arrival_place.type,
                          name: foundTicket.dropoff.arrival_place.name,
                          tags: foundTicket.dropoff.arrival_place.tags,
                          level: foundTicket.dropoff.arrival_place.level,
                          code: foundTicket.dropoff.arrival_place.code,
                        }
                      : null,
                  }
                : null,
              // Order information
              bus_order: {
                id: order.id,
                order_number: order.order_number,
                customer_name: order.customer_name,
                customer_phone: order.customer_phone,
                customer_email: order.customer_email,
                status: order.status,
                payment_status: order.payment_status,
                total_amount: order.total_amount,
                created_at: order.created_at,
              },
            };
          } else {
            this.logger.warn('Ticket not found in this order', {
              orderId: order.id,
              searchingFor: ticketNumber,
              availableTickets: externalData.tickets.map(
                (t: any) => t.ticket_number,
              ),
            });
          }
        } else {
          this.logger.warn('No tickets array in external_response_data', {
            orderId: order.id,
            externalDataKeys: Object.keys(externalData || {}),
            ticketsType: typeof externalData?.tickets,
          });
        }
      }

      this.logger.warn('Ticket not found in any external_response_data', {
        phoneNumber,
        ticketNumber,
        ordersChecked: orders.length,
      });

      return null;
    } catch (error) {
      this.logger.error('Error looking up ticket', {
        phoneNumber,
        ticketNumber,
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Get all orders with pagination
   */
  async getAllOrders(
    page: number = 1,
    limit: number = 20,
  ): Promise<{ orders: BusOrder[]; total: number }> {
    const [orders, total] = await this.busOrderRepository.findAndCount({
      relations: ['tickets', 'departure_place', 'arrival_place'],
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { orders, total };
  }

  /**
   * Get all orders with filters and pagination
   */
  async getAllOrdersWithFilters(
    filters: BusOrderFiltersDto,
  ): Promise<{ orders: BusOrder[]; total: number }> {
    const {
      page = 1,
      limit = 20,
      ticket_number,
      departure_date,
      status,
      payment_status,
      order_number,
      customer_name,
      customer_phone,
    } = filters;

    const queryBuilder = this.busOrderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.tickets', 'ticket')
      .leftJoinAndSelect('order.departure_place', 'departure_place')
      .leftJoinAndSelect('order.arrival_place', 'arrival_place')
      .orderBy('order.created_at', 'DESC');

    // Apply filters
    if (ticket_number) {
      queryBuilder.andWhere(
        '(ticket.ticket_number ILIKE :ticketNumber OR CAST(order.external_response_data AS TEXT) ILIKE :ticketNumberJson)',
        {
          ticketNumber: `%${ticket_number}%`,
          ticketNumberJson: `%${ticket_number}%`,
        },
      );
    }

    if (departure_date) {
      queryBuilder.andWhere(
        '(ticket.departure_date = :departureDate OR CAST(order.external_response_data AS TEXT) ILIKE :departureDateJson)',
        {
          departureDate: departure_date,
          departureDateJson: `%${departure_date}%`,
        },
      );
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (payment_status) {
      queryBuilder.andWhere('order.payment_status = :payment_status', {
        payment_status,
      });
    }

    if (order_number) {
      queryBuilder.andWhere('order.order_number ILIKE :orderNumber', {
        orderNumber: `%${order_number}%`,
      });
    }

    if (customer_name) {
      queryBuilder.andWhere('order.customer_name ILIKE :customerName', {
        customerName: `%${customer_name}%`,
      });
    }

    if (customer_phone) {
      queryBuilder.andWhere('order.customer_phone ILIKE :customerPhone', {
        customerPhone: `%${customer_phone}%`,
      });
    }

    // Apply pagination
    queryBuilder.skip((page - 1) * limit).take(limit);

    const [orders, total] = await queryBuilder.getManyAndCount();

    return { orders, total };
  }

  /**
   * Update order status
   */
  async updateOrderStatus(
    id: string,
    status: BusOrderStatus,
  ): Promise<BusOrder> {
    const order = await this.busOrderRepository.findOne({
      where: { id },
      relations: ['departure_place', 'arrival_place'],
    });
    if (!order) {
      throw new BadRequestException('Order not found');
    }

    order.status = status;
    return await this.busOrderRepository.save(order);
  }

  /**
   * Update payment status and optionally issue tickets (for testing purposes)
   */
  async updatePaymentStatus(
    id: string,
    updateStatusDto: UpdateOrderStatusDto,
  ): Promise<BusOrderResponseDto> {
    this.logger.log('Updating payment status', {
      orderId: id,
      updateStatusDto,
      timestamp: new Date().toISOString(),
    });

    const order = await this.busOrderRepository.findOne({
      where: { id },
      relations: ['tickets', 'departure_place', 'arrival_place'],
    });

    if (!order) {
      this.logger.error('Order not found for payment status update', { orderId: id });
      throw new NotFoundException('Order not found');
    }

    // Use default payment status if not provided
    const paymentStatus = updateStatusDto.payment_status || PaymentStatus.PAID;

    this.logger.log('Payment status update', {
      orderId: id,
      fromStatus: order.payment_status,
      toStatus: paymentStatus,
      issueTickets: updateStatusDto.issue_tickets !== false,
    });

    // Update payment status
    const updatedOrder = await this.busOrderRepository.save({
      ...order,
      payment_status: paymentStatus,
      notes: updateStatusDto.notes
        ? `${order.notes || ''} - ${updateStatusDto.notes}`
        : order.notes,
    });

    this.logger.log('Payment status updated', {
      orderId: id,
      newPaymentStatus: updatedOrder.payment_status,
      newStatus: updatedOrder.status,
    });

    // If payment is confirmed and tickets should be processed
    if (
      paymentStatus === PaymentStatus.PAID &&
      updateStatusDto.issue_tickets !== false
    ) {
      this.logger.log('Starting ticket processing', {
        orderId: id,
        hasReservation: !!order.reservation_reference,
        reservationStatus: order.reservation_status,
        ticketCount: order.tickets.length,
      });

      try {
        // Check if order has reservation to activate
        if (
          order.reservation_reference &&
          order.reservation_status === ReservationStatus.RESERVED
        ) {
          // Check if QR code has expired before activating
          if (isQrCodeExpired(order.qr_code_expires_at)) {
            this.logger.error('QR code expired - cancelling reservation', {
              orderId: id,
              reservationReference: order.reservation_reference,
              expiredAt: order.qr_code_expires_at?.toISOString(),
            });

            // Cancel reservation in fleet service
            await this.microserviceClient.request(
              'fleet-service',
              `/tickets/cancel-reservation/${order.reservation_reference}`,
              { method: 'PATCH' },
            );

            // Update order status
            await this.busOrderRepository.save({
              ...updatedOrder,
              status: BusOrderStatus.CANCELLED,
              reservation_status: ReservationStatus.EXPIRED,
              notes: `${updatedOrder.notes || ''} - Payment failed: QR code expired`,
            });

            throw new BadRequestException(
              'Payment failed: QR code has expired',
            );
          }

          // Activate reserved tickets
          await this.activateReservedTicketsForTest(
            order.reservation_reference,
          );

          // Update order with activation status
          await this.busOrderRepository.save({
            ...updatedOrder,
            status: BusOrderStatus.CONFIRMED,
            reservation_status: ReservationStatus.ACTIVATED,
          });

          // Update local tickets to active status
          await this.busTicketRepository.update(
            { bus_order_id: id },
            { status: TicketStatus.ACTIVE },
          );

          this.logger.log('Reservation activation completed', {
            orderId: id,
            reservationReference: order.reservation_reference,
          });
        } else {
          // Fallback to old ticket issuance flow for non-reservation orders
          this.logger.log('Using fallback ticket issuance', {
            orderId: id,
            hasReservationRef: !!order.reservation_reference,
            reservationStatus: order.reservation_status,
          });

          await this.issueTicketsForOrder(updatedOrder);
          this.logger.log('Fallback ticket issuance completed', {
            orderId: id,
          });
        }
      } catch (error) {
        this.logger.error('Ticket processing failed', {
          orderId: id,
          error: error.message,
          stack: error.stack,
        });

        this.logger.error(
          'Failed to process tickets after payment confirmation',
          {
            error: error.message,
            orderId: id,
          },
        );

        // Update order status to failed if processing fails
        await this.busOrderRepository.save({
          ...updatedOrder,
          status: BusOrderStatus.FAILED,
          reservation_status: order.reservation_reference
            ? ReservationStatus.EXPIRED
            : undefined,
          notes: `${updatedOrder.notes || ''} - Failed to process tickets: ${error.message}`,
        });

        throw new BadRequestException(
          `Payment updated but failed to process tickets: ${error.message}`,
        );
      }
    } else {
      this.logger.log('Skipping ticket processing', {
        orderId: id,
        paymentStatus,
        issueTickets: updateStatusDto.issue_tickets,
        reason:
          paymentStatus !== PaymentStatus.PAID
            ? 'not paid'
            : 'issue_tickets is false',
      });
    }

    // Return the updated order with tickets and place information
    const finalOrder = await this.busOrderRepository.findOne({
      where: { id },
      relations: ['tickets', 'departure_place', 'arrival_place'],
    });

    this.logger.log('Final result', {
      orderId: id,
      finalPaymentStatus: finalOrder.payment_status,
      finalStatus: finalOrder.status,
      finalTicketCount: finalOrder.tickets?.length || 0,
    });

    return this.mapToResponseDto(finalOrder);
  }

  /**
   * Mark order as failed with reason and cancel all associated tickets
   */
  async markOrderAsFailed(orderId: string, reason: string): Promise<void> {
    const order = await this.busOrderRepository.findOne({
      where: { id: orderId },
      relations: ['tickets'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    await this.busOrderRepository.update(orderId, {
      status: BusOrderStatus.FAILED,
      notes: `${order.notes || ''} - Order failed: ${reason}`,
    });

    // Cancel all associated tickets when order fails
    await this.cancelAllTicketsForOrder(orderId, reason);

    this.logger.log('Order marked as failed and tickets cancelled', {
      orderId,
      reason,
      originalStatus: order.status,
      ticketCount: order.tickets?.length || 0,
    });
  }

  /**
   * Cancel all tickets for an order
   */
  async cancelAllTicketsForOrder(
    orderId: string,
    reason: string,
  ): Promise<void> {
    this.logger.log('Cancelling all tickets for order', {
      orderId,
      reason,
    });

    const result = await this.busTicketRepository.update(
      { bus_order_id: orderId },
      {
        status: TicketStatus.CANCELLED,
      },
    );

    this.logger.log('Tickets cancelled successfully', {
      orderId,
      ticketsCancelled: result.affected,
      reason,
    });
  }

  /**
   * Issue tickets for an order by sending to external system
   */
  private async issueTicketsForOrder(order: BusOrder): Promise<void> {
    const requestId = this.generateRequestId();

    this.logger.debug(`Issuing tickets for order [${requestId}]:`, {
      orderId: order.id,
      customerName: order.customer_name,
      ticketCount: order.tickets.length,
      systemId: this.systemId,
      externalServiceName: this.externalServiceName,
    });

    try {
      const externalRequest: ExternalOrderRequest = {
        system_id: this.systemId,
        payment_method: order.payment_method || 'Cash',
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        customer_email: order.customer_email,
        tickets: order.tickets.map((ticket) => ({
          bus_schedule_id: ticket.bus_schedule_id,
          dropoff_id: ticket.dropoff_id,
          departure_date: ticket.departure_date,
          quantity: ticket.quantity,
        })),
      };

      this.logger.log(`External request [${requestId}]:`, {
        orderId: order.id,
        url: `/orders/external`,
        serviceName: this.externalServiceName,
        requestData: externalRequest,
      });

      const response =
        await this.microserviceClient.request<ExternalOrderResponse>(
          this.externalServiceName,
          '/orders/external',
          {
            method: 'POST',
            data: externalRequest,
          },
        );

      this.logger.log(`External response [${requestId}]:`, {
        orderId: order.id,
        externalOrderId: response.id,
        totalAmount: response.total_amount,
        ticketCount: response.tickets?.length || 0,
        responseStatus: response.status,
      });

      this.logger.log(`Successfully issued tickets [${requestId}]`, {
        orderId: order.id,
        externalOrderId: response.id,
        totalAmount: response.total_amount,
      });

      // Update order with external response
      this.logger.log(`Updating order with external response [${requestId}]:`, {
        orderId: order.id,
        externalOrderId: response.id,
      });

      await this.updateOrderWithExternalResponse(order, response);

      this.logger.log(`Order update completed [${requestId}]`, {
        orderId: order.id,
      });
    } catch (error) {
      this.logger.error(`Issue tickets failed [${requestId}]:`, {
        orderId: order.id,
        error: error.message,
        stack: error.stack,
        serviceName: this.externalServiceName,
      });

      this.logger.error(`Failed to issue tickets [${requestId}]`, {
        error: error.message,
        orderId: order.id,
      });
      throw error;
    }
  }

  /**
   * Generate unique order number
   */
  private async generateOrderNumber(): Promise<string> {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');

    const lastOrder = await this.busOrderRepository
      .createQueryBuilder('order')
      .where('order.order_number LIKE :pattern', {
        pattern: `BO${dateStr}%`,
      })
      .orderBy('order.order_number', 'DESC')
      .getOne();

    let sequence = 1;
    if (lastOrder) {
      const lastSequence = parseInt(lastOrder.order_number.substring(10));
      sequence = lastSequence + 1;
    }

    return `BO${dateStr}${sequence.toString().padStart(4, '0')}`;
  }

  /**
   * Generate unique ticket number
   */
  private async generateTicketNumber(): Promise<string> {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');

    const lastTicket = await this.busTicketRepository
      .createQueryBuilder('ticket')
      .where('ticket.ticket_number LIKE :pattern', {
        pattern: `TKT-${dateStr}-%`,
      })
      .orderBy('ticket.ticket_number', 'DESC')
      .getOne();

    let sequence = 1;
    if (lastTicket) {
      const lastSequence = parseInt(lastTicket.ticket_number.split('-')[2]);
      sequence = lastSequence + 1;
    }

    return `TKT-${dateStr}-${sequence.toString().padStart(4, '0')}`;
  }

  /**
   * Map external status to local status
   */
  private mapExternalStatus(externalStatus: string): BusOrderStatus {
    switch (externalStatus.toLowerCase()) {
      case 'confirmed':
        return BusOrderStatus.CONFIRMED;
      case 'cancelled':
        return BusOrderStatus.CANCELLED;
      case 'completed':
        return BusOrderStatus.COMPLETED;
      case 'failed':
        return BusOrderStatus.FAILED;
      default:
        return BusOrderStatus.PENDING;
    }
  }

  /**
   * Map external payment method to local enum
   */
  private mapPaymentMethod(
    externalPaymentMethod?: string,
  ): PaymentMethod | null {
    if (!externalPaymentMethod) {
      return null;
    }

    switch (externalPaymentMethod.toLowerCase()) {
      case 'cash':
        return PaymentMethod.CASH;
      case 'card':
      case 'credit_card':
      case 'credit card':
        return PaymentMethod.CARD;
      case 'bank_transfer':
      case 'bank transfer':
        return PaymentMethod.BANK_TRANSFER;
      case 'qr_code':
      case 'qr code':
        return PaymentMethod.QR_CODE;
      default:
        return PaymentMethod.CASH;
    }
  }

  /**
   * Map order to response DTO
   */
  mapToResponseDto(order: BusOrder): BusOrderResponseDto {
    return {
      id: order.id,
      order_number: order.order_number,
      external_order_id: order.external_order_id,
      customer_name: order.customer_name,
      customer_phone: order.customer_phone,
      customer_email: order.customer_email,
      departure_place: order.departure_place
        ? {
            id: order.departure_place.id,
            name: order.departure_place.name,
            code: order.departure_place.code,
            type: order.departure_place.type,
            level: order.departure_place.level,
          }
        : undefined,
      arrival_place: order.arrival_place
        ? {
            id: order.arrival_place.id,
            name: order.arrival_place.name,
            code: order.arrival_place.code,
            type: order.arrival_place.type,
            level: order.arrival_place.level,
          }
        : undefined,
      departure_date: order.departure_date,
      payment_method: order.payment_method,
      payment_status: order.payment_status,
      status: order.status,
      total_amount: order.total_amount,
      notes: order.notes,
      created_at: order.created_at,
      tickets:
        order.tickets?.map((ticket) => ({
          id: ticket.id,
          ticket_number: ticket.ticket_number,
          external_ticket_id: ticket.external_ticket_id,
          bus_schedule_id: ticket.bus_schedule_id,
          dropoff_id: ticket.dropoff_id,
          departure_date: ticket.departure_date,
          quantity: ticket.quantity,
          price: ticket.price,
          status: ticket.status,
          departure_location: ticket.departure_location,
          arrival_location: ticket.arrival_location,
          departure_time: ticket.departure_time,
          arrival_time: ticket.arrival_time,
          seat_number: ticket.seat_number,
          ticket_type: ticket.ticket_type,
          external_ticket_data: ticket.external_ticket_data,
        })) || [],
      payment_response_data: order.payment_response_data,
      external_response_data: order.external_response_data,
      qr_code_expires_at: order.qr_code_expires_at,
      qr_remaining_time_seconds: getQrRemainingTime(order.qr_code_expires_at),
      is_qr_expired: isQrCodeExpired(order.qr_code_expires_at),
      reservation_reference: order.reservation_reference,
      reservation_expires_at: order.reservation_expires_at,
    };
  }

  /**
   * Generate request ID for logging
   */
  private generateRequestId(): string {
    return Math.random().toString(36).substring(2, 15);
  }

  /**
   * Activate reserved tickets for test endpoint
   */
  private async activateReservedTicketsForTest(
    reservationReference: string,
  ): Promise<void> {
    this.logger.log('Activating reserved tickets via test endpoint', {
      reservationReference,
    });

    try {
      const result = await this.microserviceClient.request<{
        success: boolean;
        activated_tickets: number;
        reservation_reference: string;
      }>('fleet-service', `/tickets/activate/${reservationReference}`, {
        method: 'PATCH',
      });

      this.logger.log(
        'Successfully activated reserved tickets via test endpoint',
        {
          reservationReference,
          activatedTickets: result.activated_tickets,
        },
      );
    } catch (error) {
      this.logger.error(
        'Failed to activate reserved tickets via test endpoint',
        {
          reservationReference,
          error: error.message,
        },
      );
      throw new Error(`Failed to activate tickets: ${error.message}`);
    }
  }

  /**
   * Check ticket availability in fleet service before reservation
   */
  private async checkTicketAvailability(
    tickets: CreateTicketDto[],
  ): Promise<void> {
    this.logger.log('Checking ticket availability in fleet service', {
      ticketCount: tickets.length,
    });

    for (const ticket of tickets) {
      try {
        const response = await this.microserviceClient.request<{
          remaining_tickets: number;
        }>(
          'fleet-service',
          `/bus-schedules/${ticket.bus_schedule_id}/availability`,
          {
            method: 'GET',
            params: { departure_date: ticket.departure_date },
          },
        );
        const availability = response.remaining_tickets || 0;

        if (availability < ticket.quantity) {
          throw new BadRequestException(
            `Not enough tickets available. Requested: ${ticket.quantity}, Available: ${availability}`,
          );
        }

        this.logger.debug('Availability checked', {
          busScheduleId: ticket.bus_schedule_id,
          departureDate: ticket.departure_date,
          requested: ticket.quantity,
          available: availability,
        });
      } catch (error) {
        this.logger.error('Failed to check availability', {
          busScheduleId: ticket.bus_schedule_id,
          error: error.message,
        });
        throw error;
      }
    }
  }

  /**
   * Generate unique reservation reference
   */
  private generateReservationReference(): string {
    const timestamp = Date.now().toString();
    const randomSuffix = Math.random().toString(36).substr(2, 5).toUpperCase();
    return `RES-${timestamp}-${randomSuffix}`;
  }

  /**
   * Reserve tickets in fleet service
   */
  private async reserveTicketsInFleetService(
    createOrderDto: CreateBusOrderDto,
    reservationReference: string,
  ): Promise<CreateReservedTicketsResponse> {
    this.logger.log('Reserving tickets in fleet service', {
      reservationReference,
      customerName: createOrderDto.customer_name,
      ticketCount: createOrderDto.tickets.length,
    });

    const reservationRequest: CreateReservedTicketsDto = {
      reservation_reference: reservationReference,
      customer: {
        name: createOrderDto.customer_name,
        phone: createOrderDto.customer_phone,
        email: createOrderDto.customer_email,
      },
      tickets: createOrderDto.tickets.map((ticket) => ({
        bus_schedule_id: ticket.bus_schedule_id,
        dropoff_id: ticket.dropoff_id,
        departure_date: ticket.departure_date,
        quantity: ticket.quantity,
      })),
      reservation_duration_minutes: 2, // 2 minutes to match QR expiration
    };

    try {
      const response =
        await this.microserviceClient.request<CreateReservedTicketsResponse>(
          'fleet-service',
          '/tickets/reserve',
          {
            method: 'POST',
            data: reservationRequest,
          },
        );

      this.logger.log('Successfully reserved tickets in fleet service', {
        reservationReference,
        ticketCount: response.ticket_count,
        totalAmount: response.total_amount,
        expiresAt: response.reservation_expires_at,
      });

      return response;
    } catch (error) {
      this.logger.error('Failed to reserve tickets in fleet service', {
        reservationReference,
        error: error.message,
      });
      throw new BadRequestException(
        `Failed to reserve tickets: ${error.message}`,
      );
    }
  }

  /**
   * Create local order with reservation data
   */
  private async createOrderLocallyWithReservation(
    createOrderDto: CreateBusOrderDto,
    reservedTickets: CreateReservedTicketsResponse,
    reservationReference: string,
  ): Promise<BusOrder> {
    this.logger.debug('Creating order locally with reservation data', {
      customerName: createOrderDto.customer_name,
      reservationReference,
      totalAmount: reservedTickets.total_amount,
    });

    try {
      // Generate local order number
      const orderNumber = await this.generateOrderNumber();

      // Create bus order entity with reservation data
      const busOrder = this.busOrderRepository.create({
        order_number: orderNumber,
        customer_name: createOrderDto.customer_name,
        customer_phone: createOrderDto.customer_phone,
        customer_email: createOrderDto.customer_email || '',
        departure_place_id: createOrderDto.departure_place_id,
        arrival_place_id: createOrderDto.arrival_place_id,
        departure_date: createOrderDto.departure_date,
        payment_method: PaymentMethod.QR_CODE,
        payment_status: PaymentStatus.PENDING,
        status: BusOrderStatus.PENDING,
        total_amount: reservedTickets.total_amount,
        reservation_reference: reservationReference,
        reservation_expires_at: reservedTickets.reservation_expires_at,
        reservation_status: ReservationStatus.RESERVED,
        notes: `Order created with ticket reservation: ${reservationReference}`,
      });

      // Save order
      const savedOrder = await this.busOrderRepository.save(busOrder);

      // Create local tickets linked to reserved fleet tickets
      const tickets = [];
      for (const reservedTicket of reservedTickets.tickets) {
        // Find the original ticket request that matches this reserved ticket
        // by bus_schedule_id and dropoff_id
        const originalTicket = createOrderDto.tickets.find(
          (ticket) =>
            ticket.bus_schedule_id === reservedTicket.bus_schedule_id &&
            ticket.dropoff_id === reservedTicket.dropoff_id,
        );

        if (!originalTicket) {
          throw new BadRequestException(
            `No matching original ticket found for reserved ticket ${reservedTicket.id}`,
          );
        }

        const busTicket = this.busTicketRepository.create({
          bus_order_id: savedOrder.id,
          ticket_number: reservedTicket.ticket_number,
          bus_schedule_id: reservedTicket.bus_schedule_id,
          dropoff_id: reservedTicket.dropoff_id,
          departure_date: reservedTicket.departure_date
            .toString()
            .split('T')[0],
          quantity: 1, // Fleet service creates individual tickets, so quantity is always 1
          price: reservedTicket.price,
          status: TicketStatus.PENDING,
          ticket_type: 'One Way',
          external_ticket_id: reservedTicket.id, // Link to fleet service ticket
        });

        const savedTicket = await this.busTicketRepository.save(busTicket);
        tickets.push(savedTicket);
      }

      // Load order with tickets and place information
      const orderWithTickets = await this.busOrderRepository.findOne({
        where: { id: savedOrder.id },
        relations: ['tickets', 'departure_place', 'arrival_place'],
      });

      this.logger.log('Successfully created order locally with reservation', {
        orderId: savedOrder.id,
        orderNumber: savedOrder.order_number,
        reservationReference,
        ticketCount: tickets.length,
      });

      return orderWithTickets;
    } catch (error) {
      this.logger.error('Failed to create order locally with reservation', {
        error: error.message,
        customerName: createOrderDto.customer_name,
        reservationReference,
      });

      // Cancel reservation if order creation fails
      try {
        await this.microserviceClient.request(
          'fleet-service',
          `/tickets/cancel-reservation/${reservationReference}`,
          { method: 'PATCH' },
        );
      } catch (cancelError) {
        this.logger.error(
          'Failed to cancel reservation after order creation failure',
          {
            reservationReference,
            error: cancelError.message,
          },
        );
      }

      throw new BadRequestException(
        `Failed to create order locally: ${error.message}`,
      );
    }
  }

  /**
   * Generate QR code for order payment
   */
  private async generateQrCodeForOrder(order: BusOrder): Promise<any> {
    this.logger.log('Generating QR code for order payment', {
      orderId: order.id,
      orderNumber: order.order_number,
      totalAmount: order.total_amount,
    });

    try {
      const customerId = await this.generateCustomerId();

      // Log detailed pricing information before sending to BIDV
      this.logger.log('BIDV request - Pricing Debug Info:', {
        orderId: order.id,
        orderNumber: order.order_number,
        totalAmount: order.total_amount,
        totalAmountType: typeof order.total_amount,
        totalAmountString: order.total_amount?.toString(),
        totalAmountNumber: Number(order.total_amount),
        totalAmountFixed2: Number(order.total_amount).toFixed(2),
        totalAmountRounded: Math.round(order.total_amount),
        totalAmountRoundedString: Math.round(order.total_amount).toString(),
        customerId,
        customerName: order.customer_name,
        customerPhone: order.customer_phone,
        reservationReference: order.reservation_reference,
        paymentMethod: order.payment_method,
      });

      const body: Omit<IBidvGenerateQrCodeReq, 'serviceId' | 'name'> = {
        amount: Math.round(order.total_amount).toString(),
        description: order.order_number,
        code: customerId,
      };

      // Add detailed logging for BIDV API call
      this.logger.log('BIDV QR Code Generation - Input Parameters:', {
        orderId: order.id,
        orderNumber: order.order_number,
        totalAmount: order.total_amount,
        totalAmountType: typeof order.total_amount,
        totalAmountString: order.total_amount?.toString(),
        customerId,
        customerIdType: typeof customerId,
        body,
      });

      // Log the exact request body being sent to BIDV
      this.logger.log('BIDV REQUEST BODY TO BE SENT:', {
        orderId: order.id,
        bidvRequestBody: body,
        amountField: body.amount,
        amountFieldType: typeof body.amount,
        descriptionField: body.description,
        codeField: body.code,
      });

      const paymentData = await this.bidvOpenApiService.generateQrCode(body);

      // Log the response from BIDV
      this.logger.log('BIDV QR Code Generation - Response:', {
        orderId: order.id,
        paymentData,
        hasError: !!paymentData?.errorCode,
        errorCode: paymentData?.errorCode,
        errorDesc: paymentData?.errorDesc,
      });

      // Log success/failure of QR generation
      if (paymentData?.errorCode) {
        this.logger.error('BIDV QR CODE GENERATION FAILED:', {
          orderId: order.id,
          orderNumber: order.order_number,
          requestedAmount: order.total_amount,
          bidvErrorCode: paymentData.errorCode,
          bidvErrorDesc: paymentData.errorDesc,
          fullResponse: paymentData,
        });
      } else {
        this.logger.log('BIDV QR CODE GENERATION SUCCESS:', {
          orderId: order.id,
          orderNumber: order.order_number,
          requestedAmount: order.total_amount,
          customerId,
        });
      }

      this.logger.log('Successfully generated QR code', {
        orderId: order.id,
        customerId,
        paymentDataExists: !!paymentData,
      });

      return { paymentData, customerId };
    } catch (error) {
      this.logger.error('Failed to generate QR code', {
        orderId: order.id,
        orderNumber: order.order_number,
        totalAmount: order.total_amount,
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Update order with payment data and expiration
   */
  private async updateOrderWithPaymentData(
    orderId: string,
    qrData: { paymentData: any; customerId: string },
    reservationExpiresAt: Date,
  ): Promise<BusOrder> {
    this.logger.log('Updating order with payment data', {
      orderId,
      customerId: qrData.customerId,
      reservationExpiresAt,
    });

    try {
      // QR code expiration should match reservation expiration
      const qrExpirationTime = new Date(reservationExpiresAt);

      await this.busOrderRepository.update(orderId, {
        payment_response_data: qrData.paymentData,
        customer_id: qrData.customerId,
        qr_code_expires_at: qrExpirationTime,
      });

      // Refetch the updated order
      const updatedOrder = await this.busOrderRepository.findOne({
        where: { id: orderId },
        relations: ['tickets', 'departure_place', 'arrival_place'],
      });

      this.logger.log('Successfully updated order with payment data', {
        orderId,
        qrCodeExpiresAt: updatedOrder?.qr_code_expires_at,
        reservationExpiresAt: updatedOrder?.reservation_expires_at,
      });

      return updatedOrder;
    } catch (error) {
      this.logger.error('Failed to update order with payment data', {
        orderId,
        error: error.message,
      });
      throw error;
    }
  }
}
