import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { EmployeeRole } from '../../employees/entities/bus-station-employee.entity';

@Injectable()
export class FleetPermissionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    console.log(
      '[FleetPermissionGuard] User object:',
      JSON.stringify(user, null, 2),
    );

    if (!user) {
      console.log('[FleetPermissionGuard] No user found, returning false');
      return false;
    }

    console.log('[FleetPermissionGuard] User role:', user.role);
    console.log(
      '[FleetPermissionGuard] EmployeeRole.RETAILER:',
      EmployeeRole.RETAILER,
    );
    console.log(
      '[FleetPermissionGuard] Role comparison:',
      user.role === EmployeeRole.RETAILER,
    );

    // Official employees (except retailers) can access all fleets
    if (
      [
        EmployeeRole.ADMIN,
        EmployeeRole.MANAGER,
        EmployeeRole.OPERATOR,
      ].includes(user.role)
    ) {
      console.log(
        '[FleetPermissionGuard] Official employee detected, returning true',
      );
      return true;
    }

    // Retailers need fleet assignment validation (done in service layer)
    if (user.role === EmployeeRole.RETAILER) {
      console.log('[FleetPermissionGuard] Retailer detected, returning true');
      return true;
    }

    console.log(
      '[FleetPermissionGuard] No matching role found, returning false',
    );
    return false;
  }
}
