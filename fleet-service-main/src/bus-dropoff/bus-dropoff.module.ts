import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusDropOffService } from './bus-dropoff.service';
import { BusDropOffController } from './bus-dropoff.controller';
import { BusDropOff } from './entities/bus-dropoff.entity';
import { BusSchedule } from '../bus-schedule/entities/bus-schedule.entity';
import { Bus } from '../bus/entities/bus.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BusDropOff, BusSchedule, Bus])],
  controllers: [BusDropOffController],
  providers: [BusDropOffService],
  exports: [BusDropOffService],
})
export class BusDropOffModule {}
