import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { CreateOrderDto } from './create-order.dto';

export class CreateExternalOrderDto extends CreateOrderDto {
  @ApiProperty({
    description: 'Identifier of the external system creating the order',
    example: 'booking-platform',
  })
  @IsString()
  @IsNotEmpty()
  system_id: string;

  @ApiPropertyOptional({
    description: 'Human-readable name of the external system',
    example: 'Travel Booking Platform',
  })
  @IsOptional()
  @IsString()
  system_name?: string;

  @ApiPropertyOptional({
    description:
      'Unique reference for ticket reservation (external orders always use reservations)',
    example: 'RES-202512300001',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  reservation_reference?: string;

  @ApiPropertyOptional({
    description: 'Reservation duration in minutes (default 2 minutes)',
    example: 2,
    minimum: 1,
    maximum: 5,
    default: 2,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  reservation_duration_minutes?: number = 2;
}
