import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsUUID,
  IsEnum,
  IsIP,
  Length,
  Min,
  Max,
} from 'class-validator';
import { DeviceBrand } from '../../shared/enums/device-brand.enum';
import { CameraType } from '../../shared/enums/camera-type.enum';

export class CreateCameraDto {
  @ApiProperty({
    description: 'Camera name',
    example: 'Camera 213',
  })
  @IsString()
  @Length(1, 255)
  name: string;

  @ApiProperty({
    description: 'Camera IP address',
    example: '192.168.1.213',
  })
  @IsIP()
  ip: string;

  @ApiPropertyOptional({
    description: 'Camera port number',
    example: 554,
    default: 554,
  })
  @IsNumber()
  @Min(1)
  @Max(65535)
  @IsOptional()
  port?: number = 554;

  @ApiProperty({
    description: 'Username for camera authentication',
    example: 'admin',
  })
  @IsString()
  @Length(1, 100)
  username: string;

  @ApiProperty({
    description: 'Password for camera authentication',
  })
  @IsString()
  @Length(1, 255)
  password: string;

  @ApiProperty({
    description: 'RTSP stream path',
    example: '/stream',
  })
  @IsString()
  @Length(1, 255)
  path: string;

  @ApiPropertyOptional({
    description: 'Camera brand',
    enum: DeviceBrand,
    example: DeviceBrand.HIKVISION,
    default: DeviceBrand.HIKVISION,
  })
  @IsEnum(DeviceBrand)
  @IsOptional()
  brand?: DeviceBrand = DeviceBrand.HIKVISION;

  @ApiPropertyOptional({
    description: 'Camera type',
    enum: CameraType,
    example: CameraType.IP_CAMERA_WITH_RECORDER,
    default: CameraType.NORMAL_CAMERA,
  })
  @IsEnum(CameraType)
  @IsOptional()
  camera_type?: CameraType = CameraType.NORMAL_CAMERA;

  @ApiPropertyOptional({
    description: 'Encoding device ID that manages this camera',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID('4')
  @IsOptional()
  encoding_device_id?: string;

  @ApiPropertyOptional({
    description: 'Device area ID where camera is located',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsOptional()
  device_area_id?: string;

  @ApiPropertyOptional({
    description: 'Camera model information',
  })
  @IsString()
  @Length(0, 100)
  @IsOptional()
  model?: string;

  @ApiPropertyOptional({
    description: 'Camera resolution',
    example: '1920x1080',
  })
  @IsString()
  @Length(0, 50)
  @IsOptional()
  resolution?: string;

  @ApiPropertyOptional({
    description: 'Camera frame rate',
    example: 30,
  })
  @IsNumber()
  @Min(1)
  @Max(120)
  @IsOptional()
  frame_rate?: number;
}
