import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsInt,
  IsOptional,
  Min,
  IsPositive,
  IsNotEmpty,
} from 'class-validator';

export class UpdateBusDropOffDto {
  @ApiProperty({
    description: 'ID of the arrival place for this dropoff',
    example: 31,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  arrival_place_id?: number;

  @ApiProperty({
    description: 'Name of the dropoff location',
    example: 'Ho Chi Minh City',
    required: false,
  })
  @IsString()
  @IsOptional()
  location_name?: string;

  @ApiProperty({
    description:
      'Duration in minutes from departure time to reach this dropoff location',
    example: 90,
  })
  @IsInt()
  @Min(0)
  @IsNotEmpty()
  duration_minutes: number;

  @ApiProperty({
    description: 'Ticket price for this dropoff location',
    example: 150000,
    required: false,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  ticket_price?: number;

  @ApiProperty({
    description: 'Order of the dropoff location in the schedule',
    example: 1,
    required: false,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  dropoff_order?: number;
}
