import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import {
  CircuitBreakerService,
  CircuitBreakerConfig,
} from './circuit-breaker.service';
import { RetryService, RetryConfig } from './retry.service';
import { HttpClientService } from './http-client.service';
import { AxiosInstance } from 'axios';

// Transport service types
export interface TransportSearchParams {
  fromPlaceId: number;
  toPlaceId: number;
  departureDate: string;
  numTickets: number;
  departureTimeFrom?: string;
  departureTimeTo?: string;
  busTypes?: string[];
}

export interface TransportPlace {
  id: number;
  parentId: number;
  type: string;
  name: string;
  tags: string;
  level: number;
  code: string;
}

export interface TransportFleet {
  id: string;
  name: string;
  description: string;
  phone_number: string;
  policy: string;
  images: Array<{
    id: string;
    sizes: {
      thumbnail: string;
      small: string;
      medium: string;
      large: string;
      original: string;
    };
    uploadedAt: string;
    originalName: string;
  }>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TransportBus {
  id: string;
  license_plate: string;
  brand: string;
  model: string;
  bus_type: string;
  seats: number;
  description: string;
  images: Array<{
    id: string;
    sizes: {
      thumbnail: string;
      small: string;
      medium: string;
      large: string;
      original: string;
    };
    uploadedAt: string;
    originalName: string;
  }>;
  is_active: boolean;
  fleet_id: string;
  created_at: string;
  updated_at: string;
  fleet: TransportFleet;
}

export interface TransportDropoff {
  id: string;
  bus_schedule_id: string;
  arrival_place_id: number;
  location_name: string;
  duration_minutes: number;
  ticket_price: number;
  dropoff_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  arrival_place: TransportPlace;
}

export interface TransportSchedule {
  id: string;
  bus_id: string;
  departure_place_id: number;
  departure_time: string;
  arrival_time: string;
  days_of_week: number[];
  price: number | null;
  available_seats: number;
  status: string;
  notes: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  bus: TransportBus;
  departure_place: TransportPlace;
  dropoffs: TransportDropoff[];
  remainingTickets: number;
}

export interface TransportScheduleAvailability {
  available: boolean;
  remainingTickets: number;
}

export interface TransportHealthStatus {
  healthy: boolean;
  responseTime?: number;
  error?: string;
}

export interface MicroserviceConfig {
  name: string;
  baseUrl: string;
  apiKey?: string;
  timeout: number;
  circuitBreaker: CircuitBreakerConfig;
  retry: RetryConfig;
  healthCheckEndpoint?: string;
  fallbackEnabled: boolean;
}

export interface ServiceHealth {
  serviceName: string;
  healthy: boolean;
  lastChecked: Date;
  responseTime?: number;
  error?: string;
}

export interface MicroserviceMetrics {
  serviceName: string;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  uptime: number;
  circuitBreakerMetrics: any;
  retryMetrics: any;
}

export interface RequestOptions<TResponse, TDto = any> {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  data?: any;
  params?: any;
  responseClass?: new () => TDto;
  fallbackData?: TResponse;
}

interface ServiceContext {
  config: MicroserviceConfig;
  httpClient: AxiosInstance;
  metrics: ServiceMetrics;
}

interface ServiceMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  totalResponseTime: number;
  startTime: number;
}

@Injectable()
export class MicroserviceClientService implements OnModuleInit {
  private readonly logger = new Logger(MicroserviceClientService.name);
  private services = new Map<string, ServiceContext>();
  private healthStatuses = new Map<string, ServiceHealth>();

  constructor(
    private readonly circuitBreakerService: CircuitBreakerService,
    private readonly retryService: RetryService,
    private readonly httpClientService: HttpClientService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    this.logger.log('Initializing Microservice Client Service...');

    // Initialize default services from configuration
    await this.initializeDefaultServices();

    // Start health monitoring
    this.startHealthMonitoring();

    this.logger.log('Microservice Client Service initialized successfully');
  }

  registerService(config: MicroserviceConfig): void {
    this.logger.debug(`Registering microservice: ${config.name}`, {
      baseUrl: config.baseUrl,
      hasApiKey: !!config.apiKey,
      timeout: config.timeout,
    });

    const httpClient = this.httpClientService.createClient({
      baseURL: `${config.baseUrl}/api/v1`,
      timeout: config.timeout,
      headers: {
        ...(config.apiKey && { 'X-API-Key': config.apiKey }),
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });

    this.services.set(config.name, {
      config,
      httpClient,
      metrics: {
        totalRequests: 0,
        successfulRequests: 0,
        failedRequests: 0,
        totalResponseTime: 0,
        startTime: Date.now(),
      },
    });

    // Create circuit breaker for this service
    this.circuitBreakerService.createCircuit(
      config.name,
      config.circuitBreaker,
    );

    this.logger.log(`Microservice registered successfully: ${config.name}`);
  }

  async request<TResponse, TDto = any>(
    serviceName: string,
    endpoint: string,
    options: RequestOptions<TResponse, TDto> = {},
  ): Promise<TResponse> {
    const service = this.getService(serviceName);
    const {
      method = 'GET',
      data,
      params,
      responseClass,
      fallbackData,
    } = options;
    const startTime = Date.now();
    const requestId = this.generateRequestId();

    this.logger.debug(
      `[${requestId}] Making ${method} request to ${serviceName}${endpoint}`,
      {
        serviceName,
        endpoint,
        method,
        hasData: !!data,
        hasParams: !!params,
      },
    );

    // Update metrics
    service.metrics.totalRequests++;

    try {
      const response = await this.executeWithResilience(
        serviceName,
        async () => {
          const axiosConfig: any = {
            method: method.toLowerCase(),
            url: endpoint,
            ...(data && { data }),
            ...(params && { params }),
          };

          const response = await service.httpClient.request(axiosConfig);
          return response.data;
        },
        fallbackData,
        requestId,
      );

      // Update success metrics
      const responseTime = Date.now() - startTime;
      service.metrics.successfulRequests++;
      service.metrics.totalResponseTime += responseTime;

      this.logger.debug(`[${requestId}] Request completed successfully`, {
        serviceName,
        endpoint,
        responseTime: `${responseTime}ms`,
      });

      // Validate and transform response if DTO class provided
      if (responseClass && response) {
        return await this.validateAndTransform(
          response,
          responseClass,
          requestId,
        );
      }

      return response;
    } catch (error) {
      // Update failure metrics
      service.metrics.failedRequests++;
      const responseTime = Date.now() - startTime;

      this.logger.error(
        `[${requestId}] Request failed for service ${serviceName}`,
        {
          endpoint,
          method,
          error: error.message,
          responseTime: `${responseTime}ms`,
        },
      );

      throw error;
    }
  }

  async healthCheck(serviceName: string): Promise<ServiceHealth> {
    const service = this.getService(serviceName);
    const startTime = Date.now();
    const healthEndpoint = service.config.healthCheckEndpoint || '/health';
    const requestId = this.generateRequestId();

    this.logger.debug(
      `[${requestId}] Performing health check for ${serviceName}`,
    );

    try {
      await this.httpClientService.get(service.httpClient, healthEndpoint, {});

      const responseTime = Date.now() - startTime;
      const health: ServiceHealth = {
        serviceName,
        healthy: true,
        lastChecked: new Date(),
        responseTime,
      };

      this.healthStatuses.set(serviceName, health);
      this.logger.debug(
        `[${requestId}] Health check passed for ${serviceName}`,
        {
          responseTime: `${responseTime}ms`,
        },
      );

      return health;
    } catch (error) {
      const health: ServiceHealth = {
        serviceName,
        healthy: false,
        lastChecked: new Date(),
        error: error.message,
      };

      this.healthStatuses.set(serviceName, health);
      this.logger.warn(
        `[${requestId}] Health check failed for ${serviceName}`,
        {
          error: error.message,
        },
      );

      return health;
    }
  }

  getServiceMetrics(serviceName: string): MicroserviceMetrics | null {
    const service = this.services.get(serviceName);
    if (!service) {
      this.logger.warn(
        `Service '${serviceName}' not found when getting metrics`,
      );
      return null;
    }

    const uptime = Date.now() - service.metrics.startTime;
    const averageResponseTime =
      service.metrics.successfulRequests > 0
        ? service.metrics.totalResponseTime / service.metrics.successfulRequests
        : 0;

    return {
      serviceName,
      totalRequests: service.metrics.totalRequests,
      successfulRequests: service.metrics.successfulRequests,
      failedRequests: service.metrics.failedRequests,
      averageResponseTime: Math.round(averageResponseTime),
      uptime,
      circuitBreakerMetrics: this.circuitBreakerService.getMetrics(serviceName),
      retryMetrics: this.retryService.getMetrics(serviceName),
    };
  }

  getAllServicesMetrics(): Record<string, MicroserviceMetrics> {
    const metrics: Record<string, MicroserviceMetrics> = {};

    for (const [serviceName] of this.services) {
      const serviceMetrics = this.getServiceMetrics(serviceName);
      if (serviceMetrics) {
        metrics[serviceName] = serviceMetrics;
      }
    }

    return metrics;
  }

  getAllHealthStatuses(): Record<string, ServiceHealth> {
    const statuses: Record<string, ServiceHealth> = {};

    for (const [serviceName, health] of this.healthStatuses) {
      statuses[serviceName] = health;
    }

    return statuses;
  }

  getRegisteredServices(): string[] {
    return Array.from(this.services.keys());
  }

  isServiceRegistered(serviceName: string): boolean {
    return this.services.has(serviceName);
  }

  // Bus schedule methods (fleet service handles both transport and fleet operations)
  async searchBusSchedules(
    params: TransportSearchParams,
  ): Promise<TransportSchedule[]> {
    const serviceName = 'fleet-service';
    const requestId = this.generateRequestId();

    this.logger.debug(
      `[${requestId}] Searching bus schedules from fleet service`,
      {
        params,
        serviceName,
      },
    );

    try {
      const queryParams = this.buildSearchQueryParams(params);

      this.logger.debug(
        `[${requestId}] Transformed query parameters:`,
        queryParams,
      );

      const response = await this.request<any[]>(
        serviceName,
        '/bus-schedules/search',
        {
          method: 'GET',
          params: queryParams,
          fallbackData: [],
        },
      );

      if (!Array.isArray(response)) {
        this.logger.warn(
          `[${requestId}] Invalid response format from fleet service`,
          {
            hasResponse: !!response,
            isArray: Array.isArray(response),
            responseType: typeof response,
          },
        );
        return [];
      }

      const schedules = response.map(
        (schedule) => schedule as TransportSchedule,
      );

      this.logger.log(
        `[${requestId}] Successfully retrieved ${schedules.length} schedules from fleet service`,
      );

      return schedules;
    } catch (error) {
      this.logger.error(
        `[${requestId}] Failed to search bus schedules from fleet service`,
        {
          error: error.message,
          params,
          serviceName,
        },
      );

      return [];
    }
  }

  async getTransportScheduleById(
    id: string,
  ): Promise<TransportSchedule | null> {
    const serviceName = 'fleet-service';
    const requestId = this.generateRequestId();

    this.logger.debug(
      `[${requestId}] Fetching schedule by ID from fleet service`,
      {
        scheduleId: id,
        serviceName,
      },
    );

    try {
      const response = await this.request<any>(
        serviceName,
        `/bus-schedules/${id}`,
        {
          method: 'GET',
          fallbackData: null,
        },
      );

      if (!response) {
        this.logger.debug(`[${requestId}] No schedule found with ID: ${id}`);
        return null;
      }

      const schedule = response as TransportSchedule;

      this.logger.log(
        `[${requestId}] Successfully retrieved schedule from fleet service`,
        {
          scheduleId: id,
        },
      );

      return schedule;
    } catch (error) {
      this.logger.error(
        `[${requestId}] Failed to fetch schedule from fleet service`,
        {
          scheduleId: id,
          error: error.message,
          serviceName,
        },
      );

      return null;
    }
  }

  async checkTransportAvailability(
    scheduleId: string,
    date: string,
    tickets: number,
  ): Promise<TransportScheduleAvailability> {
    const serviceName = 'fleet-service';
    const requestId = this.generateRequestId();

    this.logger.debug(
      `[${requestId}] Checking availability from fleet service`,
      {
        scheduleId,
        date,
        tickets,
        serviceName,
      },
    );

    try {
      const response = await this.request<{
        remaining_tickets: number;
        total_capacity: number;
      }>(serviceName, `/bus-schedules/${scheduleId}/availability`, {
        method: 'GET',
        params: { departure_date: date },
        fallbackData: { remaining_tickets: 0, total_capacity: 0 },
      });

      // Transform fleet service response to transport format
      const transformedResponse: TransportScheduleAvailability = {
        available: response.remaining_tickets >= tickets,
        remainingTickets: response.remaining_tickets,
      };

      this.logger.log(
        `[${requestId}] Successfully checked availability from fleet service`,
        {
          scheduleId,
          date,
          tickets,
          available: transformedResponse.available,
          remainingTickets: transformedResponse.remainingTickets,
        },
      );

      return transformedResponse;
    } catch (error) {
      this.logger.error(
        `[${requestId}] Failed to check availability from fleet service`,
        {
          scheduleId,
          date,
          tickets,
          error: error.message,
          serviceName,
        },
      );

      return { available: false, remainingTickets: 0 };
    }
  }

  async checkTransportHealth(): Promise<TransportHealthStatus> {
    const serviceName = 'fleet-service';
    const requestId = this.generateRequestId();

    try {
      this.logger.debug(
        `[${requestId}] Performing health check for fleet service`,
      );

      const health = await this.healthCheck(serviceName);

      const status: TransportHealthStatus = {
        healthy: health.healthy,
        responseTime: health.responseTime,
        error: health.error,
      };

      this.logger.log(
        `[${requestId}] Fleet service health check completed`,
        status,
      );

      return status;
    } catch (error) {
      this.logger.error(`[${requestId}] Fleet service health check failed`, {
        error: error.message,
        serviceName,
      });

      return {
        healthy: false,
        error: error.message,
      };
    }
  }

  getTransportMetrics() {
    return this.getServiceMetrics('fleet-service');
  }

  private buildSearchQueryParams(
    params: TransportSearchParams,
  ): Record<string, any> {
    return {
      fromPlaceId: params.fromPlaceId,
      toPlaceId: params.toPlaceId,
      departureDate: params.departureDate,
      numTickets: params.numTickets,
      ...(params.departureTimeFrom && {
        departureTimeFrom: params.departureTimeFrom,
      }),
      ...(params.departureTimeTo && {
        departureTimeTo: params.departureTimeTo,
      }),
      ...(params.busTypes &&
        params.busTypes.length > 0 && {
          busTypes: params.busTypes.join(','),
        }),
    };
  }

  private async executeWithResilience<T>(
    serviceName: string,
    operation: () => Promise<T>,
    fallbackData?: T,
    requestId?: string,
  ): Promise<T> {
    const service = this.getService(serviceName);

    // Create fallback function if fallback data is provided
    const fallback = fallbackData
      ? async () => {
          this.logger.warn(
            `[${requestId}] Using fallback data for service ${serviceName}`,
          );
          return fallbackData;
        }
      : undefined;

    // Execute with circuit breaker
    return await this.circuitBreakerService.execute(
      serviceName,
      async () => {
        // Execute with retry
        return await this.retryService.executeWithRetry(
          operation,
          service.config.retry,
          serviceName,
        );
      },
      fallback,
    );
  }

  private async validateAndTransform<T, TDto>(
    data: T,
    dtoClass: new () => TDto,
    requestId?: string,
  ): Promise<T> {
    try {
      const dto = plainToClass(dtoClass, data);
      const errors = await validate(dto as any);

      if (errors.length > 0) {
        this.logger.warn(`[${requestId}] Response validation errors:`, {
          errors: errors.map((error) => ({
            property: error.property,
            constraints: error.constraints,
          })),
        });
        // Return original data if validation fails (graceful degradation)
        return data;
      }

      return dto as unknown as T;
    } catch (error) {
      this.logger.warn(
        `[${requestId}] Failed to validate/transform response:`,
        error.message,
      );
      // Return original data if transformation fails
      return data;
    }
  }

  private async initializeDefaultServices(): Promise<void> {
    this.logger.debug('Initializing default services...');

    // Initialize fleet service (handles both fleet management and transport/bus schedules)
    const fleetServiceConfig: MicroserviceConfig = {
      name: 'fleet-service',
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
        failureThreshold: 5,
        timeout: 60000, // 1 minute
        monitoringPeriod: 10000,
      },
      retry: {
        maxRetries: 3,
        initialDelay: 1000,
        maxDelay: 10000,
        backoffMultiplier: 2,
        jitter: true,
        retryOn: (error) => {
          // Retry on network errors and 5xx status codes
          return (
            error.message.includes('ECONNREFUSED') ||
            error.message.includes('timeout') ||
            error.message.includes('5')
          );
        },
      },
      healthCheckEndpoint: '/health',
      fallbackEnabled: true,
    };

    this.registerService(fleetServiceConfig);
    this.logger.debug('Default services initialized');
  }

  private startHealthMonitoring(): void {
    const healthCheckInterval = 30000; // 30 seconds

    setInterval(async () => {
      for (const [serviceName] of this.services) {
        try {
          await this.healthCheck(serviceName);
        } catch (error) {
          this.logger.warn(
            `Health check failed for ${serviceName}:`,
            error.message,
          );
        }
      }
    }, healthCheckInterval);

    this.logger.log(
      `Health monitoring started (interval: ${healthCheckInterval}ms)`,
    );
  }

  private getService(serviceName: string): ServiceContext {
    const service = this.services.get(serviceName);
    if (!service) {
      throw new Error(
        `Service '${serviceName}' not registered. Available services: ${this.getRegisteredServices().join(', ')}`,
      );
    }
    return service;
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }
}
