import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { Order } from './entities/order.entity';
import { FleetTicket } from '../ticket/entities/fleet-ticket.entity';
import { BusScheduleModule } from '../bus-schedule/bus-schedule.module';
import { BusDropOffModule } from '../bus-dropoff/bus-dropoff.module';
import { EmployeesModule } from '../employees/employees.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, FleetTicket]),
    BusScheduleModule,
    BusDropOffModule,
    EmployeesModule,
  ],
  controllers: [OrderController],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}
