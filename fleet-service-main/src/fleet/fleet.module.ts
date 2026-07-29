import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FleetService } from './fleet.service';
import { FleetController } from './fleet.controller';

import { FleetBankTransferService } from './services/fleet-bank-transfer.service';
import { Fleet } from './entities/fleet.entity';
import { FleetBankTransfer } from './entities/fleet-bank-transfer.entity';
import { SharedModule } from '../shared/shared.module';

@Module({
  imports: [TypeOrmModule.forFeature([Fleet, FleetBankTransfer]), SharedModule],
  controllers: [FleetController],
  providers: [FleetService, FleetBankTransferService],
  exports: [
    FleetService,
    FleetBankTransferService,
    TypeOrmModule.forFeature([Fleet, FleetBankTransfer]),
  ],
})
export class FleetModule {}
