import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusService } from './bus.service';
import { BusController } from './bus.controller';
import { BusImageSeederService } from './bus-image-seeder.service';
import { Bus } from './entities/bus.entity';
import { FleetModule } from '../fleet/fleet.module';
import { SharedModule } from '../shared/shared.module';

@Module({
  imports: [TypeOrmModule.forFeature([Bus]), FleetModule, SharedModule],
  controllers: [BusController],
  providers: [BusService, BusImageSeederService],
  exports: [BusService],
})
export class BusModule {}
