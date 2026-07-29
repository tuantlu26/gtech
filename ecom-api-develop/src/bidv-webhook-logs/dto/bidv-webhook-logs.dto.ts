import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class BidvWebhookGetBillDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  customer_id: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  service_id?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  checksum?: string;
}

export class BidvWebhookPayBillDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  trans_id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  trans_date: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  customer_id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  bill_id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  amount: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  checksum?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  service_id?: string;
}
