import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsDateString, IsString } from 'class-validator';
import {
  BusOrderStatus,
  PaymentStatus,
  PaymentMethod,
} from '../entities/bus-order.entity';

export class BusOrderAdminFiltersDto {
  @ApiProperty({
    example: 1,
    description: 'Page number (default: 1)',
    required: false,
  })
  @IsOptional()
  page?: number = 1;

  @ApiProperty({
    example: 20,
    description: 'Items per page (default: 20)',
    required: false,
  })
  @IsOptional()
  limit?: number = 20;

  @ApiProperty({
    example: 'pending',
    enum: BusOrderStatus,
    description: 'Filter by order status',
    required: false,
  })
  @IsOptional()
  @IsEnum(BusOrderStatus)
  status?: BusOrderStatus;

  @ApiProperty({
    example: 'pending',
    enum: PaymentStatus,
    description: 'Filter by payment status',
    required: false,
  })
  @IsOptional()
  @IsEnum(PaymentStatus)
  payment_status?: PaymentStatus;

  @ApiProperty({
    example: 'Cash',
    enum: PaymentMethod,
    description: 'Filter by payment method',
    required: false,
  })
  @IsOptional()
  @IsEnum(PaymentMethod)
  payment_method?: PaymentMethod;

  @ApiProperty({
    example: '2024-01-01',
    description: 'Filter orders created from this date (YYYY-MM-DD)',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  created_from?: string;

  @ApiProperty({
    example: '2024-12-31',
    description: 'Filter orders created until this date (YYYY-MM-DD)',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  created_to?: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'Search by customer name',
    required: false,
  })
  @IsOptional()
  @IsString()
  customer_name?: string;

  @ApiProperty({
    example: '+84901234567',
    description: 'Search by customer phone',
    required: false,
  })
  @IsOptional()
  @IsString()
  customer_phone?: string;

  @ApiProperty({
    example: 'BO202412300001',
    description: 'Search by order number',
    required: false,
  })
  @IsOptional()
  @IsString()
  order_number?: string;
}
