import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaymentStatus } from '../entities/bus-order.entity';

export class UpdateOrderStatusDto {
  @ApiProperty({
    example: 'paid',
    enum: PaymentStatus,
    description: 'Payment status to update to',
    default: 'paid',
  })
  @IsEnum(PaymentStatus)
  @IsOptional()
  payment_status: PaymentStatus = PaymentStatus.PAID;

  @ApiProperty({
    example: 'Payment confirmed via test endpoint',
    description: 'Optional notes about the status update',
    required: false,
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    example: true,
    description: 'Whether to issue tickets after payment confirmation',
    required: false,
    default: true,
  })
  @IsOptional()
  issue_tickets?: boolean;
}
