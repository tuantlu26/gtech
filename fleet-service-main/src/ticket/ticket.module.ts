import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TicketController } from './ticket.controller';
import { TicketService } from './ticket.service';
import { ReservationCleanupService } from './reservation-cleanup.service';
import { FleetTicket } from './entities/fleet-ticket.entity';
import { BusSchedule } from '../bus-schedule/entities/bus-schedule.entity';
import { BusDropOff } from '../bus-dropoff/entities/bus-dropoff.entity';
import { AuthModule } from '../auth/auth.module';
import { EmployeesModule } from '../employees/employees.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([FleetTicket, BusSchedule, BusDropOff]),
    AuthModule,
    EmployeesModule,
  ],
  controllers: [TicketController],
  providers: [TicketService, ReservationCleanupService],
  exports: [TicketService, ReservationCleanupService],
})
export class TicketModule {}
