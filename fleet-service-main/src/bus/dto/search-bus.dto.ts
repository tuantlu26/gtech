import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsEnum,
  IsBoolean,
  IsNumber,
  Min,
  Max,
  IsArray,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { BusType, Bus } from '../entities/bus.entity';

export enum BusSortBy {
  LICENSE_PLATE = 'license_plate',
  BRAND = 'brand',
  MODEL = 'model',
  SEATS = 'seats',
  CREATED_AT = 'created_at',
  UPDATED_AT = 'updated_at',
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export class SearchBusDto {
  @ApiPropertyOptional({
    description: 'Search term for license plate, brand, model, or description',
    example: 'Hyundai',
  })
  @IsOptional()
  @IsString()
  search?: string;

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
    if (typeof value === 'string') {
      if (value.includes(',')) {
        return value
          .split(',')
          .map((v) => v.trim())
          .filter((v) => v);
      }
      return [value];
    }
    if (Array.isArray(value)) {
      return value.filter((v) => v && typeof v === 'string');
    }
    return undefined;
  })
  busTypes?: BusType[];

  @ApiPropertyOptional({
    description: 'Filter by specific brands',
    example: ['Hyundai', 'Toyota'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (typeof value === 'string') {
      if (value.includes(',')) {
        return value
          .split(',')
          .map((v) => v.trim())
          .filter((v) => v);
      }
      return [value];
    }
    return Array.isArray(value) ? value : undefined;
  })
  brands?: string[];

  @ApiPropertyOptional({
    description: 'Filter by minimum number of seats',
    example: 20,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  minSeats?: number;

  @ApiPropertyOptional({
    description: 'Filter by maximum number of seats',
    example: 50,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  maxSeats?: number;

  @ApiPropertyOptional({
    description: 'Filter by active status',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Filter by buses that have images',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  hasImages?: boolean;

  @ApiPropertyOptional({
    description: 'Include inactive buses in results (admin only)',
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  includeInactive?: boolean = true;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    example: 1,
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 20,
    default: 20,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'Sort field',
    example: BusSortBy.CREATED_AT,
    default: BusSortBy.CREATED_AT,
    enum: BusSortBy,
  })
  @IsOptional()
  @IsEnum(BusSortBy)
  sortBy?: BusSortBy = BusSortBy.CREATED_AT;

  @ApiPropertyOptional({
    description: 'Sort order',
    example: SortOrder.DESC,
    default: SortOrder.DESC,
    enum: SortOrder,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder = SortOrder.DESC;

  @ApiPropertyOptional({
    description: 'ID of the departure place for route-based search',
    example: 24,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  fromPlaceId?: number;

  @ApiPropertyOptional({
    description: 'ID of the arrival place for route-based search',
    example: 27,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  toPlaceId?: number;

  @ApiPropertyOptional({
    description:
      'Departure date for route-based search (YYYY-MM-DD format). The date is converted to day of week (0=Sunday, 1=Monday, etc.) to match bus schedules.',
    example: '2025-06-16',
  })
  @IsOptional()
  @IsString()
  departureDate?: string;

  @ApiPropertyOptional({
    description: 'Number of tickets required for availability check',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  numTickets?: number;
}

export interface SearchBusResult {
  buses: Bus[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
