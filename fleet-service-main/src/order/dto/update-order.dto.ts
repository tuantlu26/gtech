import {
  IsEnum,
  IsOptional,
  IsArray,
  ValidateNested,
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
} from 'class-validator';
import { OrderStatus, PaymentMethod } from '../entities/order.entity';
import { SaleChannel } from '../../ticket/entities/fleet-ticket.entity';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsValidPhoneNumber,
  formatPhoneNumberE164,
} from '../../shared/decorators/is-valid-phone-number.decorator';
import { Transform, Type } from 'class-transformer';
import { UpdateTicketDto } from './update-ticket.dto';

export class UpdateOrderDto {
  @ApiPropertyOptional({
    description: 'Name of the customer',
    example: 'John Doe',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  customer_name?: string;

  @ApiPropertyOptional({
    description: 'Updated phone number of the customer (Vietnam only)',
    example: '+84907654321',
  })
  @IsOptional()
  @Transform(({ value }) => (value ? formatPhoneNumberE164(value) : undefined))
  @IsValidPhoneNumber()
  customer_phone?: string;

  @ApiPropertyOptional({
    description: 'Email address of the customer (optional)',
    example: 'john.doe@example.com',
  })
  @IsOptional()
  customer_email?: string;

  @ApiPropertyOptional({
    description: 'Total amount of the order',
    example: 150.75,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  total_amount?: number;

  @ApiPropertyOptional({
    description: 'New status of the order',
    enum: OrderStatus,
    example: OrderStatus.CANCELLED,
  })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiPropertyOptional({
    description: 'Payment method for the order',
    enum: PaymentMethod,
    example: PaymentMethod.QR_CODE,
  })
  @IsOptional()
  @IsEnum(PaymentMethod)
  payment_method?: PaymentMethod;

  @ApiPropertyOptional({
    description: 'Sales channel for the tickets in this order',
    enum: SaleChannel,
    example: SaleChannel.ONLINE,
  })
  @IsOptional()
  @IsEnum(SaleChannel)
  sale_channel?: SaleChannel;

  @ApiPropertyOptional({
    description:
      'List of tickets for the order. If provided, this will replace all existing tickets for the order with the new list. Each ticket in the list can be a partial update if an ID is provided, or a new ticket if no ID is provided.',
    type: [UpdateTicketDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateTicketDto)
  tickets?: UpdateTicketDto[];
}
