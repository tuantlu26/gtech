import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsInt,
  Min,
  IsDateString,
  IsOptional,
  IsEnum,
  IsString,
  Matches,
  IsArray,
  IsNumber,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { BusType } from '../../bus/entities/bus.entity';
import { BusDropOff } from '../../bus-dropoff/entities/bus-dropoff.entity';
import { BusSchedule } from '../entities/bus-schedule.entity';

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export class SearchBusScheduleDto {
  @ApiProperty({
    description: 'ID of the departure place',
    example: 24,
  })
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  fromPlaceId: number;

  @ApiProperty({
    description: 'ID of the arrival/to place',
    example: 31,
  })
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  toPlaceId: number;

  @ApiProperty({
    description: 'Number of tickets required',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  @Type(() => Number)
  numTickets: number;

  @ApiProperty({
    description:
      'Departure date in YYYY-MM-DD format for arrival time calculation',
    example: '2024-12-25',
  })
  @IsNotEmpty()
  @IsDateString()
  departureDate: string;

  @ApiPropertyOptional({
    description: 'Filter by bus types (multiple values supported)',
    enum: BusType,
    enumName: 'BusType',
    isArray: true,
    example: [BusType.CHAIR, BusType.LIMOUSINE],
  })
  @IsOptional()
  @IsArray()
  @IsEnum(BusType, { each: true })
  @Transform(({ value }) => {
    if (!value) return undefined;

    // Handle single string value from query parameter
    if (typeof value === 'string') {
      // Check if it's a comma-separated string (common with some HTTP clients)
      if (value.includes(',')) {
        return value
          .split(',')
          .map((v) => v.trim())
          .filter((v) => v);
      }
      return [value];
    }

    // Handle array of values
    if (Array.isArray(value)) {
      return value.filter((v) => v && typeof v === 'string');
    }

    return undefined;
  })
  busTypes?: BusType[];

  @ApiPropertyOptional({
    description: 'Sort by departure time',
    enum: SortOrder,
    example: SortOrder.ASC,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sortByDepartureTime?: SortOrder;

  @ApiPropertyOptional({
    description: 'Sort by drop off price',
    enum: SortOrder,
    example: SortOrder.ASC,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sortByPrice?: SortOrder;

  @ApiPropertyOptional({
    description: 'Filter departure time from (HH:MM format)',
    example: '08:00',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'departureTimeFrom must be in HH:MM format',
  })
  departureTimeFrom?: string;

  @ApiPropertyOptional({
    description: 'Filter departure time to (HH:MM format)',
    example: '18:00',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'departureTimeTo must be in HH:MM format',
  })
  departureTimeTo?: string;
}

/**
 * Extended BusSchedule class for search response that includes remaining tickets data
 */
export class BusScheduleWithAvailability extends BusSchedule {
  @ApiProperty({
    description: 'Number of remaining tickets available for this bus schedule',
    example: 25,
  })
  remainingTickets: number;

  @ApiProperty({
    description: 'Drop-off locations for this schedule',
    type: () => [BusDropOff],
    isArray: true,
  })
  dropoffs: BusDropOff[];
}
