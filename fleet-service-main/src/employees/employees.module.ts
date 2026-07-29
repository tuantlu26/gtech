import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeesService } from './employees.service';
import { EmployeesController } from './employees.controller';
import { BusStationEmployee } from './entities/bus-station-employee.entity';
import { EmployeeFleetAssignment } from './entities/employee-fleet-assignment.entity';
import { EmployeeFleetService } from './services/employee-fleet.service';
import { EmployeeFleetController } from './controllers/employee-fleet.controller';
import { Fleet } from '../fleet/entities/fleet.entity';
import { FleetBankTransfer } from '../fleet/entities/fleet-bank-transfer.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BusStationEmployee,
      EmployeeFleetAssignment,
      Fleet,
      FleetBankTransfer,
    ]),
  ],
  controllers: [EmployeesController, EmployeeFleetController],
  providers: [EmployeesService, EmployeeFleetService],
  exports: [EmployeesService, EmployeeFleetService],
})
export class EmployeesModule {}
