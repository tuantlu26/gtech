import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let healthController: HealthController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [HealthService],
    }).compile();

    healthController = app.get<HealthController>(HealthController);
  });

  describe('health', () => {
    it('should return health status', () => {
      const actualHealthStatus = healthController.getHealthStatus();

      expect(actualHealthStatus).toHaveProperty('status', 'OK');
      expect(actualHealthStatus).toHaveProperty('timestamp');
      expect(actualHealthStatus).toHaveProperty('uptime');
      expect(actualHealthStatus).toHaveProperty('service', '1platform');
      expect(typeof actualHealthStatus.uptime).toBe('number');
      expect(actualHealthStatus.uptime).toBeGreaterThanOrEqual(0);
    });
  });
});
