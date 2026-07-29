import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
} from 'class-validator';

export class CreateTicketDto {
  @ApiProperty({
    description: 'The ID of the bus schedule for this ticket',
    example: 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
  })
  @IsString()
  @IsNotEmpty()
  bus_schedule_id: string;

  @ApiProperty({
    description: 'The ID of the bus dropoff point for this ticket',
    example: 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
  })
  @IsString()
  @IsNotEmpty()
  dropoff_id: string;

  @ApiProperty({
    description: 'Departure date of the bus for this ticket',
    example: '2024-07-30',
  })
  @IsDateString()
  @IsNotEmpty()
  departure_date: string;

  @ApiProperty({
    description: 'Quantity of tickets',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  quantity: number;
}
