import { Injectable, Logger } from '@nestjs/common';

export enum CircuitBreakerState {
  CLOSED = 'CLOSED',
  OPEN = 'OPEN',
  HALF_OPEN = 'HALF_OPEN',
}

export interface CircuitBreakerConfig {
  failureThreshold: number;
  timeout: number;
  monitoringPeriod: number;
  expectedExceptionTypes?: (new (...args: any[]) => Error)[];
}

export interface CircuitBreakerMetrics {
  state: CircuitBreakerState;
  failureCount: number;
  successCount: number;
  lastFailureTime?: Date;
  lastSuccessTime?: Date;
  totalRequests: number;
  failureRate: number;
}

@Injectable()
export class CircuitBreakerService {
  private readonly logger = new Logger(CircuitBreakerService.name);
  private circuits = new Map<string, CircuitBreakerContext>();

  createCircuit(name: string, config: CircuitBreakerConfig): void {
    this.circuits.set(name, {
      name,
      state: CircuitBreakerState.CLOSED,
      failureCount: 0,
      successCount: 0,
      lastFailureTime: null,
      lastSuccessTime: null,
      config,
      totalRequests: 0,
    });

    this.logger.log(`Circuit breaker created: ${name}`, {
      config,
      initialState: CircuitBreakerState.CLOSED,
    });
  }

  async execute<T>(
    circuitName: string,
    operation: () => Promise<T>,
    fallback?: () => Promise<T>,
  ): Promise<T> {
    const circuit = this.circuits.get(circuitName);
    if (!circuit) {
      throw new Error(`Circuit breaker '${circuitName}' not found`);
    }

    circuit.totalRequests++;

    if (this.shouldRejectRequest(circuit)) {
      this.logger.warn(
        `Circuit breaker ${circuitName} is OPEN, rejecting request`,
      );
      if (fallback) {
        this.logger.debug(`Executing fallback for circuit ${circuitName}`);
        return await fallback();
      }
      throw new Error(`Circuit breaker ${circuitName} is OPEN`);
    }

    try {
      const result = await operation();
      this.onSuccess(circuit);
      return result;
    } catch (error) {
      this.onFailure(circuit, error);
      if (fallback && this.shouldExecuteFallback(circuit, error)) {
        this.logger.debug(
          `Executing fallback for circuit ${circuitName} after failure`,
        );
        return await fallback();
      }
      throw error;
    }
  }

  getMetrics(circuitName: string): CircuitBreakerMetrics | null {
    const circuit = this.circuits.get(circuitName);
    if (!circuit) {
      return null;
    }

    const failureRate =
      circuit.totalRequests > 0
        ? (circuit.failureCount / circuit.totalRequests) * 100
        : 0;

    return {
      state: circuit.state,
      failureCount: circuit.failureCount,
      successCount: circuit.successCount,
      lastFailureTime: circuit.lastFailureTime,
      lastSuccessTime: circuit.lastSuccessTime,
      totalRequests: circuit.totalRequests,
      failureRate: Math.round(failureRate * 100) / 100,
    };
  }

  getAllMetrics(): Record<string, CircuitBreakerMetrics> {
    const metrics: Record<string, CircuitBreakerMetrics> = {};

    for (const [name] of this.circuits) {
      const circuitMetrics = this.getMetrics(name);
      if (circuitMetrics) {
        metrics[name] = circuitMetrics;
      }
    }

    return metrics;
  }

  resetCircuit(circuitName: string): void {
    const circuit = this.circuits.get(circuitName);
    if (circuit) {
      circuit.state = CircuitBreakerState.CLOSED;
      circuit.failureCount = 0;
      circuit.successCount = 0;
      circuit.lastFailureTime = null;
      circuit.lastSuccessTime = null;
      circuit.totalRequests = 0;

      this.logger.log(`Circuit breaker ${circuitName} has been reset`);
    }
  }

  private shouldRejectRequest(circuit: CircuitBreakerContext): boolean {
    if (circuit.state === CircuitBreakerState.CLOSED) {
      return false;
    }

    if (circuit.state === CircuitBreakerState.OPEN) {
      const now = Date.now();
      const timeoutExpired =
        circuit.lastFailureTime &&
        now - circuit.lastFailureTime.getTime() >= circuit.config.timeout;

      if (timeoutExpired) {
        circuit.state = CircuitBreakerState.HALF_OPEN;
        this.logger.debug(
          `Circuit breaker ${circuit.name} transitioned to HALF_OPEN`,
        );
        return false;
      }
      return true;
    }

    // HALF_OPEN state - allow one request through
    return false;
  }

  private onSuccess(circuit: CircuitBreakerContext): void {
    circuit.successCount++;
    circuit.lastSuccessTime = new Date();
    circuit.failureCount = 0; // Reset failure count on success

    if (circuit.state === CircuitBreakerState.HALF_OPEN) {
      circuit.state = CircuitBreakerState.CLOSED;
      this.logger.log(
        `Circuit breaker ${circuit.name} transitioned to CLOSED after successful request`,
      );
    }

    this.logger.debug(`Circuit breaker ${circuit.name} recorded success`, {
      successCount: circuit.successCount,
      state: circuit.state,
    });
  }

  private onFailure(circuit: CircuitBreakerContext, error: Error): void {
    circuit.failureCount++;
    circuit.lastFailureTime = new Date();

    this.logger.warn(`Circuit breaker ${circuit.name} recorded failure`, {
      error: error.message,
      failureCount: circuit.failureCount,
      threshold: circuit.config.failureThreshold,
    });

    if (circuit.state === CircuitBreakerState.HALF_OPEN) {
      circuit.state = CircuitBreakerState.OPEN;
      this.logger.warn(
        `Circuit breaker ${circuit.name} transitioned to OPEN from HALF_OPEN`,
      );
    } else if (
      circuit.state === CircuitBreakerState.CLOSED &&
      circuit.failureCount >= circuit.config.failureThreshold
    ) {
      circuit.state = CircuitBreakerState.OPEN;
      this.logger.warn(
        `Circuit breaker ${circuit.name} transitioned to OPEN due to failure threshold`,
      );
    }
  }

  private shouldExecuteFallback(
    circuit: CircuitBreakerContext,
    error: Error,
  ): boolean {
    // Check if the error type is expected to trigger fallback
    if (circuit.config.expectedExceptionTypes?.length) {
      return circuit.config.expectedExceptionTypes.some(
        (expectedType) => error instanceof expectedType,
      );
    }

    // Default: execute fallback for any error
    return true;
  }
}

interface CircuitBreakerContext {
  name: string;
  state: CircuitBreakerState;
  failureCount: number;
  successCount: number;
  lastFailureTime: Date | null;
  lastSuccessTime: Date | null;
  config: CircuitBreakerConfig;
  totalRequests: number;
}
