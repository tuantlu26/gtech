import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsEnum,
  IsDateString,
  IsNumber,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { BusOrderStatus, PaymentStatus } from '../entities/bus-order.entity';

export class BusOrderFiltersDto {
  @ApiProperty({
    description: 'Page number for pagination',
    example: 1,
    required: false,
    minimum: 1,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
    required: false,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  limit?: number = 20;

  @ApiProperty({
    description: 'Filter by ticket number',
    example: 'TKT-20241230-0001',
    required: false,
  })
  @IsOptional()
  @IsString()
  ticket_number?: string;

  @ApiProperty({
    description: 'Filter by departure date (YYYY-MM-DD)',
    example: '2024-12-30',
    required: false,
    format: 'date',
  })
  @IsOptional()
  @IsDateString()
  departure_date?: string;

  @ApiProperty({
    description: 'Filter by order status',
    enum: BusOrderStatus,
    example: BusOrderStatus.CONFIRMED,
    required: false,
  })
  @IsOptional()
  @IsEnum(BusOrderStatus)
  status?: BusOrderStatus;

  @ApiProperty({
    description: 'Filter by payment status',
    enum: PaymentStatus,
    example: PaymentStatus.PAID,
    required: false,
  })
  @IsOptional()
  @IsEnum(PaymentStatus)
  payment_status?: PaymentStatus;

  @ApiProperty({
    description: 'Search by order number',
    example: 'BO202412300001',
    required: false,
  })
  @IsOptional()
  @IsString()
  order_number?: string;

  @ApiProperty({
    description: 'Search by customer name',
    example: 'John Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  customer_name?: string;

  @ApiProperty({
    description: 'Search by customer phone',
    example: '+84901234567',
    required: false,
  })
  @IsOptional()
  @IsString()
  customer_phone?: string;
}
