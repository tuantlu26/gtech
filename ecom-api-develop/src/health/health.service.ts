import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthService {
  getHealthStatus(): {
    status: string;
    timestamp: string;
    uptime: number;
    service: string;
  } {
    return {
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      service: '1platform',
    };
  }
}
