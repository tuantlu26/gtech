import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';

export interface HttpClientOptions {
  baseURL?: string;
  timeout?: number;
  headers?: Record<string, string>;
}

@Injectable()
export class HttpClientService {
  private readonly logger = new Logger(HttpClientService.name);
  private readonly defaultTimeout = 10000; // 10 seconds

  constructor(private readonly configService: ConfigService) {}

  /**
   * Create an HTTP client instance with the provided options
   */
  createClient(options: HttpClientOptions = {}): AxiosInstance {
    const client = axios.create({
      baseURL: options.baseURL,
      timeout: options.timeout || this.defaultTimeout,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'SieuBooking-API/1.0',
        ...options.headers,
      },
    });

    // Add request interceptors for logging
    client.interceptors.request.use(
      (config) => {
        this.logger.debug(
          `Making ${config.method?.toUpperCase()} request to ${config.url}`,
        );
        return config;
      },
      (error) => {
        this.logger.error('Request interceptor error:', error);
        return Promise.reject(error);
      },
    );

    // Add response interceptors for error handling
    client.interceptors.response.use(
      (response) => {
        this.logger.debug(
          `Response received: ${response.status} ${response.statusText}`,
        );
        return response;
      },
      (error: AxiosError) => {
        this.handleHttpError(error);
        return Promise.reject(error);
      },
    );

    return client;
  }

  /**
   * Make a GET request
   */
  async get<T = any>(
    client: AxiosInstance,
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await client.get<T>(url, config);
    return response.data;
  }

  /**
   * Make a POST request
   */
  async post<T = any>(
    client: AxiosInstance,
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await client.post<T>(url, data, config);
    return response.data;
  }

  /**
   * Make a PUT request
   */
  async put<T = any>(
    client: AxiosInstance,
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await client.put<T>(url, data, config);
    return response.data;
  }

  /**
   * Make a DELETE request
   */
  async delete<T = any>(
    client: AxiosInstance,
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await client.delete<T>(url, config);
    return response.data;
  }

  /**
   * Make a PATCH request
   */
  async patch<T = any>(
    client: AxiosInstance,
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await client.patch<T>(url, data, config);
    return response.data;
  }

  /**
   * Handle HTTP errors and transform them to NestJS HTTP exceptions
   */
  private handleHttpError(error: AxiosError): void {
    if (error.response) {
      const { status, statusText, data } = error.response;
      this.logger.error(`HTTP Error ${status}: ${statusText}`, data);

      // Map HTTP status codes to appropriate NestJS exceptions
      switch (status) {
        case 400:
          throw new HttpException(
            data || 'Bad Request',
            HttpStatus.BAD_REQUEST,
          );
        case 401:
          throw new HttpException(
            data || 'Unauthorized',
            HttpStatus.UNAUTHORIZED,
          );
        case 403:
          throw new HttpException(data || 'Forbidden', HttpStatus.FORBIDDEN);
        case 404:
          throw new HttpException(data || 'Not Found', HttpStatus.NOT_FOUND);
        case 408:
          throw new HttpException(
            data || 'Request Timeout',
            HttpStatus.REQUEST_TIMEOUT,
          );
        case 429:
          throw new HttpException(
            data || 'Too Many Requests',
            HttpStatus.TOO_MANY_REQUESTS,
          );
        case 500:
          throw new HttpException(
            data || 'Internal Server Error',
            HttpStatus.INTERNAL_SERVER_ERROR,
          );
        case 502:
          throw new HttpException(
            data || 'Bad Gateway',
            HttpStatus.BAD_GATEWAY,
          );
        case 503:
          throw new HttpException(
            data || 'Service Unavailable',
            HttpStatus.SERVICE_UNAVAILABLE,
          );
        case 504:
          throw new HttpException(
            data || 'Gateway Timeout',
            HttpStatus.GATEWAY_TIMEOUT,
          );
        default:
          throw new HttpException(data || 'External API Error', status);
      }
    } else if (error.request) {
      this.logger.error('Network Error:', error.message);
      throw new HttpException(
        'Network error: Unable to reach external service',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    } else {
      this.logger.error('Request Setup Error:', error.message);
      throw new HttpException(
        'Request configuration error',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
