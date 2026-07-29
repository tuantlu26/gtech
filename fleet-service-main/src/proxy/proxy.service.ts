import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosRequestConfig, AxiosResponse } from 'axios';

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name);
  private readonly targetBaseUrl: string;
  private readonly targetPort3001: string;
  private readonly targetPort2001: string;
  private readonly targetPort5000: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    const baseIp =
      this.configService.get<string>('PROXY_TARGET_IP') || '192.168.110.238';
    this.targetBaseUrl = `http://${baseIp}:3001`;
    this.targetPort3001 = `http://${baseIp}:3001`;
    this.targetPort2001 = `http://${baseIp}:2001`;
    this.targetPort5000 = `http://${baseIp}:5000`;

    this.logger.log(`🎯 Proxy service initialized with target IP: ${baseIp}`);
    this.logger.log(`   Port 3001: ${this.targetPort3001}`);
    this.logger.log(`   Port 2001: ${this.targetPort2001}`);
    this.logger.log(`   Port 5000: ${this.targetPort5000}`);
  }

  async forwardRequest(
    method: string,
    path: string,
    body?: any,
    headers?: Record<string, string>,
    queryParams?: Record<string, string>,
    targetPort?: 'port3001' | 'port2001' | 'port5000',
  ): Promise<{ data: any; status: number; headers: Record<string, string> }> {
    const startTime = Date.now();
    let finalUrl = '';

    try {
      const targetBaseUrl = this.getTargetUrl(targetPort);
      const targetUrl = `${targetBaseUrl}${path}`;

      // Build query string if params exist
      const queryString = queryParams
        ? new URLSearchParams(queryParams).toString()
        : '';
      finalUrl = queryString ? `${targetUrl}?${queryString}` : targetUrl;

      this.logger.log(
        `🚀 Forwarding ${method} request to ${targetPort || 'default'}`,
      );
      this.logger.debug(`   Target URL: ${finalUrl}`);
      this.logger.debug(`   Path: ${path}`);
      this.logger.debug(
        `   Content-Type: ${headers?.['content-type'] || headers?.['Content-Type'] || 'none'}`,
      );
      this.logger.debug(
        `   Body length: ${body ? JSON.stringify(body).length : 0} chars`,
      );
      if (queryParams && Object.keys(queryParams).length > 0) {
        this.logger.debug(`   Query: ${queryString}`);
      }

      const config: AxiosRequestConfig = {
        method: method.toLowerCase() as any,
        url: finalUrl,
        headers: {
          ...headers,
          // Remove host header to avoid conflicts
          host: undefined,
          // Remove origin header to avoid CORS issues
          origin: undefined,
        },
        timeout: 30000, // 30 seconds timeout
      };

      // Add body for POST, PUT, PATCH requests
      if (body && ['post', 'put', 'patch'].includes(method.toLowerCase())) {
        config.data = body;
      }

      const response: AxiosResponse = await firstValueFrom(
        this.httpService.request(config),
      );

      const duration = Date.now() - startTime;
      this.logger.log(
        `✅ Request to ${finalUrl} completed: ${response.status} (${duration}ms)`,
      );
      this.logger.debug(
        `   Response headers: ${JSON.stringify(response.headers)}`,
      );

      // Log response data (truncated for large responses)
      const responseDataString = JSON.stringify(response.data);
      if (responseDataString.length > 500) {
        this.logger.debug(
          `   Response data: ${responseDataString.substring(0, 500)}...`,
        );
      } else {
        this.logger.debug(`   Response data: ${responseDataString}`);
      }

      return {
        data: response.data,
        status: response.status,
        headers: this.sanitizeHeaders(response.headers),
      };
    } catch (error) {
      const duration = Date.now() - startTime;

      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        this.logger.error(
          `❌ Target server error: ${error.response.status} (${duration}ms)`,
        );
        this.logger.error(`   URL: ${finalUrl}`);
        this.logger.error(
          `   Response: ${JSON.stringify(error.response.data)}`,
        );

        throw new HttpException(
          {
            message: 'Proxy request failed',
            error: error.response.data,
            status: error.response.status,
          },
          error.response.status,
        );
      } else if (error.request) {
        // The request was made but no response was received
        this.logger.error(`🔌 No response from target server (${duration}ms)`);
        this.logger.error(`   URL: ${finalUrl}`);
        this.logger.error(`   Request config: ${JSON.stringify(error.config)}`);

        throw new HttpException(
          {
            message: 'No response from target server',
            error: 'Target server is unreachable',
          },
          HttpStatus.SERVICE_UNAVAILABLE,
        );
      } else {
        // Something happened in setting up the request that triggered an Error
        this.logger.error(`💥 Internal proxy error (${duration}ms)`);
        this.logger.error(`   URL: ${finalUrl}`);
        this.logger.error(`   Error: ${error.message}`);
        this.logger.error(`   Stack: ${error.stack}`);

        throw new HttpException(
          {
            message: 'Internal proxy error',
            error: error.message,
          },
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    }
  }

  private sanitizeHeaders(headers: any): Record<string, string> {
    const sanitized: Record<string, string> = {};

    // Only include safe headers and avoid CORS-related headers
    const allowedHeaders = [
      'content-type',
      'content-length',
      'cache-control',
      'expires',
      'last-modified',
      'etag',
    ];

    Object.keys(headers).forEach((key) => {
      const lowerKey = key.toLowerCase();
      if (allowedHeaders.includes(lowerKey)) {
        sanitized[key] = headers[key];
      }
    });

    return sanitized;
  }

  getTargetBaseUrl(): string {
    return this.targetBaseUrl;
  }

  getTargetUrl(port?: 'port3001' | 'port2001' | 'port5000'): string {
    switch (port) {
      case 'port3001':
        return this.targetPort3001;
      case 'port2001':
        return this.targetPort2001;
      case 'port5000':
        return this.targetPort5000;
      default:
        return this.targetPort3001; // Default to port 3001
    }
  }

  getTargetUrls(): Record<string, string> {
    return {
      port3001: this.targetPort3001,
      port2001: this.targetPort2001,
      port5000: this.targetPort5000,
    };
  }
}
