import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MicroserviceConfig } from './microservice-client.service';

@Injectable()
export class MicroserviceConfigService {
  private readonly logger = new Logger(MicroserviceConfigService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * Get transport service configuration
   */
  getTransportServiceConfig(): MicroserviceConfig {
    const config: MicroserviceConfig = {
      name: 'transport-service',
      baseUrl: this.configService.get<string>(
        'EXTERNAL_BUS_API_BASE_URL',
        'http://transport-service:3001',
      ),
      apiKey: this.configService.get<string>('EXTERNAL_BUS_API_KEY'),
      timeout: this.configService.get<number>(
        'EXTERNAL_BUS_API_TIMEOUT',
        15000,
      ),
      circuitBreaker: {
        failureThreshold: this.configService.get<number>(
          'TRANSPORT_CIRCUIT_BREAKER_FAILURE_THRESHOLD',
          5,
        ),
        timeout: this.configService.get<number>(
          'TRANSPORT_CIRCUIT_BREAKER_TIMEOUT',
          60000,
        ),
        monitoringPeriod: this.configService.get<number>(
          'TRANSPORT_CIRCUIT_BREAKER_MONITORING_PERIOD',
          10000,
        ),
      },
      retry: {
        maxRetries: this.configService.get<number>(
          'TRANSPORT_RETRY_MAX_RETRIES',
          3,
        ),
        initialDelay: this.configService.get<number>(
          'TRANSPORT_RETRY_INITIAL_DELAY',
          1000,
        ),
        maxDelay: this.configService.get<number>(
          'TRANSPORT_RETRY_MAX_DELAY',
          10000,
        ),
        backoffMultiplier: this.configService.get<number>(
          'TRANSPORT_RETRY_BACKOFF_MULTIPLIER',
          2,
        ),
        jitter: this.configService.get<boolean>('TRANSPORT_RETRY_JITTER', true),
        retryOn: (error) => {
          // Retry on network errors and 5xx status codes
          return (
            error.message.includes('ECONNREFUSED') ||
            error.message.includes('timeout') ||
            error.message.includes('5')
          );
        },
      },
      healthCheckEndpoint: '/api/v1/health',
      fallbackEnabled: this.configService.get<boolean>(
        'TRANSPORT_FALLBACK_ENABLED',
        true,
      ),
    };

    this.validateConfig(config);
    return config;
  }

  /**
   * Get health check interval configuration
   */
  getHealthCheckInterval(): number {
    return this.configService.get<number>('HEALTH_CHECK_INTERVAL', 30000);
  }

  /**
   * Get HTTP client timeout configuration
   */
  getHttpClientTimeout(): number {
    return this.configService.get<number>('HTTP_CLIENT_TIMEOUT', 10000);
  }

  /**
   * Validate microservice configuration
   */
  private validateConfig(config: MicroserviceConfig): void {
    const issues: string[] = [];

    if (!config.baseUrl) {
      issues.push('Base URL is required');
    } else if (!this.isValidUrl(config.baseUrl)) {
      issues.push('Base URL must be a valid URL');
    }

    if (config.timeout <= 0) {
      issues.push('Timeout must be a positive number');
    }

    if (config.circuitBreaker.failureThreshold <= 0) {
      issues.push('Circuit breaker failure threshold must be positive');
    }

    if (config.circuitBreaker.timeout <= 0) {
      issues.push('Circuit breaker timeout must be positive');
    }

    if (config.retry.maxRetries < 0) {
      issues.push('Retry max retries must be non-negative');
    }

    if (config.retry.initialDelay <= 0) {
      issues.push('Retry initial delay must be positive');
    }

    if (issues.length > 0) {
      this.logger.warn(`Configuration validation failed for ${config.name}:`, {
        issues,
        serviceName: config.name,
      });
      throw new Error(
        `Invalid configuration for ${config.name}: ${issues.join(', ')}`,
      );
    }

    this.logger.debug(
      `Configuration validated successfully for ${config.name}`,
      {
        serviceName: config.name,
        baseUrl: config.baseUrl,
        timeout: config.timeout,
        hasApiKey: !!config.apiKey,
      },
    );
  }

  /**
   * Check if a string is a valid URL
   */
  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
}
