import { Module } from '@nestjs/common';
import { BidvOpenApiModule } from 'src/bidv-openapi/bidv-openapi.module';
import { BidvWebhookController } from './bidv-webhook-logs.controller';
import { BidvWebhookLogsService } from './bidv-webhook-logs.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BidvWebhookLog } from './entities/bidv-webhook-log.entity';
import { BusOrder } from 'src/booking/entities/bus-order.entity';
import { BusTicket } from 'src/booking/entities/bus-ticket.entity';
import { FoodOrder } from 'src/food-court/entities/food-order.entity';
import { MerchantOrder } from 'src/food-court/entities/merchant-order.entity';
import { SharedModule } from 'src/shared/shared.module';

@Module({
  imports: [
    BidvOpenApiModule,
    TypeOrmModule.forFeature([
      BidvWebhookLog,
      BusOrder,
      BusTicket,
      FoodOrder,
      MerchantOrder,
    ]),
    SharedModule,
  ],
  controllers: [BidvWebhookController],
  providers: [BidvWebhookLogsService],
})
export class BidvWebhookLogsModule {}
