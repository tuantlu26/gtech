import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import {
  BusOrder,
  BusOrderStatus,
  PaymentStatus,
} from '../../booking/entities/bus-order.entity';
import {
  FoodOrder,
  OrderStatus,
} from '../../food-court/entities/food-order.entity';
import { BusOrderService } from '../../booking/services/bus-order.service';
import { FoodCourtService } from '../../food-court/food-court.service';

@Injectable()
export class QrExpirationCronService {
  private readonly logger = new Logger(QrExpirationCronService.name);

  constructor(
    @InjectRepository(BusOrder)
    private readonly busOrderRepository: Repository<BusOrder>,
    @InjectRepository(FoodOrder)
    private readonly foodOrderRepository: Repository<FoodOrder>,
    private readonly busOrderService: BusOrderService,
    private readonly foodCourtService: FoodCourtService,
  ) {}

  /**
   * Cron job that runs every minute to check for expired QR codes
   * and automatically cancel associated tickets/merchant orders
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async processExpiredQrCodes(): Promise<void> {
    this.logger.log('Starting QR code expiration check...');

    try {
      const now = new Date();

      // Process expired bus orders
      const expiredBusOrdersCount = await this.processExpiredBusOrders(now);

      // Process expired food orders
      const expiredFoodOrdersCount = await this.processExpiredFoodOrders(now);

      if (expiredBusOrdersCount > 0 || expiredFoodOrdersCount > 0) {
        this.logger.log('QR code expiration processing completed', {
          expiredBusOrders: expiredBusOrdersCount,
          expiredFoodOrders: expiredFoodOrdersCount,
          timestamp: now.toISOString(),
        });
      }
    } catch (error) {
      this.logger.error('Failed to process expired QR codes', {
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Process expired bus orders - mark as failed and cancel tickets
   */
  private async processExpiredBusOrders(now: Date): Promise<number> {
    try {
      // Find bus orders with expired QR codes that are still pending
      const expiredBusOrders = await this.busOrderRepository.find({
        where: {
          status: BusOrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: LessThan(now),
        },
        relations: ['tickets'],
      });

      let processedCount = 0;

      for (const order of expiredBusOrders) {
        try {
          // Use the existing service method for consistency
          await this.busOrderService.markOrderAsFailed(
            order.id,
            'QR code expired automatically',
          );
          processedCount++;

          this.logger.log(
            'Bus order automatically failed due to QR expiration',
            {
              orderId: order.id,
              orderNumber: order.order_number,
              customerName: order.customer_name,
              expiredAt: order.qr_code_expires_at?.toISOString(),
              ticketCount: order.tickets?.length || 0,
            },
          );
        } catch (error) {
          this.logger.error('Failed to process expired bus order', {
            orderId: order.id,
            orderNumber: order.order_number,
            error: error.message,
          });
        }
      }

      return processedCount;
    } catch (error) {
      this.logger.error('Failed to query expired bus orders', {
        error: error.message,
      });
      return 0;
    }
  }

  /**
   * Process expired food orders - mark as cancelled and cancel merchant orders
   */
  private async processExpiredFoodOrders(now: Date): Promise<number> {
    try {
      // Find food orders with expired QR codes that are still pending
      const expiredFoodOrders = await this.foodOrderRepository.find({
        where: {
          status: OrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: LessThan(now),
        },
        relations: ['merchant_orders'],
      });

      let processedCount = 0;

      for (const order of expiredFoodOrders) {
        try {
          // Use the existing service method for consistency
          await this.foodCourtService.markOrderAsCancelled(
            order.id,
            'QR code expired automatically',
          );
          processedCount++;

          this.logger.log(
            'Food order automatically cancelled due to QR expiration',
            {
              orderId: order.id,
              orderNumber: order.order_number,
              expiredAt: order.qr_code_expires_at?.toISOString(),
              merchantOrderCount: order.merchant_orders?.length || 0,
            },
          );
        } catch (error) {
          this.logger.error('Failed to process expired food order', {
            orderId: order.id,
            orderNumber: order.order_number,
            error: error.message,
          });
        }
      }

      return processedCount;
    } catch (error) {
      this.logger.error('Failed to query expired food orders', {
        error: error.message,
      });
      return 0;
    }
  }

  /**
   * Manual trigger for testing purposes
   */
  async triggerManualExpiration(): Promise<{
    busOrders: number;
    foodOrders: number;
  }> {
    this.logger.log('Manual QR expiration trigger requested');

    const now = new Date();
    const expiredBusOrders = await this.processExpiredBusOrders(now);
    const expiredFoodOrders = await this.processExpiredFoodOrders(now);

    return {
      busOrders: expiredBusOrders,
      foodOrders: expiredFoodOrders,
    };
  }
}
