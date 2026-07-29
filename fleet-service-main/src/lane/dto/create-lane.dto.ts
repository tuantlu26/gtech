import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsNumber,
  Min,
} from 'class-validator';
import {
  LaneType,
  BlackLicensePlateRule,
  AutoOpenBarrierRule,
} from '../entities/lane.entity';

export class CreateLaneDto {
  @ApiProperty({
    example: 'Lane 1',
    description: 'The name of the lane',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'L001',
    description: 'The unique code identifier of the lane',
  })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({
    example: 'Computer-01',
    description: 'The computer/machine assigned to this lane',
  })
  @IsString()
  @IsNotEmpty()
  computerMachine: string;

  @ApiProperty({
    example: LaneType.ENTRY,
    description: 'The type of the lane',
    enum: LaneType,
    enumName: 'LaneType',
  })
  @IsEnum(LaneType)
  type: LaneType;

  @ApiPropertyOptional({
    example: BlackLicensePlateRule.ALLOW,
    description: 'Rule for processing black license plates',
    enum: BlackLicensePlateRule,
    enumName: 'BlackLicensePlateRule',
  })
  @IsOptional()
  @IsEnum(BlackLicensePlateRule)
  blackLicensePlateRule?: BlackLicensePlateRule;

  @ApiPropertyOptional({
    example: AutoOpenBarrierRule.WHEN_VALID,
    description: 'Rule for automatically opening the barrier',
    enum: AutoOpenBarrierRule,
    enumName: 'AutoOpenBarrierRule',
  })
  @IsOptional()
  @IsEnum(AutoOpenBarrierRule)
  autoOpenBarrierRule?: AutoOpenBarrierRule;

  @ApiPropertyOptional({
    example: 'Island-01',
    description: 'The island lane identifier',
  })
  @IsOptional()
  @IsString()
  islandLane?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether to use loop detection',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  useLoop?: boolean;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether to display LED board',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  displayLedBoard?: boolean;

  @ApiPropertyOptional({
    example: 5,
    description: 'Minimum time in seconds between entry/exit',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minimumTimeBetweenAccess?: number;
}
