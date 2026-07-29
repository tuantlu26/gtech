import { Test, TestingModule } from '@nestjs/testing';
import { HikvisionConnector } from './hikvision.connector';
import { DeviceBrand } from '../../shared/enums/device-brand.enum';
import { DeviceConnectionConfig } from '../base/device-connector.interface';

describe('HikvisionConnector', () => {
  let connector: HikvisionConnector;

  const mockConfig: DeviceConnectionConfig = {
    deviceId: 'test-device-001',
    deviceAddress: '192.168.1.100',
    devicePort: 80,
    username: 'admin',
    password: 'password123',
    protocol: 'http',
    timeout: 5000,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HikvisionConnector],
    }).compile();

    connector = module.get<HikvisionConnector>(HikvisionConnector);
  });

  it('should be defined', () => {
    expect(connector).toBeDefined();
  });

  it('should have correct brand', () => {
    expect(connector.brand).toBe(DeviceBrand.HIKVISION);
  });

  describe('testConnection', () => {
    it('should return true for valid connection', async () => {
      const result = await connector.testConnection(mockConfig);
      expect(result).toBe(true);
    });
  });

  describe('getDeviceInfo', () => {
    it('should return device information', async () => {
      const deviceInfo = await connector.getDeviceInfo(mockConfig);

      expect(deviceInfo).toEqual({
        brand: DeviceBrand.HIKVISION,
        model: 'DS-2CD2385FWD-I',
        firmware: 'V5.6.3',
        serialNumber: 'DS-2CD2385FWD-I20190101AACH123456789',
        capabilities: {
          supportsAreaCreation: false,
          supportsAreaModification: false,
          supportsAreaDeletion: false,
          supportsHierarchy: true,
          maxAreaDepth: 10,
          maxAreasPerDevice: 1000,
        },
      });
    });
  });

  describe('syncAreas', () => {
    it('should sync areas successfully', async () => {
      const syncResult = await connector.syncAreas(mockConfig);

      expect(syncResult).toEqual({
        success: true,
        totalAreas: 1,
        syncedAreas: 1,
        createdAreas: 0,
        updatedAreas: 0,
        deletedAreas: 0,
        errorAreas: 0,
        errors: [],
        syncedAt: expect.any(Date),
      });
    });
  });
});
