import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { DatabaseSeederService } from '../database/database-seeder.service';
import { BusStationEmployee } from '../employees/entities/bus-station-employee.entity';
import { OrderModule } from '../order/order.module';

@Module({
  imports: [TypeOrmModule.forFeature([BusStationEmployee]), OrderModule],
  controllers: [AdminController],
  providers: [DatabaseSeederService],
  exports: [DatabaseSeederService],
})
export class AdminModule {}
