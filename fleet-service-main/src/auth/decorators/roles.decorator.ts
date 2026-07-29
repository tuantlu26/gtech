import { SetMetadata } from '@nestjs/common';
import { EmployeeRole } from '../../employees/entities/bus-station-employee.entity';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: EmployeeRole[]) =>
  SetMetadata(ROLES_KEY, roles);
