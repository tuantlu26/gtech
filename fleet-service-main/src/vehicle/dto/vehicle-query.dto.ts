import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsUUID,
  IsDateString,
  IsEnum,
  IsInt,
  Min,
  Max,
  IsBoolean,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { VehicleStatus } from '../entities/vehicle.entity';

export enum VehicleSortBy {
  NAME = 'name',
  LICENSE_PLATE = 'license_plate',
  ACTIVITY_START_DATE = 'activity_start_date',
  EXPIRY_DATE = 'expiry_date',
  CREATED_AT = 'created_at',
  UPDATED_AT = 'updated_at',
}

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class VehicleQueryDto {
  @ApiPropertyOptional({
    description: 'Search term for vehicle name or license plate',
    example: 'Bus 101',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by license plate number',
    example: '51F-123.45',
  })
  @IsOptional()
  @IsString()
  license_plate?: string;

  @ApiPropertyOptional({
    description: 'Filter by identity group ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  identity_group_id?: string;

  @ApiPropertyOptional({
    description: 'Filter by fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  fleet_id?: string;

  @ApiPropertyOptional({
    description: 'Filter by vehicle status',
    enum: VehicleStatus,
    example: VehicleStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(VehicleStatus)
  status?: VehicleStatus;

  @ApiPropertyOptional({
    description: 'Filter by customer name',
    example: 'Công ty TNHH ABC',
  })
  @IsOptional()
  @IsString()
  customer_name?: string;

  @ApiPropertyOptional({
    description: 'Filter by customer phone number',
    example: '+84901234567',
  })
  @IsOptional()
  @IsString()
  customer_phone?: string;

  @ApiPropertyOptional({
    description: 'Filter by customer email',
    example: 'contact@company.com',
  })
  @IsOptional()
  @IsString()
  customer_email?: string;

  @ApiPropertyOptional({
    description: 'Filter vehicles active from this date (inclusive)',
    example: '2025-01-01',
  })
  @IsOptional()
  @IsDateString()
  activity_start_from?: string;

  @ApiPropertyOptional({
    description: 'Filter vehicles active until this date (inclusive)',
    example: '2025-12-31',
  })
  @IsOptional()
  @IsDateString()
  activity_start_to?: string;

  @ApiPropertyOptional({
    description: 'Filter vehicles expiring from this date (inclusive)',
    example: '2025-01-01',
  })
  @IsOptional()
  @IsDateString()
  expiry_from?: string;

  @ApiPropertyOptional({
    description: 'Filter vehicles expiring until this date (inclusive)',
    example: '2025-12-31',
  })
  @IsOptional()
  @IsDateString()
  expiry_to?: string;

  @ApiPropertyOptional({
    description: 'Include inactive vehicles in results',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  include_inactive?: boolean;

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
    enum: VehicleSortBy,
    example: VehicleSortBy.CREATED_AT,
    default: VehicleSortBy.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(VehicleSortBy)
  sort_by?: VehicleSortBy = VehicleSortBy.CREATED_AT;

  @ApiPropertyOptional({
    description: 'Sort order',
    enum: SortOrder,
    example: SortOrder.DESC,
    default: SortOrder.DESC,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sort_order?: SortOrder = SortOrder.DESC;
}

export class VehicleQueryResult {
  @ApiPropertyOptional({
    description: 'Array of vehicles',
    type: 'array',
  })
  vehicles: any[];

  @ApiPropertyOptional({
    description: 'Total number of vehicles matching the criteria',
    example: 100,
  })
  total: number;

  @ApiPropertyOptional({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 20,
  })
  limit: number;

  @ApiPropertyOptional({
    description: 'Total number of pages',
    example: 5,
  })
  total_pages: number;
}
