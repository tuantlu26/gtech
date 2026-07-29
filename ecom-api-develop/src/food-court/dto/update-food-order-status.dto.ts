import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsDateString } from 'class-validator';
import { OrderStatus, PaymentStatus } from '../entities/food-order.entity';

export class UpdateFoodOrderStatusDto {
  @ApiProperty({
    description: 'The new status of the food order',
    enum: OrderStatus,
    example: OrderStatus.CONFIRMED,
  })
  @IsEnum(OrderStatus)
  status: OrderStatus;

  @ApiProperty({
    description: 'Optional reason for the status change',
    example: 'Order confirmed by kitchen',
    required: false,
  })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiProperty({
    description: 'Estimated ready time (ISO 8601 format)',
    example: '2024-01-01T12:30:00Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  estimated_ready_at?: string;
}

export class UpdateFoodOrderPaymentStatusDto {
  @ApiProperty({
    description: 'The new payment status of the food order',
    enum: PaymentStatus,
    example: PaymentStatus.PAID,
  })
  @IsEnum(PaymentStatus)
  payment_status: PaymentStatus;

  @ApiProperty({
    description: 'Optional reason for the payment status change',
    example: 'Payment confirmed via card',
    required: false,
  })
  @IsOptional()
  @IsString()
  reason?: string;
}
