import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response, NextFunction } from 'express';

/**
 * Middleware to validate API keys for inter-service communication
 */
@Injectable()
export class ApiKeyMiddleware implements NestMiddleware {
  private readonly logger = new Logger(ApiKeyMiddleware.name);
  private readonly validApiKeys: string[];

  constructor(private readonly configService: ConfigService) {
    const apiKeysStr = this.configService.get<string>('API_KEYS', '');
    this.validApiKeys = apiKeysStr
      .split(',')
      .map((key) => key.trim())
      .filter((key) => key.length > 0);

    this.logger.log(`Configured ${this.validApiKeys.length} API keys`);
  }

  use(req: Request, res: Response, next: NextFunction): void {
    const apiKey = req.headers['x-api-key'] as string;
    const userAgent = req.headers['user-agent'] as string;

    this.logger.debug(
      `API request from ${userAgent} with key: ${apiKey?.substring(0, 8)}***`,
    );

    if (!apiKey) {
      this.logger.warn(
        `Unauthorized request from ${req.ip} - No API key provided`,
      );
      throw new UnauthorizedException('API key is required');
    }

    if (!this.validApiKeys.includes(apiKey)) {
      this.logger.warn(
        `Unauthorized request from ${req.ip} - Invalid API key: ${apiKey.substring(0, 8)}***`,
      );
      throw new UnauthorizedException('Invalid API key');
    }

    this.logger.debug(`Authorized request from ${userAgent}`);
    next();
  }
}
