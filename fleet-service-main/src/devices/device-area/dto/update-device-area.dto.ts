import { PartialType } from '@nestjs/swagger';
import { CreateDeviceAreaDto } from './create-device-area.dto';

export class UpdateDeviceAreaDto extends PartialType(CreateDeviceAreaDto) {}
