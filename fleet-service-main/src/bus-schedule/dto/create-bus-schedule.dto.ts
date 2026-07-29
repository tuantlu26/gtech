import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsOptional,
  Min,
  Max,
  Matches,
  IsNotEmpty,
  IsNumber,
  IsEnum,
  IsUUID,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';
import { ScheduleStatus } from '../entities/bus-schedule.entity';

export class CreateBusScheduleDto {
  @ApiProperty({
    description: 'ID of the bus for this schedule',
    example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
  })
  @IsUUID()
  @IsNotEmpty()
  bus_id: string;

  @ApiProperty({
    description: 'ID of the departure place for this schedule',
    example: 24,
  })
  @IsNumber()
  @IsNotEmpty()
  departure_place_id: number;

  @ApiPropertyOptional({
    description: 'ID of the arrival place for this schedule',
    example: 31,
  })
  @IsOptional()
  @IsNumber()
  arrival_place_id?: number;

  @ApiProperty({
    description: 'Departure time in HH:mm:ss format',
    example: '08:00:00',
  })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'departure_time must be in HH:mm:ss format',
  })
  departure_time: string;

  @ApiPropertyOptional({
    description: 'Arrival time in HH:mm:ss format',
    example: '12:00:00',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'arrival_time must be in HH:mm:ss format',
  })
  arrival_time?: string;

  @ApiPropertyOptional({
    description: 'Days of week (array of numbers: 0-6, where 0 is Sunday)',
    example: [1, 2, 3, 4, 5],
    type: [Number],
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one day must be specified' })
  @ArrayMaxSize(7, { message: 'Maximum 7 days can be specified' })
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(6, { each: true })
  days_of_week?: number[];

  @ApiPropertyOptional({
    description: 'Base price for this schedule',
    example: 150000,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiPropertyOptional({
    description: 'Number of available seats for this schedule',
    example: 45,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  available_seats?: number;

  @ApiPropertyOptional({
    description: 'Status of the schedule',
    enum: ScheduleStatus,
    default: ScheduleStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(ScheduleStatus)
  status?: ScheduleStatus;

  @ApiPropertyOptional({
    description: 'Additional notes for this schedule',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}
