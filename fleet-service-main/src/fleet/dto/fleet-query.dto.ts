import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsDateString,
  IsInt,
  Min,
  Max,
  IsBoolean,
  IsEnum,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import {
  IsValidPhoneNumber,
  formatPhoneNumberE164,
} from '../../shared/decorators/is-valid-phone-number.decorator';

export enum FleetSortBy {
  NAME = 'name',
  CREATED_AT = 'created_at',
  UPDATED_AT = 'updated_at',
  BUS_COUNT = 'bus_count',
}

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class FleetQueryDto {
  @ApiPropertyOptional({
    description: 'Search term for fleet name, description, or phone number',
    example: 'Express',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description:
      'Filter by fleet phone number (supports various formats, will be normalized to E.164)',
    example: '+84901234567',
  })
  @IsOptional()
  @Transform(({ value }) => (value ? formatPhoneNumberE164(value) : undefined))
  @IsValidPhoneNumber()
  phoneNumber?: string;

  @ApiPropertyOptional({
    description: 'Filter by fleets that have images',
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
    description: 'Filter by fleets that have policy',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  hasPolicy?: boolean;

  @ApiPropertyOptional({
    description:
      'Filter by fleet active status. If not provided, returns all fleets regardless of status.',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  is_active?: boolean;

  @ApiPropertyOptional({
    description: 'Filter by fleets created after this date',
    example: '2024-01-01',
  })
  @IsOptional()
  @IsDateString()
  createdAfter?: string;

  @ApiPropertyOptional({
    description: 'Filter by fleets created before this date',
    example: '2024-12-31',
  })
  @IsOptional()
  @IsDateString()
  createdBefore?: string;

  @ApiPropertyOptional({
    description: 'Filter by fleets updated after this date',
    example: '2024-01-01',
  })
  @IsOptional()
  @IsDateString()
  updatedAfter?: string;

  @ApiPropertyOptional({
    description: 'Filter by fleets updated before this date',
    example: '2024-12-31',
  })
  @IsOptional()
  @IsDateString()
  updatedBefore?: string;

  @ApiPropertyOptional({
    description: 'Filter by minimum number of buses in fleet',
    example: 1,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minBusCount?: number;

  @ApiPropertyOptional({
    description: 'Filter by maximum number of buses in fleet',
    example: 100,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxBusCount?: number;

  @ApiPropertyOptional({
    description: 'Include bus count in response',
    example: true,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  includeBusCount?: boolean = false;

  @ApiPropertyOptional({
    description: 'Include buses in response',
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  includeBuses?: boolean = false;

  @ApiPropertyOptional({
    description: 'Include inactive fleets in results (admin only)',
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
  @IsInt()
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
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'Sort field',
    example: FleetSortBy.CREATED_AT,
    default: FleetSortBy.CREATED_AT,
    enum: FleetSortBy,
  })
  @IsOptional()
  @IsEnum(FleetSortBy)
  sortBy?: FleetSortBy = FleetSortBy.CREATED_AT;

  @ApiPropertyOptional({
    description: 'Sort order',
    example: SortOrder.DESC,
    default: SortOrder.DESC,
    enum: SortOrder,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder = SortOrder.DESC;
}

export interface FleetQueryResult {
  fleets: Fleet[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Import Fleet here to avoid circular dependency issues
import { Fleet } from '../entities/fleet.entity';
