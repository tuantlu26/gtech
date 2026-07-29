import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { User } from '../entities/user.entity';
import { Admin } from '../entities/admin.entity';
import { IS_PUBLIC_KEY } from '../decorators/admin-roles.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if the endpoint is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }
    // First, run the default JWT authentication
    const canActivate = await super.canActivate(context);

    if (!canActivate) {
      return false;
    }

    // Get the request object to access the user
    const request = context.switchToHttp().getRequest();
    const userOrAdmin = request.user as User | Admin;

    // Check if the user or admin account is inactive
    if (!userOrAdmin.is_active) {
      const accountType = this.isUser(userOrAdmin)
        ? 'Người dùng'
        : 'Quản trị viên';
      throw new UnauthorizedException(
        `Tài khoản ${accountType} đã bị vô hiệu hóa. Vui lòng liên hệ bộ phận hỗ trợ.`,
      );
    }

    return true;
  }

  /**
   * Type guard to check if the authenticated entity is a User
   */
  private isUser(userOrAdmin: User | Admin): userOrAdmin is User {
    return !('role' in userOrAdmin);
  }
}
