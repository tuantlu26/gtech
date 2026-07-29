import { PartialType } from '@nestjs/swagger';
import { CreateBusScheduleDto } from './create-bus-schedule.dto';

export class UpdateBusScheduleDto extends PartialType(CreateBusScheduleDto) {}
