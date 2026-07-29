import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsUUID,
  Length,
  Min,
  Max,
} from 'class-validator';
import { AccessProtocol } from '../entities/encoding-device.entity';
import { DeviceBrand } from '../../shared/enums/device-brand.enum';

export class CreateEncodingDeviceDto {
  @ApiProperty({
    description: 'Device brand',
    enum: DeviceBrand,
    example: DeviceBrand.HIKVISION,
    default: DeviceBrand.HIKVISION,
  })
  @IsEnum(DeviceBrand)
  @IsOptional()
  brand?: DeviceBrand = DeviceBrand.HIKVISION;

  @ApiProperty({
    description: 'Access protocol used by the device',
    enum: AccessProtocol,
    example: AccessProtocol.HIKVISION_PRIVATE,
    default: AccessProtocol.HIKVISION_PRIVATE,
  })
  @IsEnum(AccessProtocol)
  @IsOptional()
  access_protocol?: AccessProtocol = AccessProtocol.HIKVISION_PRIVATE;

  @ApiProperty({
    description: 'Device IP address or domain name',
    example: '192.168.1.100',
  })
  @IsString()
  @Length(1, 255)
  device_address: string;

  @ApiPropertyOptional({
    description: 'Whether encrypted connection is enabled',
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  encrypted_add?: boolean = false;

  @ApiPropertyOptional({
    description: 'Encryption key for secure connection',
  })
  @IsString()
  @Length(0, 500)
  @IsOptional()
  encryption_key?: string;

  @ApiPropertyOptional({
    description: 'Device port number',
    example: 8000,
    default: 8000,
  })
  @IsNumber()
  @Min(1)
  @Max(65535)
  @IsOptional()
  device_port?: number = 8000;

  @ApiPropertyOptional({
    description: 'Whether port mapping is enabled',
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  mapped_port?: boolean = false;

  @ApiPropertyOptional({
    description: 'Mapped port number when port mapping is enabled',
    example: 8000,
  })
  @IsNumber()
  @Min(1)
  @Max(65535)
  @IsOptional()
  mapped_port_number?: number;

  @ApiPropertyOptional({
    description: 'Whether to verify stream encryption key',
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  verify_stream_encryption_key?: boolean = false;

  @ApiProperty({
    description: 'Device name',
    example: 'Entrance Camera Device',
  })
  @IsString()
  @Length(1, 255)
  device_name: string;

  @ApiProperty({
    description: 'Username for device authentication',
    example: 'admin',
  })
  @IsString()
  @Length(1, 100)
  user_name: string;

  @ApiProperty({
    description: 'Password for device authentication',
  })
  @IsString()
  @Length(1, 255)
  password: string;

  @ApiPropertyOptional({
    description: 'Device area ID to associate with this device',
    example: 'area-uuid-1',
  })
  @IsUUID('4')
  @IsOptional()
  device_area_id?: string;

  @ApiPropertyOptional({
    description: 'Create a new area with device name if true',
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  create_area_with_device_name?: boolean = false;

  @ApiPropertyOptional({
    description: 'Whether the device is active',
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean = true;
}
