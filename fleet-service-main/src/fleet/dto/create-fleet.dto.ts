import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsArray,
  ValidateNested,
} from 'class-validator';
import {
  IsValidPhoneNumber,
  formatPhoneNumberE164,
} from '../../shared/decorators/is-valid-phone-number.decorator';
import { CreateFleetBankTransferDto } from './create-fleet-bank-transfer.dto';

export class CreateFleetDto {
  @ApiProperty({
    description: 'The name of the fleet',
    example: 'Express Fleet',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'The description of the fleet',
    example: 'A fleet of express buses',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Phone number of the fleet (Vietnam only, optional)',
    example: '+84901234567',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => (value ? formatPhoneNumberE164(value) : undefined))
  @IsValidPhoneNumber()
  phone_number?: string;

  @ApiProperty({
    description: 'Fleet policy in markdown format',
    example:
      '# Fleet Policy\n\n## Rules\n- No smoking\n- No pets allowed\n\n## Safety\n- Seatbelt required',
    required: false,
  })
  @IsOptional()
  @IsString()
  policy?: string;

  @ApiProperty({
    description: 'Array of bank transfer information for the fleet',
    type: [CreateFleetBankTransferDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateFleetBankTransferDto)
  bank_transfers?: CreateFleetBankTransferDto[];
}
