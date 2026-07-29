import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminOrdersController } from './controllers/admin-orders.controller';
import { AdminOrdersService } from './services/admin-orders.service';
import { BusOrder } from '../booking/entities/bus-order.entity';
import { BusTicket } from '../booking/entities/bus-ticket.entity';
import { FoodOrder } from '../food-court/entities/food-order.entity';
import { FoodCourtTable } from '../food-court/entities/food-court-table.entity';
import { MerchantOrder } from '../food-court/entities/merchant-order.entity';
import { OrderItem } from '../food-court/entities/order-item.entity';

/**
 * Module quản lý unified admin orders
 * Tổng hợp bus orders và food orders cho admin management
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      // Bus order entities
      BusOrder,
      BusTicket,
      // Food order entities
      FoodOrder,
      FoodCourtTable,
      MerchantOrder,
      OrderItem,
    ]),
  ],
  controllers: [AdminOrdersController],
  providers: [AdminOrdersService],
  exports: [AdminOrdersService],
})
export class AdminOrdersModule {}
