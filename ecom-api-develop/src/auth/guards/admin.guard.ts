import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Admin, AdminRole } from '../entities/admin.entity';
import {
  IS_PUBLIC_KEY,
  ADMIN_ROLES_KEY,
} from '../decorators/admin-roles.decorator';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Check if the endpoint is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Check if user is an admin
    if (!user || !(user instanceof Admin)) {
      throw new ForbiddenException('Admin access required');
    }

    const admin = user as Admin;

    // Check if admin is active
    if (!admin.is_active) {
      throw new ForbiddenException('Admin account is deactivated');
    }

    // Get required roles from metadata (if set)
    const requiredRoles = this.reflector.get<AdminRole[]>(
      ADMIN_ROLES_KEY,
      context.getHandler(),
    );

    if (requiredRoles && requiredRoles.length > 0) {
      const hasRole = requiredRoles.includes(admin.role);
      if (!hasRole) {
        throw new ForbiddenException('Insufficient permissions');
      }
    }

    return true;
  }
}
