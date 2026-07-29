import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusScheduleService } from './bus-schedule.service';
import { BusScheduleController } from './bus-schedule.controller';
import { BusSchedule } from './entities/bus-schedule.entity';
import { Bus } from '../bus/entities/bus.entity';
import { FleetTicket } from '../ticket/entities/fleet-ticket.entity';
import { Fleet } from '../fleet/entities/fleet.entity';
import { AuthModule } from '../auth/auth.module';
import { EmployeesModule } from '../employees/employees.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([BusSchedule, Bus, FleetTicket, Fleet]),
    AuthModule,
    EmployeesModule,
  ],
  controllers: [BusScheduleController],
  providers: [BusScheduleService],
  exports: [BusScheduleService],
})
export class BusScheduleModule {}
