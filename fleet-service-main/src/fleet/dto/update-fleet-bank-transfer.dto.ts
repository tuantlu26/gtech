import { PartialType } from '@nestjs/swagger';
import { CreateFleetBankTransferDto } from './create-fleet-bank-transfer.dto';

export class UpdateFleetBankTransferDto extends PartialType(
  CreateFleetBankTransferDto,
) {}
