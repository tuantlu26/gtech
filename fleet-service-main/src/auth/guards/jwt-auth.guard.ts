import { Injectable, ExecutionContext, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const handler = context.getHandler();
    const controller = context.getClass();

    this.logger.debug(
      `JwtAuthGuard.canActivate called for ${controller.name}.${handler.name}`,
    );
    this.logger.debug(`Request URL: ${request.method} ${request.url}`);
    this.logger.debug(
      `Request headers: ${JSON.stringify(request.headers, null, 2)}`,
    );

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      handler,
      controller,
    ]);

    this.logger.debug(`Is public endpoint: ${isPublic}`);

    if (isPublic) {
      this.logger.debug('Public endpoint detected, allowing access');
      return true;
    }

    this.logger.debug('Protected endpoint, proceeding with JWT authentication');
    const result = super.canActivate(context);

    if (result instanceof Promise) {
      return result
        .then((canActivate) => {
          this.logger.debug(`JWT authentication result: ${canActivate}`);
          if (canActivate && request.user) {
            this.logger.debug(
              `Authenticated user: ${JSON.stringify(
                {
                  id: request.user.id,
                  email: request.user.email,
                  role: request.user.role,
                },
                null,
                2,
              )}`,
            );
          }
          return canActivate;
        })
        .catch((error) => {
          this.logger.error(
            `JWT authentication failed: ${error.message}`,
            error.stack,
          );
          throw error;
        });
    }

    this.logger.debug(`JWT authentication result: ${result}`);
    return result;
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();

    this.logger.debug(`JwtAuthGuard.handleRequest called`);
    this.logger.debug(`Error: ${err ? err.message : 'none'}`);
    this.logger.debug(
      `User: ${
        user
          ? JSON.stringify(
              {
                id: user.id,
                email: user.email,
                role: user.role,
              },
              null,
              2,
            )
          : 'none'
      }`,
    );
    this.logger.debug(`Info: ${info ? info.message : 'none'}`);

    if (err) {
      this.logger.error(`Authentication error: ${err.message}`, err.stack);
    }

    if (!user) {
      this.logger.warn(
        `Authentication failed - no user found for ${request.method} ${request.url}`,
      );
    }

    return super.handleRequest(err, user, info, context);
  }
}
