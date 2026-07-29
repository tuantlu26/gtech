import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsArray,
  IsUUID,
  IsDateString,
  IsNumber,
  Min,
  Max,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CustomerInfoDto {
  @ApiProperty({ description: 'Customer full name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Customer phone number' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ description: 'Customer email address' })
  @IsString()
  @IsOptional()
  email?: string;
}

export class TicketReservationDto {
  @ApiProperty({ description: 'Bus schedule ID' })
  @IsUUID()
  bus_schedule_id: string;

  @ApiProperty({ description: 'Dropoff location ID' })
  @IsUUID()
  dropoff_id: string;

  @ApiProperty({ description: 'Departure date in YYYY-MM-DD format' })
  @IsDateString()
  departure_date: string;

  @ApiProperty({ description: 'Number of tickets to reserve', minimum: 1 })
  @IsNumber()
  @Min(1)
  quantity: number;
}

export class CreateReservedTicketsDto {
  @ApiProperty({ description: 'Unique reference for this reservation' })
  @IsString()
  @IsNotEmpty()
  reservation_reference: string;

  @ApiProperty({ description: 'Customer information' })
  @ValidateNested()
  @Type(() => CustomerInfoDto)
  customer: CustomerInfoDto;

  @ApiProperty({ description: 'List of tickets to reserve' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TicketReservationDto)
  tickets: TicketReservationDto[];

  @ApiProperty({ description: 'Reservation duration in minutes', default: 2 })
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  reservation_duration_minutes?: number = 2;
}

export class ReservedTicketResponseDto {
  @ApiProperty({ description: 'Ticket ID' })
  id: string;

  @ApiProperty({ description: 'Ticket number' })
  ticket_number: string;

  @ApiProperty({ description: 'Bus schedule ID' })
  bus_schedule_id: string;

  @ApiProperty({ description: 'Dropoff ID' })
  dropoff_id: string;

  @ApiProperty({ description: 'Departure date' })
  departure_date: Date;

  @ApiProperty({ description: 'Ticket price' })
  price: number;

  @ApiProperty({ description: 'Reservation reference' })
  reservation_reference: string;

  @ApiProperty({ description: 'When the reservation expires' })
  reserved_until: Date;
}

export class CreateReservedTicketsResponse {
  @ApiProperty({ description: 'Success status' })
  success: boolean;

  @ApiProperty({ description: 'List of reserved tickets' })
  tickets: ReservedTicketResponseDto[];

  @ApiProperty({ description: 'When the reservation expires' })
  reservation_expires_at: Date;

  @ApiProperty({ description: 'Total amount for reserved tickets' })
  total_amount: number;

  @ApiProperty({ description: 'Number of tickets reserved' })
  ticket_count: number;
}

export class ActivateTicketsResponse {
  @ApiProperty({ description: 'Success status' })
  success: boolean;

  @ApiProperty({ description: 'Number of tickets activated' })
  activated_tickets: number;

  @ApiProperty({ description: 'Reservation reference that was activated' })
  reservation_reference: string;
}
