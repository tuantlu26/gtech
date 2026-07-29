import {
  IsString,
  IsUUID,
  IsDateString,
  IsOptional,
  IsEnum,
  IsEmail,
  IsBoolean,
  MaxLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { VehicleStatus } from '../entities/vehicle.entity';
import {
  IsValidPhoneNumber,
  formatPhoneNumberE164,
} from '../../shared/decorators/is-valid-phone-number.decorator';

export class UpdateVehicleDto {
  @ApiPropertyOptional({
    description: 'Name of the vehicle',
    example: 'Xe buýt tuyến 101',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional({
    description: 'License plate number of the vehicle',
    example: '51F-123.45',
    maxLength: 20,
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  license_plate?: string;

  @ApiPropertyOptional({
    description: 'Activity start date when the vehicle becomes active',
    example: '2025-06-26T14:20:39.000Z',
  })
  @IsOptional()
  @IsDateString()
  activity_start_date?: string;

  @ApiPropertyOptional({
    description: 'Expiry date when the vehicle access expires',
    example: '2025-07-26T23:59:59.000Z',
  })
  @IsOptional()
  @IsDateString()
  expiry_date?: string;

  @ApiPropertyOptional({
    description: 'Identity group ID that this vehicle belongs to',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  identity_group_id?: string;

  @ApiPropertyOptional({
    description: 'Customer name associated with this vehicle',
    example: 'Công ty TNHH ABC',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  customer_name?: string;

  @ApiPropertyOptional({
    description: 'Customer phone number (Vietnam format)',
    example: '+84901234567',
  })
  @IsOptional()
  @Transform(({ value }) => (value ? formatPhoneNumberE164(value) : undefined))
  @IsValidPhoneNumber()
  customer_phone?: string;

  @ApiPropertyOptional({
    description: 'Customer email address',
    example: 'contact@company.com',
  })
  @IsOptional()
  @IsEmail()
  customer_email?: string;

  @ApiPropertyOptional({
    description: 'Current status of the vehicle',
    enum: VehicleStatus,
    example: VehicleStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(VehicleStatus)
  status?: VehicleStatus;

  @ApiPropertyOptional({
    description: 'Additional notes about the vehicle',
    example: 'Special access required for maintenance area',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    description: 'Fleet ID if the vehicle belongs to a specific fleet',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  fleet_id?: string;

  @ApiPropertyOptional({
    description: 'Whether the vehicle record is active',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
