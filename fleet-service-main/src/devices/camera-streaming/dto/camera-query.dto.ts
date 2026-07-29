import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsUUID,
  IsEnum,
  IsBoolean,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { DeviceBrand } from '../../shared/enums/device-brand.enum';
import { CameraType } from '../../shared/enums/camera-type.enum';

export class CameraQueryDto {
  @ApiPropertyOptional({
    description: 'Search term for camera name',
    example: 'Camera 213',
  })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by camera brand',
    enum: DeviceBrand,
  })
  @IsEnum(DeviceBrand)
  @IsOptional()
  brand?: DeviceBrand;

  @ApiPropertyOptional({
    description: 'Filter by camera type',
    enum: CameraType,
  })
  @IsEnum(CameraType)
  @IsOptional()
  camera_type?: CameraType;

  @ApiPropertyOptional({
    description: 'Filter by device area ID',
  })
  @IsUUID()
  @IsOptional()
  device_area_id?: string;

  @ApiPropertyOptional({
    description: 'Filter by active status',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  is_active?: boolean;

  @ApiPropertyOptional({
    description: 'Filter by streaming status',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  is_streaming?: boolean;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    example: 1,
    default: 1,
  })
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 20,
    default: 20,
  })
  @IsNumber()
  @Min(1)
  @Max(100)
  @IsOptional()
  @Type(() => Number)
  limit?: number = 20;
}
