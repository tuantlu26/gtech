import { Injectable, Logger } from '@nestjs/common';

export interface RetryConfig {
  maxRetries: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  retryOn?: (error: Error) => boolean;
  jitter?: boolean;
}

export interface RetryMetrics {
  totalAttempts: number;
  successAttempts: number;
  failureAttempts: number;
  lastRetryTime?: Date;
  averageRetryDelay: number;
}

@Injectable()
export class RetryService {
  private readonly logger = new Logger(RetryService.name);
  private metrics = new Map<string, RetryMetrics>();

  async executeWithRetry<T>(
    operation: () => Promise<T>,
    config: RetryConfig,
    operationName?: string,
  ): Promise<T> {
    const name = operationName || 'unknown-operation';
    let lastError: Error;
    let attempt = 0;
    let totalDelay = 0;

    this.initializeMetrics(name);

    while (attempt <= config.maxRetries) {
      try {
        this.updateMetrics(name, { totalAttempts: 1 });

        const result = await operation();

        this.updateMetrics(name, { successAttempts: 1 });
        this.logger.debug(
          `Operation ${name} succeeded on attempt ${attempt + 1}`,
        );

        return result;
      } catch (error) {
        lastError = error;
        attempt++;

        this.updateMetrics(name, {
          failureAttempts: 1,
          lastRetryTime: new Date(),
        });

        this.logger.warn(`Operation ${name} failed on attempt ${attempt}`, {
          error: error.message,
          attempt,
          maxRetries: config.maxRetries,
        });

        // Check if we should retry this error
        if (config.retryOn && !config.retryOn(error)) {
          this.logger.debug(
            `Not retrying ${name} due to error type: ${error.constructor.name}`,
          );
          break;
        }

        // If this was the last attempt, don't wait
        if (attempt > config.maxRetries) {
          break;
        }

        // Calculate delay for next attempt
        const delay = this.calculateDelay(attempt - 1, config);
        totalDelay += delay;

        this.updateMetrics(name, { averageRetryDelay: totalDelay / attempt });

        this.logger.debug(
          `Retrying ${name} in ${delay}ms (attempt ${attempt}/${config.maxRetries})`,
        );

        await this.sleep(delay);
      }
    }

    this.logger.error(`Operation ${name} failed after ${attempt} attempts`, {
      error: lastError.message,
      totalAttempts: attempt,
    });

    throw lastError;
  }

  getMetrics(operationName: string): RetryMetrics | null {
    return this.metrics.get(operationName) || null;
  }

  getAllMetrics(): Record<string, RetryMetrics> {
    const allMetrics: Record<string, RetryMetrics> = {};

    for (const [name, metrics] of this.metrics) {
      allMetrics[name] = { ...metrics };
    }

    return allMetrics;
  }

  resetMetrics(operationName?: string): void {
    if (operationName) {
      this.metrics.delete(operationName);
      this.logger.debug(`Reset metrics for operation: ${operationName}`);
    } else {
      this.metrics.clear();
      this.logger.debug('Reset all retry metrics');
    }
  }

  private initializeMetrics(name: string): void {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, {
        totalAttempts: 0,
        successAttempts: 0,
        failureAttempts: 0,
        averageRetryDelay: 0,
      });
    }
  }

  private updateMetrics(name: string, updates: Partial<RetryMetrics>): void {
    const current = this.metrics.get(name);
    if (current) {
      this.metrics.set(name, {
        ...current,
        ...Object.fromEntries(
          Object.entries(updates).map(([key, value]) => [
            key,
            typeof value === 'number' && key !== 'averageRetryDelay'
              ? (current[key as keyof RetryMetrics] as number) + value
              : value,
          ]),
        ),
      });
    }
  }

  private calculateDelay(attempt: number, config: RetryConfig): number {
    let delay =
      config.initialDelay * Math.pow(config.backoffMultiplier, attempt);

    // Apply maximum delay limit
    delay = Math.min(delay, config.maxDelay);

    // Apply jitter if enabled
    if (config.jitter) {
      const jitterAmount = delay * 0.1; // 10% jitter
      delay += (Math.random() - 0.5) * 2 * jitterAmount;
    }

    return Math.max(0, Math.round(delay));
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
