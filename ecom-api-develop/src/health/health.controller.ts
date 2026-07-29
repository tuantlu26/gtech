import { Controller, Get, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HealthService } from './health.service';
import { QrExpirationCronService } from '../shared/services/qr-expiration-cron.service';

@ApiTags('Health')
@Controller({
  path: 'health',
  version: '1',
})
export class HealthController {
  constructor(
    private readonly healthService: HealthService,
    private readonly qrExpirationService: QrExpirationCronService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({
    status: 200,
    description: 'Service health status',
    schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          example: 'OK',
        },
        timestamp: {
          type: 'string',
          format: 'date-time',
          example: '2023-12-07T10:30:00.000Z',
        },
        uptime: {
          type: 'number',
          example: 3600.123,
          description: 'Service uptime in seconds',
        },
        service: {
          type: 'string',
          example: '1platform',
        },
      },
    },
  })
  getHealthStatus(): {
    status: string;
    timestamp: string;
    uptime: number;
    service: string;
  } {
    return this.healthService.getHealthStatus();
  }

  @Post('trigger-qr-expiration')
  @ApiOperation({
    summary: 'Manually trigger QR code expiration check',
    description: 'Testing endpoint to manually process expired QR codes',
  })
  @ApiResponse({
    status: 200,
    description: 'QR expiration processing results',
    schema: {
      type: 'object',
      properties: {
        busOrders: {
          type: 'number',
          example: 3,
          description: 'Number of bus orders processed',
        },
        foodOrders: {
          type: 'number',
          example: 1,
          description: 'Number of food orders processed',
        },
        timestamp: {
          type: 'string',
          format: 'date-time',
          example: '2023-12-07T10:30:00.000Z',
        },
      },
    },
  })
  async triggerQrExpiration(): Promise<{
    busOrders: number;
    foodOrders: number;
    timestamp: string;
  }> {
    const result = await this.qrExpirationService.triggerManualExpiration();
    return {
      ...result,
      timestamp: new Date().toISOString(),
    };
  }
}
