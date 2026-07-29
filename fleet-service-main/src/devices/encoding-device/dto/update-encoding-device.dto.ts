import { PartialType } from '@nestjs/swagger';
import { CreateEncodingDeviceDto } from './create-encoding-device.dto';

export class UpdateEncodingDeviceDto extends PartialType(
  CreateEncodingDeviceDto,
) {}
