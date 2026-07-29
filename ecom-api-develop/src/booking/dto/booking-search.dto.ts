import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNumber,
  IsString,
  IsOptional,
  IsArray,
  IsDateString,
} from 'class-validator';

export class BookingSearchDto {
  @ApiProperty({
    description: 'ID of the departure place',
    example: 24,
  })
  @Type(() => Number)
  @IsNumber()
  fromPlaceId: number;

  @ApiProperty({
    description: 'ID of the destination place',
    example: 42,
  })
  @Type(() => Number)
  @IsNumber()
  toPlaceId: number;

  @ApiPropertyOptional({
    description: 'Name of the departure place (for display purposes)',
    example: 'Hà Nội',
  })
  @IsOptional()
  @IsString()
  fromPlaceName?: string;

  @ApiPropertyOptional({
    description: 'Name of the destination place (for display purposes)',
    example: 'Ninh Bình',
  })
  @IsOptional()
  @IsString()
  toPlaceName?: string;

  @ApiProperty({
    description: 'Departure date in YYYY-MM-DD format',
    example: '2025-07-03',
  })
  @IsDateString()
  departureDate: string;

  @ApiProperty({
    description: 'Number of tickets needed',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  numTickets: number;

  @ApiPropertyOptional({
    description: 'Earliest departure time filter (HH:MM format)',
    example: '06:00',
  })
  @IsOptional()
  @IsString()
  departureTimeFrom?: string;

  @ApiPropertyOptional({
    description: 'Latest departure time filter (HH:MM format)',
    example: '22:00',
  })
  @IsOptional()
  @IsString()
  departureTimeTo?: string;

  @ApiPropertyOptional({
    description: 'Bus types to filter by',
    example: ['limousine', 'bed'],
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  busTypes?: string[];
}
