import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FoodCourtController } from './food-court.controller';
import { FoodCourtService } from './food-court.service';
import { FoodOrderAdminController } from './controllers/food-order-admin.controller';
import { FoodOrderAdminService } from './services/food-order-admin.service';
import { FoodCourtTableAdminController } from './controllers/food-court-table-admin.controller';
import { FoodCourtTableAdminService } from './services/food-court-table-admin.service';
import { MerchantAdminController } from './controllers/merchant-admin.controller';
import { MerchantAdminService } from './services/merchant-admin.service';
import { FoodItemAdminController } from './controllers/food-item-admin.controller';
import { FoodItemAdminService } from './services/food-item-admin.service';
import { FoodCourtTable } from './entities/food-court-table.entity';
import { Merchant } from './entities/merchant.entity';
import { FoodItem } from './entities/food-item.entity';
import { FoodOrder } from './entities/food-order.entity';
import { MerchantOrder } from './entities/merchant-order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderStatusHistory } from './entities/order-status-history.entity';
import { SharedModule } from '../shared/shared.module';
import { BidvOpenApiModule } from 'src/bidv-openapi/bidv-openapi.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FoodCourtTable,
      Merchant,
      FoodItem,
      FoodOrder,
      MerchantOrder,
      OrderItem,
      OrderStatusHistory,
    ]),
    SharedModule,
    BidvOpenApiModule,
  ],
  controllers: [
    FoodCourtController,
    FoodOrderAdminController,
    FoodCourtTableAdminController,
    MerchantAdminController,
    FoodItemAdminController,
  ],
  providers: [
    FoodCourtService,
    FoodOrderAdminService,
    FoodCourtTableAdminService,
    MerchantAdminService,
    FoodItemAdminService,
  ],
  exports: [
    FoodCourtService,
    FoodOrderAdminService,
    FoodCourtTableAdminService,
    MerchantAdminService,
    FoodItemAdminService,
  ],
})
export class FoodCourtModule {}
