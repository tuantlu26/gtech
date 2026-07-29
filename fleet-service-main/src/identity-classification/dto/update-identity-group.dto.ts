import { ApiPropertyOptional } from '@nestjs/swagger';
import { PartialType } from '@nestjs/mapped-types';
import {
  IsString,
  IsOptional,
  Length,
  IsBoolean,
  IsEnum,
  IsArray,
  ArrayMinSize,
} from 'class-validator';
import {
  IdentityGroupType,
  VehicleType,
  PlateComparisonLevel,
  ComparisonMethod,
  AutoRecognitionTiming,
} from '../entities/identity-group.entity';
import { CreateIdentityGroupDto } from './create-identity-group.dto';

export class UpdateIdentityGroupDto extends PartialType(
  CreateIdentityGroupDto,
) {
  @ApiPropertyOptional({
    description: 'Group code (unique identifier, 1-50 characters)',
    example: 'VIP001',
    minLength: 1,
    maxLength: 50,
    type: 'string',
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  code?: string;

  @ApiPropertyOptional({
    description:
      'Group name (1-100 characters). Must be unique across all groups.',
    example: 'Drivers',
    minLength: 1,
    maxLength: 100,
    type: 'string',
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  group_name?: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the identity group and its purpose',
    example:
      'All driver-related identity classifications including senior and junior drivers',
    type: 'string',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Group type (monthly, daily, or VIP)',
    enum: IdentityGroupType,
    example: IdentityGroupType.MONTHLY,
    enumName: 'IdentityGroupType',
  })
  @IsOptional()
  @IsEnum(IdentityGroupType)
  type?: IdentityGroupType;

  @ApiPropertyOptional({
    description: 'Vehicle type (car, motorcycle, or bicycle)',
    enum: VehicleType,
    example: VehicleType.CAR,
    enumName: 'VehicleType',
  })
  @IsOptional()
  @IsEnum(VehicleType)
  vehicle_type?: VehicleType;

  @ApiPropertyOptional({
    description: 'License plate comparison accuracy level',
    enum: PlateComparisonLevel,
    example: PlateComparisonLevel.EXACT,
    enumName: 'PlateComparisonLevel',
  })
  @IsOptional()
  @IsEnum(PlateComparisonLevel)
  plate_comparison_level?: PlateComparisonLevel;

  @ApiPropertyOptional({
    description: 'Comparison method for license plates',
    enum: ComparisonMethod,
    example: ComparisonMethod.COMPARE_ALL,
    enumName: 'ComparisonMethod',
  })
  @IsOptional()
  @IsEnum(ComparisonMethod)
  comparison_method?: ComparisonMethod;

  @ApiPropertyOptional({
    description: 'Auto recognition timing settings (multiple choices allowed)',
    enum: AutoRecognitionTiming,
    isArray: true,
    example: [
      AutoRecognitionTiming.WHEN_ENTERING,
      AutoRecognitionTiming.WHEN_EXITING,
    ],
    enumName: 'AutoRecognitionTiming',
  })
  @IsOptional()
  @IsArray()
  @IsEnum(AutoRecognitionTiming, { each: true })
  @ArrayMinSize(1)
  auto_recognition_timing?: AutoRecognitionTiming[];

  @ApiPropertyOptional({
    description: 'Whether the group is active',
    example: true,
    type: 'boolean',
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
