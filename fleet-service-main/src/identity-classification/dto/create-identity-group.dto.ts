import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  Length,
  IsOptional,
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

export class CreateIdentityGroupDto {
  @ApiProperty({
    description: 'Group code (unique identifier, 1-50 characters)',
    example: 'VIP001',
    minLength: 1,
    maxLength: 50,
    type: 'string',
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  code: string;

  @ApiProperty({
    description:
      'Group name (1-100 characters). Must be unique across all groups.',
    example: 'Drivers',
    minLength: 1,
    maxLength: 100,
    type: 'string',
    examples: {
      drivers: {
        value: 'Drivers',
        description: 'Bus drivers and vehicle operators',
      },
      maintenance: {
        value: 'Maintenance',
        description: 'Technical and maintenance staff',
      },
      visitors: {
        value: 'Visitors',
        description: 'External visitors and guests',
      },
      management: {
        value: 'Management',
        description: 'Management and supervisory staff',
      },
    },
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  group_name: string;

  @ApiPropertyOptional({
    description:
      'Detailed description of the identity group and its purpose (optional)',
    example:
      'All driver-related identity classifications including senior and junior drivers',
    type: 'string',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Group type (monthly, daily, or VIP)',
    enum: IdentityGroupType,
    example: IdentityGroupType.MONTHLY,
    enumName: 'IdentityGroupType',
  })
  @IsEnum(IdentityGroupType)
  type: IdentityGroupType;

  @ApiProperty({
    description: 'Vehicle type (car, motorcycle, or bicycle)',
    enum: VehicleType,
    example: VehicleType.CAR,
    enumName: 'VehicleType',
  })
  @IsEnum(VehicleType)
  vehicle_type: VehicleType;

  @ApiProperty({
    description: 'License plate comparison accuracy level',
    enum: PlateComparisonLevel,
    example: PlateComparisonLevel.EXACT,
    enumName: 'PlateComparisonLevel',
  })
  @IsEnum(PlateComparisonLevel)
  plate_comparison_level: PlateComparisonLevel;

  @ApiProperty({
    description: 'Comparison method for license plates',
    enum: ComparisonMethod,
    example: ComparisonMethod.COMPARE_ALL,
    enumName: 'ComparisonMethod',
  })
  @IsEnum(ComparisonMethod)
  comparison_method: ComparisonMethod;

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
    description:
      'Whether the group is active. Defaults to true if not specified.',
    example: true,
    default: true,
    type: 'boolean',
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
