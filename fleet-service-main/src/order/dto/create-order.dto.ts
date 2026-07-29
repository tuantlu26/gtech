import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsString,
  ValidateNested,
  IsOptional,
  IsEnum,
  IsInt,
  Min,
} from 'class-validator';
import {
  IsValidPhoneNumber,
  formatPhoneNumberE164,
} from '../../shared/decorators/is-valid-phone-number.decorator';
import { CreateTicketDto } from './create-ticket.dto';
import { PaymentMethod } from '../entities/order.entity';
import { SaleChannel } from '../../ticket/entities/fleet-ticket.entity';

export class CreateOrderDto {
  @ApiProperty({ description: 'Name of the customer', example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  customer_name: string;

  @ApiPropertyOptional({
    description: 'Phone number of the customer (Vietnam only, optional)',
    example: '+84901234567',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => (value ? formatPhoneNumberE164(value) : undefined))
  @IsValidPhoneNumber()
  customer_phone?: string;

  @ApiPropertyOptional({
    description: 'Email address of the customer (optional)',
    example: 'john.doe@example.com',
    required: false,
  })
  @IsOptional()
  customer_email?: string;

  @ApiProperty({
    description: 'Payment method for the order',
    enum: PaymentMethod,
    example: PaymentMethod.CASH,
  })
  @IsEnum(PaymentMethod)
  payment_method: PaymentMethod;

  @ApiPropertyOptional({
    description: 'Sales channel for the tickets in this order',
    enum: SaleChannel,
    example: SaleChannel.ONLINE,
    default: SaleChannel.ONLINE,
  })
  @IsOptional()
  @IsEnum(SaleChannel)
  sale_channel?: SaleChannel = SaleChannel.ONLINE;

  @ApiProperty({
    description: 'List of tickets for the order',
    type: [CreateTicketDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTicketDto)
  tickets: CreateTicketDto[];
}

export class CalculateOrderTicketDto {
  @ApiProperty({
    description: 'The ID of the bus dropoff point for this ticket',
    example: 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
  })
  @IsString()
  @IsNotEmpty()
  dropoff_id: string;

  @ApiProperty({
    description: 'Quantity of tickets',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  quantity: number;

  @IsString()
  @IsNotEmpty()
  id: string;
}

export class CalculateOrderPriceDto {
  @ApiProperty({
    description: 'List of tickets for the order',
    type: [CalculateOrderTicketDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CalculateOrderTicketDto)
  tickets: CalculateOrderTicketDto[];
}
