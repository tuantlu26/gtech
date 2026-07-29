import { PartialType } from '@nestjs/swagger';
import { CreateDeviceDepartmentDto } from './create-device-department.dto';

export class UpdateDeviceDepartmentDto extends PartialType(
  CreateDeviceDepartmentDto,
) {}
