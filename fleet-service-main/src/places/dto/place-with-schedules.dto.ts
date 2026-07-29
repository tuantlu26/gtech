import { ApiProperty } from '@nestjs/swagger';
import { BusSchedule } from '../../bus-schedule/entities/bus-schedule.entity';
import { PlaceDto } from './place.dto';
import { BusDropOff } from '../../bus-dropoff/entities/bus-dropoff.entity';

export class ScheduleWithRemainingTickets extends BusSchedule {
  @ApiProperty({
    description: 'Number of remaining tickets available for this schedule',
    example: 42,
  })
  remaining_tickets: number;
}

export class ScheduleGroupByArrivalPlaceDto {
  @ApiProperty({
    description: 'Arrival place ID',
    example: 2,
  })
  arrival_place_id: number;

  @ApiProperty({
    description: 'Arrival place information',
    type: () => PlaceDto,
  })
  arrival_place: PlaceDto;

  @ApiProperty({
    description: 'Drop-off locations available at this arrival place',
    type: () => [BusDropOff],
    isArray: true,
  })
  dropoff_locations: BusDropOff[];

  @ApiProperty({
    description: 'Bus schedules for this arrival place with remaining tickets',
    type: () => [ScheduleWithRemainingTickets],
    isArray: true,
  })
  schedules: ScheduleWithRemainingTickets[];
}

export class PlaceWithSchedulesDto extends PlaceDto {
  @ApiProperty({
    description: 'Total number of available vehicles/schedules from this place',
    example: 22,
  })
  total_vehicles: number;

  @ApiProperty({
    description: 'Earliest departure time from this place',
    example: '05:22',
  })
  earliest_departure: string;

  @ApiProperty({
    description: 'Starting price from this place',
    example: 280000,
  })
  starting_price: number;

  @ApiProperty({
    description: 'Bus schedules grouped by arrival places',
    type: () => [ScheduleGroupByArrivalPlaceDto],
    isArray: true,
  })
  arrival_place_groups: ScheduleGroupByArrivalPlaceDto[];
}
