import {
  IsString,
  IsNumber,
  IsOptional,
  IsBoolean,
  Min,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { BusType } from '../entities/bus.entity';

export class CreateBusDto {
  @ApiProperty({
    example: '51F-123.45',
    description: 'The license plate number of the bus',
  })
  @IsString()
  license_plate: string;

  @ApiProperty({
    example: 'Hyundai',
    description: 'The brand/manufacturer of the bus',
  })
  @IsString()
  brand: string;

  @ApiProperty({
    example: 'County',
    description: 'The model of the bus',
  })
  @IsString()
  model: string;

  @ApiProperty({
    example: BusType.CHAIR,
    description: 'The type of the bus',
    enum: BusType,
    enumName: 'BusType',
  })
  @IsEnum(BusType)
  bus_type: BusType;

  @ApiProperty({
    example: 45,
    description: 'The number of seats in the bus',
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  seats: number;

  @ApiPropertyOptional({
    example: 'Air-conditioned bus with WiFi',
    description: 'Additional description or features of the bus',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether the bus is active and available for service',
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}
