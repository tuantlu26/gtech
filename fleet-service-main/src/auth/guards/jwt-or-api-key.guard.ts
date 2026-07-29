import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtOrApiKeyGuard implements CanActivate {
  private readonly logger = new Logger(JwtOrApiKeyGuard.name);

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  private mask(value: string, visibleChars = 4): string {
    if (!value || value.length <= visibleChars * 2) {
      return '****';
    }
    return `${value.substring(
      0,
      visibleChars,
    )}...${value.substring(value.length - visibleChars)}`;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    console.log('[JwtOrApiKeyGuard] === GUARD STARTED ===');
    const request = context.switchToHttp().getRequest();
    const { method, originalUrl, headers, query } = request;

    console.log('[JwtOrApiKeyGuard] Request details:', { method, originalUrl });
    this.logger.debug(`[AuthGuard] Request: ${method} ${originalUrl}`);
    this.logger.debug(`[AuthGuard] Headers: ${JSON.stringify(headers)}`);
    this.logger.debug(`[AuthGuard] Query: ${JSON.stringify(query)}`);

    // Try API Key first
    const apiKey = request.headers['x-api-key'] || request.query.apiKey;
    const validApiKey = this.configService.get<string>('API_KEY');

    this.logger.debug(`[AuthGuard] Attempting API Key authentication.`);
    this.logger.debug(
      `[AuthGuard] Received API key: ${apiKey ? this.mask(apiKey) : '[MISSING]'}`,
    );
    this.logger.debug(
      `[AuthGuard] Expected API key: ${
        validApiKey ? this.mask(validApiKey) : '[MISSING]'
      }`,
    );

    if (apiKey && validApiKey) {
      const isMatch = apiKey === validApiKey;
      this.logger.debug(
        `[AuthGuard] API key validation: ${isMatch ? 'SUCCESS' : 'FAILED'}`,
      );

      if (isMatch) {
        request.user = {
          service: 'external-service',
          type: 'api-key',
        };
        this.logger.debug('[AuthGuard] Authentication successful with API key');
        return true;
      }
    } else {
      if (!apiKey) {
        this.logger.debug(
          '[AuthGuard] No API key provided in headers or query params',
        );
      }
      if (!validApiKey) {
        this.logger.warn(
          '[AuthGuard] API_KEY environment variable is not configured',
        );
      }
    }

    // Try JWT authentication
    this.logger.debug('[AuthGuard] Attempting JWT authentication.');
    const token = this.extractTokenFromHeader(request);
    this.logger.debug(
      `[AuthGuard] Extracted JWT: ${token ? this.mask(token) : '[MISSING]'}`,
    );
    if (!token) {
      this.logger.debug(
        '[AuthGuard] No JWT token found, authentication failed',
      );
      throw new UnauthorizedException(
        'Access denied. Provide either a valid JWT token or API key.',
      );
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });
      console.log(
        '[JwtOrApiKeyGuard] JWT payload verified:',
        JSON.stringify(payload, null, 2),
      );
      request.user = {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
        type: 'jwt',
      };
      this.logger.debug('[AuthGuard] Authentication successful with JWT token');
      this.logger.debug(`[AuthGuard] User: ${JSON.stringify(request.user)}`);
      console.log(
        '[JwtOrApiKeyGuard] Final user object set:',
        JSON.stringify(request.user, null, 2),
      );
      return true;
    } catch (error) {
      this.logger.error(
        `[AuthGuard] JWT verification failed: ${error.message}`,
        error.stack,
      );
      console.log('[JwtOrApiKeyGuard] JWT verification error:', error.message);
      console.log(
        '[JwtOrApiKeyGuard] JWT_SECRET configured:',
        !!this.configService.get<string>('JWT_SECRET'),
      );
      throw new UnauthorizedException(
        'Access denied. Provide either a valid JWT token or API key.',
      );
    }
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
