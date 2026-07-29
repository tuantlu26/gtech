import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsUUID,
  IsDateString,
  IsNumber,
  IsPositive,
  IsEmail,
  IsOptional,
  IsEnum,
  Matches,
} from 'class-validator';
import { SaleChannel } from '../entities/fleet-ticket.entity';

export class CreateTicketDto {
  @ApiProperty({
    description: 'ID of the bus schedule',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  bus_schedule_id: string;

  @ApiProperty({
    description: 'ID of the drop-off location',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  dropoff_id: string;

  @ApiProperty({
    description: 'Date of departure',
    example: '2024-12-26',
  })
  @IsDateString()
  @IsNotEmpty()
  departure_date: string;

  @ApiProperty({
    description: 'Time of departure',
    example: '08:00:00',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'departure_time must be in HH:MM:SS format',
  })
  departure_time: string;

  @ApiProperty({
    description: 'Ticket price',
    example: 150000,
  })
  @IsNumber()
  @IsPositive()
  price: number;

  @ApiProperty({
    description: 'Customer full name',
    example: 'Nguyen Van A',
  })
  @IsString()
  @IsNotEmpty()
  customer_name: string;

  @ApiProperty({
    description: 'Customer phone number',
    example: '0901234567',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9+\-\s()]*$/, {
    message: 'customer_phone must be a valid phone number',
  })
  customer_phone: string;

  @ApiPropertyOptional({
    description: 'Customer email address',
    example: 'customer@example.com',
  })
  @IsOptional()
  @IsEmail()
  customer_email?: string;

  @ApiProperty({
    description: 'Sales channel',
    enum: SaleChannel,
    default: SaleChannel.ONLINE,
  })
  @IsEnum(SaleChannel)
  sale_channel: SaleChannel = SaleChannel.ONLINE;

  @ApiPropertyOptional({
    description: 'External order ID from booking service',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsString()
  external_order_id?: string;

  @ApiPropertyOptional({
    description: 'Additional notes for the ticket',
    example: 'Passenger has mobility assistance requirement',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}
