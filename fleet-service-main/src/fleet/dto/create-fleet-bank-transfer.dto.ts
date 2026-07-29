import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateFleetBankTransferDto {
  @ApiProperty({
    description: 'Bank name for bank transfer',
    example: 'Vietcombank',
  })
  @IsNotEmpty()
  @IsString()
  bank_name: string;

  @ApiProperty({
    description: 'Account name for bank transfer',
    example: 'Express Fleet Company Ltd.',
  })
  @IsNotEmpty()
  @IsString()
  account_name: string;

  @ApiProperty({
    description: 'Account number for bank transfer',
    example: '1234567890123456',
  })
  @IsNotEmpty()
  @IsString()
  account_number: string;

  @ApiProperty({
    description: 'Additional notes or description for this bank account',
    example: 'Primary business account',
    required: false,
  })
  @IsOptional()
  @IsString()
  notes?: string;
}
