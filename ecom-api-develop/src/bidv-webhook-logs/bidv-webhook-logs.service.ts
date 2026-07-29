import { Injectable, Logger } from '@nestjs/common';
import { BidvOpenApiService } from 'src/bidv-openapi/bidv-openapi.service';
import {
  BidvWebhookGetBillDto,
  BidvWebhookPayBillDto,
} from './dto/bidv-webhook-logs.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { BidvWebhookLog } from './entities/bidv-webhook-log.entity';
import { Repository } from 'typeorm';
import { BIDV_WEBHOOK_RESPONSE } from './constants/bidv-webhook-logs.constant';
import {
  BusOrder,
  BusOrderStatus,
} from 'src/booking/entities/bus-order.entity';
import {
  BusTicket,
  TicketStatus,
} from 'src/booking/entities/bus-ticket.entity';
// MicroserviceClientService already imported below
import { ReservationStatus } from 'src/booking/entities/bus-order.entity';
import {
  FoodOrder,
  OrderStatus,
  PaymentStatus,
} from 'src/food-court/entities/food-order.entity';
import { MerchantOrder } from 'src/food-court/entities/merchant-order.entity';
import { BusOrderService } from 'src/booking/services/bus-order.service';
import { MicroserviceClientService } from 'src/shared/services/microservice-client.service';
import { isQrCodeExpired } from 'src/shared/utils/qr-expiration.utils';

interface IResponseGetBill {
  service_id: string;
  customer_id: string;
  customer_name: string;
  customer_addr: string;
  data: {
    type: 1;
    amount: number;
    bill_id: string;
  };
}

@Injectable()
export class BidvWebhookLogsService {
  private readonly logger = new Logger(BusOrderService.name);
  private readonly externalServiceName = 'fleet-service';
  private readonly systemId = '1Platform';

  constructor(
    private readonly bidvOpenApiService: BidvOpenApiService,
    @InjectRepository(BidvWebhookLog)
    private readonly bidvWebhookLogsRepo: Repository<BidvWebhookLog>,
    @InjectRepository(BusOrder)
    private readonly busOrdersRepo: Repository<BusOrder>,
    @InjectRepository(BusTicket)
    private readonly busTicketsRepo: Repository<BusTicket>,
    @InjectRepository(FoodOrder)
    private readonly foodOrdersRepo: Repository<FoodOrder>,
    @InjectRepository(MerchantOrder)
    private readonly merchantOrdersRepo: Repository<MerchantOrder>,
    private readonly microserviceClient: MicroserviceClientService,
    // fleetServiceClient removed - using microserviceClient for fleet operations
  ) {}

  async getBill(url: string, headers: unknown, body: BidvWebhookGetBillDto) {
    try {
      const bidvWebhookLog = this.bidvWebhookLogsRepo.create({
        endpoint: url,
        requestBody: body as unknown as Record<string, unknown>,
        requestHeaders: headers,
      });
      await this.bidvWebhookLogsRepo.save(bidvWebhookLog);

      const checksum = body.checksum;
      if (!checksum) return BIDV_WEBHOOK_RESPONSE.MISSING_PARAMS;

      const isValidSignature = this.bidvOpenApiService.isValidSignatureGetBill({
        ...body,
        checksum,
      });
      if (!isValidSignature) return BIDV_WEBHOOK_RESPONSE.INVALID_SIGNATURE;

      const [busOrder, foodOrder] = await Promise.all([
        this.busOrdersRepo.findOneBy({
          customer_id: body.customer_id,
          status: BusOrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
        }),
        this.foodOrdersRepo.findOne({
          where: {
            customer_id: body.customer_id,
            status: OrderStatus.PENDING,
            payment_status: PaymentStatus.PENDING,
          },
          relations: {
            user: true,
          },
        }),
      ]);
      if (!busOrder && !foodOrder) return BIDV_WEBHOOK_RESPONSE.ORDER_NOT_FOUND;

      let response: IResponseGetBill;
      switch (true) {
        case !!busOrder:
          response = {
            service_id: body.service_id ?? this.bidvOpenApiService.serviceId,
            customer_id: body.customer_id,
            customer_addr: busOrder.customer_phone,
            customer_name: busOrder.customer_name,
            data: {
              amount: Math.floor(busOrder.total_amount),
              bill_id: busOrder.order_number,
              type: 1,
            },
          };
          break;

        case !!foodOrder:
          response = {
            service_id: body.service_id ?? this.bidvOpenApiService.serviceId,
            customer_id: body.customer_id,
            customer_addr: foodOrder.user?.phone_number ?? '',
            customer_name: foodOrder?.user?.full_name
              ? foodOrder?.user?.full_name
              : 'GTECH',
            data: {
              amount: Math.floor(foodOrder.total_amount),
              bill_id: foodOrder.order_number,
              type: 1,
            },
          };
          break;

        default:
          return BIDV_WEBHOOK_RESPONSE.CUSTOMER_NOT_FOUND;
      }

      return {
        ...BIDV_WEBHOOK_RESPONSE.SUCCESS,
        ...response,
      };
    } catch (error) {
      throw error;
    }
  }

  private async handleOrderFood(order: FoodOrder, body: BidvWebhookPayBillDto) {
    try {
      if (Math.floor(order.total_amount) !== parseInt(body.amount))
        return BIDV_WEBHOOK_RESPONSE.NOT_ENOUGH_PRICE;

      await this.foodOrdersRepo.update(order.id, {
        payment_status: PaymentStatus.PAID,
      });

      return BIDV_WEBHOOK_RESPONSE.SUCCESS;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Handle bus order payment confirmation with reservation activation
   */
  private async handleOrderBus(
    order: BusOrder,
    body: BidvWebhookPayBillDto,
  ): Promise<{ result_code: string; result_desc: string }> {
    this.logger.log(
      'Processing bus order payment with reservation activation',
      {
        orderId: order.id,
        orderNumber: order.order_number,
        customerId: body.customer_id,
        reservationReference: order.reservation_reference,
        reservationStatus: order.reservation_status,
      },
    );

    try {
      // Check if order has a reservation
      if (
        order.reservation_reference &&
        order.reservation_status === ReservationStatus.RESERVED
      ) {
        // Activate reserved tickets in fleet service
        await this.activateReservedTickets(order.reservation_reference);

        // Update order with activation status
        await this.busOrdersRepo.update(order.id, {
          payment_status: PaymentStatus.PAID,
          status: BusOrderStatus.CONFIRMED,
          reservation_status: ReservationStatus.ACTIVATED,
        });

        // Update local tickets to active status
        await this.busTicketsRepo.update(
          { bus_order_id: order.id },
          { status: TicketStatus.ACTIVE },
        );

        this.logger.log('Successfully activated reserved tickets via webhook', {
          orderId: order.id,
          reservationReference: order.reservation_reference,
          customerId: body.customer_id,
        });
      } else {
        // Fallback to old flow for orders without reservations
        this.logger.warn(
          'Bus order processed without reservation - using fallback flow',
          {
            orderId: order.id,
            hasReservationRef: !!order.reservation_reference,
            reservationStatus: order.reservation_status,
          },
        );

        await this.sendBusOrderToExternalSystem(order);
      }

      return BIDV_WEBHOOK_RESPONSE.SUCCESS;
    } catch (error) {
      this.logger.error('Failed to process bus order payment', {
        orderId: order.id,
        reservationReference: order.reservation_reference,
        error: error.message,
        customerId: body.customer_id,
      });

      // Mark order as failed
      await this.busOrdersRepo.update(order.id, {
        status: BusOrderStatus.FAILED,
        reservation_status: ReservationStatus.EXPIRED,
      });

      // Cancel reservation if it exists
      if (order.reservation_reference) {
        try {
          await this.microserviceClient.request(
            'fleet-service',
            `/tickets/cancel-reservation/${order.reservation_reference}`,
            { method: 'PATCH' },
          );
        } catch (cancelError) {
          this.logger.error(
            'Failed to cancel reservation after payment failure',
            {
              orderId: order.id,
              reservationReference: order.reservation_reference,
              error: cancelError.message,
            },
          );
        }
      }

      throw error;
    }
  }

  /**
   * Activate reserved tickets in fleet service
   */
  private async activateReservedTickets(
    reservationReference: string,
  ): Promise<void> {
    this.logger.log('Activating reserved tickets in fleet service', {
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

      this.logger.log('Successfully activated reserved tickets', {
        reservationReference,
        activatedTickets: result.activated_tickets,
      });
    } catch (error) {
      this.logger.error('Failed to activate reserved tickets', {
        reservationReference,
        error: error.message,
      });
      throw new Error(`Failed to activate tickets: ${error.message}`);
    }
  }

  /**
   * Send bus order to external system (fallback for non-reservation orders)
   */
  private async sendBusOrderToExternalSystem(order: BusOrder): Promise<void> {
    this.logger.log('Sending bus order to external system (fallback)', {
      orderId: order.id,
      orderNumber: order.order_number,
    });

    try {
      const externalRequest = {
        system_id: this.systemId,
        payment_method: order.payment_method || 'QR_Code',
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        customer_email: order.customer_email,
        tickets:
          order.tickets?.map((ticket) => ({
            bus_schedule_id: ticket.bus_schedule_id,
            dropoff_id: ticket.dropoff_id,
            departure_date: ticket.departure_date,
            quantity: ticket.quantity,
          })) || [],
      };

      const response: any = await this.microserviceClient.request(
        this.externalServiceName,
        '/orders/external',
        {
          method: 'POST',
          data: externalRequest,
        },
      );

      // Update order with external response
      await this.busOrdersRepo.update(order.id, {
        external_order_id: response.id,
        payment_status: PaymentStatus.PAID,
        status: BusOrderStatus.CONFIRMED,
        external_response_data: response,
      });

      this.logger.log('Successfully sent bus order to external system', {
        orderId: order.id,
        externalOrderId: response.id,
      });
    } catch (error) {
      this.logger.error('Failed to send bus order to external system', {
        orderId: order.id,
        error: error.message,
      });
      throw error;
    }
  }

  private generateRequestId(): string {
    return Math.random().toString(36).substring(2, 15);
  }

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

  async payBill(url: string, headers: unknown, body: BidvWebhookPayBillDto) {
    try {
      const bidvWebhookLog = this.bidvWebhookLogsRepo.create({
        endpoint: url,
        requestBody: body as unknown as Record<string, unknown>,
        requestHeaders: headers,
      });
      await this.bidvWebhookLogsRepo.save(bidvWebhookLog);

      const checksum = body.checksum;
      if (!checksum) return BIDV_WEBHOOK_RESPONSE.MISSING_PARAMS;

      const isValidSignature = this.bidvOpenApiService.isValidSignaturePayBill({
        ...body,
        checksum,
      });
      if (!isValidSignature) return BIDV_WEBHOOK_RESPONSE.INVALID_SIGNATURE;

      const [busOrder, foodOrder] = await Promise.all([
        this.busOrdersRepo.findOne({
          where: {
            status: BusOrderStatus.PENDING,
            customer_id: body.customer_id,
          },
          relations: ['tickets'],
        }),
        this.foodOrdersRepo.findOneBy({
          customer_id: body.customer_id,
          status: OrderStatus.PENDING,
        }),
      ]);

      switch (true) {
        case !!busOrder:
          if (busOrder.payment_status !== PaymentStatus.PENDING)
            return BIDV_WEBHOOK_RESPONSE.ORDER_PAID;

          // Check if QR code has expired
          if (isQrCodeExpired(busOrder.qr_code_expires_at)) {
            // Mark order as failed due to QR expiration
            await this.busOrdersRepo.update(busOrder.id, {
              status: BusOrderStatus.FAILED,
              reservation_status: ReservationStatus.EXPIRED,
              notes: `${busOrder.notes || ''} - Payment failed: QR code expired at ${busOrder.qr_code_expires_at?.toISOString()}`,
            });

            // Cancel all local tickets for the expired order
            const ticketUpdateResult = await this.busTicketsRepo.update(
              { bus_order_id: busOrder.id },
              { status: TicketStatus.CANCELLED },
            );

            // Cancel reservation in fleet service if it exists
            if (busOrder.reservation_reference) {
              try {
                await this.microserviceClient.request(
                  'fleet-service',
                  `/tickets/cancel-reservation/${busOrder.reservation_reference}`,
                  { method: 'PATCH' },
                );
                this.logger.log(
                  'Successfully cancelled reservation in fleet service',
                  {
                    orderId: busOrder.id,
                    reservationReference: busOrder.reservation_reference,
                  },
                );
              } catch (cancelError) {
                this.logger.error(
                  'Failed to cancel reservation in fleet service after QR expiration',
                  {
                    orderId: busOrder.id,
                    reservationReference: busOrder.reservation_reference,
                    error: cancelError.message,
                  },
                );
              }
            }

            this.logger.warn(
              'Payment attempted on expired QR code - Order marked as failed, tickets cancelled, and reservation cleaned up',
              {
                orderId: busOrder.id,
                customerId: body.customer_id,
                expiredAt: busOrder.qr_code_expires_at?.toISOString(),
                attemptedAt: new Date().toISOString(),
                ticketsCancelled: ticketUpdateResult.affected,
                hadReservation: !!busOrder.reservation_reference,
              },
            );

            return BIDV_WEBHOOK_RESPONSE.QR_CODE_EXPIRED;
          }

          return this.handleOrderBus(busOrder, body);

        case !!foodOrder:
          if (foodOrder.payment_status !== PaymentStatus.PENDING)
            return BIDV_WEBHOOK_RESPONSE.ORDER_PAID;

          // Check if QR code has expired
          if (isQrCodeExpired(foodOrder.qr_code_expires_at)) {
            // Mark order as cancelled due to QR expiration
            await this.foodOrdersRepo.update(foodOrder.id, {
              status: OrderStatus.CANCELLED,
              special_instructions: `${foodOrder.special_instructions || ''} - Payment failed: QR code expired at ${foodOrder.qr_code_expires_at?.toISOString()}`,
            });

            // Cancel all merchant orders for the expired food order
            const merchantOrderUpdateResult =
              await this.merchantOrdersRepo.update(
                { food_order_id: foodOrder.id },
                { status: OrderStatus.CANCELLED },
              );

            this.logger.warn(
              'Payment attempted on expired QR code - Food order marked as cancelled and merchant orders cancelled',
              {
                orderId: foodOrder.id,
                customerId: body.customer_id,
                expiredAt: foodOrder.qr_code_expires_at?.toISOString(),
                attemptedAt: new Date().toISOString(),
                merchantOrdersCancelled: merchantOrderUpdateResult.affected,
              },
            );

            return BIDV_WEBHOOK_RESPONSE.QR_CODE_EXPIRED;
          }

          return this.handleOrderFood(foodOrder, body);

        default:
          return BIDV_WEBHOOK_RESPONSE.CUSTOMER_NOT_FOUND;
      }
    } catch (error) {
      throw error;
    }
  }
}
