import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsUUID,
  IsDateString,
  IsEnum,
  IsString,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { TicketStatus, SaleChannel } from '../entities/fleet-ticket.entity';

export class GetTicketsQueryDto {
  @ApiPropertyOptional({
    description: 'Bus schedule ID to filter by',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  bus_schedule_id?: string;

  @ApiPropertyOptional({
    description: 'Departure date to filter by',
    example: '2024-12-26',
  })
  @IsOptional()
  @IsDateString()
  departure_date?: string;

  @ApiPropertyOptional({
    description: 'Ticket status to filter by',
    enum: TicketStatus,
  })
  @IsOptional()
  @IsEnum(TicketStatus)
  status?: TicketStatus;

  @ApiPropertyOptional({
    description: 'Sales channel to filter by (payment method)',
    enum: SaleChannel,
  })
  @IsOptional()
  @IsEnum(SaleChannel)
  sale_channel?: SaleChannel;

  @ApiPropertyOptional({
    description: 'Start date for created_at filter (inclusive)',
    example: '2024-01-01',
  })
  @IsOptional()
  @IsDateString()
  created_at_start?: string;

  @ApiPropertyOptional({
    description: 'End date for created_at filter (inclusive)',
    example: '2024-12-31',
  })
  @IsOptional()
  @IsDateString()
  created_at_end?: string;

  @ApiPropertyOptional({
    description: 'Search by ticket number',
    example: 'TKT-ABC12345',
  })
  @IsOptional()
  @IsString()
  ticket_number?: string;

  @ApiPropertyOptional({
    description: 'Search by customer name (partial match)',
    example: 'Nguyen Van A',
  })
  @IsOptional()
  @IsString()
  customer_name?: string;

  @ApiPropertyOptional({
    description: 'Search by customer phone number',
    example: '0901234567',
  })
  @IsOptional()
  @IsString()
  customer_phone?: string;

  @ApiPropertyOptional({
    description: 'Search by customer email',
    example: 'customer@example.com',
  })
  @IsOptional()
  @IsString()
  customer_email?: string;

  @ApiPropertyOptional({
    description:
      'General search term (searches across ticket number, customer name, phone, and email)',
    example: 'John Doe',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Fleet ID to filter by (for retailers)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  fleet_id?: string;

  @ApiPropertyOptional({
    description:
      'Employee ID to filter by tickets issued by a specific employee',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  issued_by_employee_id?: string;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    example: 1,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 20,
    default: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'Sort field',
    example: 'created_at',
    default: 'created_at',
  })
  @IsOptional()
  @IsString()
  sort_by?: string = 'created_at';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'DESC',
    default: 'DESC',
    enum: ['ASC', 'DESC'],
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value.toUpperCase())
  sort_order?: 'ASC' | 'DESC' = 'DESC';
}

export class GetAvailabilityQueryDto {
  @ApiPropertyOptional({
    description: 'Start date for availability check',
    example: '2024-12-26',
  })
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @ApiPropertyOptional({
    description: 'End date for availability check',
    example: '2024-12-31',
  })
  @IsOptional()
  @IsDateString()
  end_date?: string;
}
