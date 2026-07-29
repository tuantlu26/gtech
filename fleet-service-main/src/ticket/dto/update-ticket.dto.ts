import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsUUID,
  IsDateString,
  IsNumber,
  IsPositive,
  IsEmail,
  IsOptional,
  IsEnum,
  Matches,
} from 'class-validator';
import { SaleChannel, TicketStatus } from '../entities/fleet-ticket.entity';

export class UpdateTicketDto {
  @ApiPropertyOptional({
    description: 'ID of the bus schedule',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  bus_schedule_id?: string;

  @ApiPropertyOptional({
    description: 'ID of the drop-off location',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  dropoff_id?: string;

  @ApiPropertyOptional({
    description: 'Date of departure',
    example: '2024-12-26',
  })
  @IsOptional()
  @IsDateString()
  departure_date?: string;

  @ApiPropertyOptional({
    description: 'Time of departure',
    example: '08:00:00',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'departure_time must be in HH:MM:SS format',
  })
  departure_time?: string;

  @ApiPropertyOptional({
    description: 'Ticket price',
    example: 150000,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  price?: number;

  @ApiPropertyOptional({
    description: 'Customer full name',
    example: 'Nguyen Van A',
  })
  @IsOptional()
  @IsString()
  customer_name?: string;

  @ApiPropertyOptional({
    description: 'Customer phone number',
    example: '0901234567',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9+\-\s()]*$/, {
    message: 'customer_phone must be a valid phone number',
  })
  customer_phone?: string;

  @ApiPropertyOptional({
    description: 'Customer email address',
    example: 'customer@example.com',
  })
  @IsOptional()
  @IsEmail()
  customer_email?: string;

  @ApiPropertyOptional({
    description: 'Status of the ticket',
    enum: TicketStatus,
  })
  @IsOptional()
  @IsEnum(TicketStatus)
  status?: TicketStatus;

  @ApiPropertyOptional({
    description: 'Sales channel',
    enum: SaleChannel,
  })
  @IsOptional()
  @IsEnum(SaleChannel)
  sale_channel?: SaleChannel;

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
