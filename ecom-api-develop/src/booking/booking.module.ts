import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingController } from './booking.controller';
import { BusOrderController } from './controllers/bus-order.controller';
import { BusOrderAdminController } from './controllers/bus-order-admin.controller';
import { BusOrderService } from './services/bus-order.service';
import { BusOrderAdminService } from './services/bus-order-admin.service';
import { BusOrder } from './entities/bus-order.entity';
import { BusTicket } from './entities/bus-ticket.entity';
import { Place } from '../places/entities/place.entity';
import { SharedModule } from '../shared/shared.module';
import { BidvOpenApiModule } from 'src/bidv-openapi/bidv-openapi.module';

@Module({
  imports: [
    SharedModule,
    TypeOrmModule.forFeature([BusOrder, BusTicket, Place]),
    BidvOpenApiModule,
  ],
  controllers: [BookingController, BusOrderController, BusOrderAdminController],
  providers: [BusOrderService, BusOrderAdminService],
  exports: [BusOrderService, BusOrderAdminService],
})
export class BookingModule {}
