import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlacesController } from './places.controller';
import { PlacesService } from './places.service';
import { Place } from './entities/place.entity';
import { BusDropOff } from '../bus-dropoff/entities/bus-dropoff.entity';
import { BusSchedule } from '../bus-schedule/entities/bus-schedule.entity';
import { FleetTicket } from '../ticket/entities/fleet-ticket.entity';
import { Fleet } from '../fleet/entities/fleet.entity';
import { EmployeesModule } from '../employees/employees.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Place,
      BusDropOff,
      BusSchedule,
      FleetTicket,
      Fleet,
    ]),
    EmployeesModule,
  ],
  controllers: [PlacesController],
  providers: [PlacesService],
})
export class PlacesModule {}
