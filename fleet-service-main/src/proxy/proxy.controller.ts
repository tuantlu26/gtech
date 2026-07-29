import {
  Controller,
  All,
  Req,
  Res,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ProxyService } from './proxy.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('proxy')
@Controller('proxy')
export class ProxyController {
  private readonly logger = new Logger(ProxyController.name);

  constructor(private readonly proxyService: ProxyService) {}

  @All('port3001/*path')
  @ApiOperation({ summary: 'Forward request to port 3001' })
  @ApiResponse({ status: 200, description: 'Request forwarded successfully' })
  @ApiResponse({ status: 500, description: 'Proxy error' })
  async proxyPort3001(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    await this.handleProxyRequest(req, res, 'port3001');
  }

  @All('port2001/*path')
  @ApiOperation({ summary: 'Forward request to port 2001' })
  @ApiResponse({ status: 200, description: 'Request forwarded successfully' })
  @ApiResponse({ status: 500, description: 'Proxy error' })
  async proxyPort2001(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    await this.handleProxyRequest(req, res, 'port2001');
  }

  @All('port5000/*path')
  @ApiOperation({ summary: 'Forward request to port 5000' })
  @ApiResponse({ status: 200, description: 'Request forwarded successfully' })
  @ApiResponse({ status: 500, description: 'Proxy error' })
  async proxyPort5000(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    await this.handleProxyRequest(req, res, 'port5000');
  }

  @All('*path')
  @ApiOperation({ summary: 'Forward request to default port (3001)' })
  @ApiResponse({ status: 200, description: 'Request forwarded successfully' })
  @ApiResponse({ status: 500, description: 'Proxy error' })
  async proxyRequest(@Req() req: Request, @Res() res: Response): Promise<void> {
    await this.handleProxyRequest(req, res, 'port3001');
  }

  private async handleProxyRequest(
    req: Request,
    res: Response,
    targetPort: 'port3001' | 'port2001' | 'port5000',
  ): Promise<void> {
    const startTime = Date.now();

    // Always set CORS headers first (for both preflight and actual requests)
    this.setCorsHeaders(res);

    // Handle OPTIONS preflight requests
    if (req.method === 'OPTIONS') {
      this.logger.log(`🔀 Handling OPTIONS preflight for ${targetPort}`);
      this.logger.debug(`   Original URL: ${req.url}`);
      res.status(200).end();
      return;
    }

    const method = req.method;
    const originalUrl = req.url;

    try {
      const path = this.extractPath(originalUrl, targetPort);
      const body = req.body;
      const headers = this.sanitizeRequestHeaders(req.headers);
      const queryParams = req.query as Record<string, string>;

      this.logger.log(`📨 Incoming ${method} request to ${targetPort}`);
      this.logger.debug(`   Original URL: ${originalUrl}`);
      this.logger.debug(`   Extracted path: ${path}`);
      this.logger.debug(`   Query params: ${JSON.stringify(queryParams)}`);
      this.logger.debug(`   Headers: ${JSON.stringify(headers)}`);
      if (body && Object.keys(body).length > 0) {
        this.logger.debug(`   Body: ${JSON.stringify(body)}`);
      }

      const result = await this.proxyService.forwardRequest(
        method,
        path,
        body,
        headers,
        queryParams,
        targetPort,
      );

      // Set response headers from target server
      Object.keys(result.headers).forEach((key) => {
        res.set(key, result.headers[key]);
      });

      // Ensure CORS headers are still set (in case target server headers override them)
      this.setCorsHeaders(res);

      const duration = Date.now() - startTime;
      this.logger.log(
        `✅ ${method} ${originalUrl} -> ${result.status} (${duration}ms)`,
      );
      this.logger.debug(
        `   Response headers: ${JSON.stringify(result.headers)}`,
      );

      res.status(result.status).json(result.data);
    } catch (error) {
      const duration = Date.now() - startTime;

      if (error instanceof HttpException) {
        const status = error.getStatus();
        const response = error.getResponse();

        this.logger.error(
          `❌ ${method} ${originalUrl} -> ${status} (${duration}ms)`,
        );
        this.logger.error(`   Error response: ${JSON.stringify(response)}`);

        // Ensure CORS headers are set even for error responses
        this.setCorsHeaders(res);
        res.status(status).json(response);
      } else {
        this.logger.error(`💥 ${method} ${originalUrl} -> 500 (${duration}ms)`);
        this.logger.error(`   Unexpected error: ${error.message}`);
        this.logger.error(`   Stack: ${error.stack}`);

        // Ensure CORS headers are set even for error responses
        this.setCorsHeaders(res);
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          message: 'Internal proxy error',
          error: error.message,
        });
      }
    }
  }

  @All('health')
  @ApiOperation({ summary: 'Health check for proxy service' })
  @ApiResponse({ status: 200, description: 'Proxy service is healthy' })
  async healthCheck(@Res() res: Response): Promise<void> {
    this.setCorsHeaders(res);
    res.json({
      message: 'Proxy service is healthy',
      targetUrls: this.proxyService.getTargetUrls(),
      timestamp: new Date().toISOString(),
    });
  }

  private extractPath(
    url: string,
    targetPort: 'port3001' | 'port2001' | 'port5000',
  ): string {
    // Remove the global prefix, proxy prefix, and port-specific prefix
    let path = url;
    const originalPath = path;

    this.logger.debug(`🔍 Path extraction for ${targetPort}:`);
    this.logger.debug(`   Original: ${originalPath}`);

    // Remove global prefix if present
    if (path.startsWith('/api/v1')) {
      path = path.replace('/api/v1', '');
      this.logger.debug(`   After removing /api/v1: ${path}`);
    }

    // Remove proxy prefix
    if (path.startsWith('/proxy')) {
      path = path.replace('/proxy', '');
      this.logger.debug(`   After removing /proxy: ${path}`);
    }

    // Remove port-specific prefix
    switch (targetPort) {
      case 'port3001':
        if (path.startsWith('/port3001')) {
          path = path.replace('/port3001', '');
          this.logger.debug(`   After removing /port3001: ${path}`);
        }
        break;
      case 'port2001':
        if (path.startsWith('/port2001')) {
          path = path.replace('/port2001', '');
          this.logger.debug(`   After removing /port2001: ${path}`);
        }
        break;
      case 'port5000':
        if (path.startsWith('/port5000')) {
          path = path.replace('/port5000', '');
          this.logger.debug(`   After removing /port5000: ${path}`);
        }
        break;
    }

    // Ensure path starts with /
    if (!path.startsWith('/')) {
      path = '/' + path;
      this.logger.debug(`   After ensuring leading slash: ${path}`);
    }

    const finalPath = path || '/';
    this.logger.debug(`   Final path: ${finalPath}`);

    return finalPath;
  }

  private setCorsHeaders(res: Response): void {
    res.set('Access-Control-Allow-Origin', '*');
    res.set(
      'Access-Control-Allow-Methods',
      'GET, POST, PUT, DELETE, OPTIONS, PATCH, HEAD',
    );
    res.set(
      'Access-Control-Allow-Headers',
      'Origin, X-Requested-With, Content-Type, Accept, Authorization, Cache-Control, Pragma, x-api-key',
    );
    res.set('Access-Control-Allow-Credentials', 'true');
    res.set('Access-Control-Max-Age', '86400'); // 24 hours
  }

  private sanitizeRequestHeaders(headers: any): Record<string, string> {
    const sanitized: Record<string, string> = {};

    // Headers to exclude from forwarding
    const excludedHeaders = [
      'host',
      'connection',
      'upgrade',
      'sec-websocket-key',
      'sec-websocket-version',
      'sec-websocket-extensions',
      'sec-websocket-protocol',
    ];

    Object.keys(headers).forEach((key) => {
      const lowerKey = key.toLowerCase();
      if (
        !excludedHeaders.includes(lowerKey) &&
        typeof headers[key] === 'string'
      ) {
        sanitized[key] = headers[key];
      }
    });

    return sanitized;
  }
}
