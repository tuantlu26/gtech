import { Test, TestingModule } from '@nestjs/testing';
import { EncodingDeviceController } from './encoding-device.controller';
import { EncodingDeviceService } from './encoding-device.service';
import { CreateEncodingDeviceDto } from './dto/create-encoding-device.dto';

import { AssignCamerasDto } from './dto/assign-cameras.dto';
import { EncodingDeviceQueryDto } from './dto/encoding-device-query.dto';
import {
  EncodingDevice,
  AccessProtocol,
} from './entities/encoding-device.entity';
import { Camera } from '../camera-streaming/entities/camera.entity';
import { DeviceBrand } from '../shared/enums/device-brand.enum';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('EncodingDeviceController', () => {
  let controller: EncodingDeviceController;
  let service: EncodingDeviceService;

  const mockEncodingDevice: EncodingDevice = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    device_name: 'Test Encoding Device',
    device_address: '192.168.1.100',
    device_port: 8000,
    user_name: 'admin',
    password: 'password',
    brand: DeviceBrand.HIKVISION,
    access_protocol: AccessProtocol.HIKVISION_PRIVATE,
    encrypted_add: false,
    encryption_key: null,
    mapped_port: false,
    mapped_port_number: null,
    verify_stream_encryption_key: false,
    is_active: true,
    is_connected: false,
    device_area_id: 'area-uuid-1',
    last_connection_test: null,
    created_at: new Date(),
    updated_at: new Date(),
    device_area: undefined,
    cameras: [],
  };

  const mockCamera: Camera = {
    id: 'camera-uuid-1',
    name: 'Test Camera',
    ip: '192.168.1.100',
    port: 554,
    username: 'admin',
    password: 'password',
    path: '/stream',
    brand: DeviceBrand.HIKVISION,
    device_area_id: 'area-uuid-1',
    encoding_device_id: 'encoding-device-uuid-1',
    model: 'DS-2CD2385FWD-I',
    resolution: '1920x1080',
    frame_rate: 30,
    is_active: true,
    is_streaming: false,
    created_at: new Date(),
    updated_at: new Date(),
    encoding_device: undefined,
    device_area: undefined,
    getRtspUrl: jest.fn(),
  };

  const mockService = {
    createEncodingDevice: jest.fn(),
    getEncodingDevices: jest.fn(),
    getEncodingDeviceById: jest.fn(),
    getEncodingDeviceWithCameras: jest.fn(),
    updateEncodingDevice: jest.fn(),
    deleteEncodingDevice: jest.fn(),
    testDeviceConnection: jest.fn(),
    assignAreaToDevice: jest.fn(),
    removeAreaFromDevice: jest.fn(),
    getRelatedCameras: jest.fn(),
    assignCameras: jest.fn(),
    removeCameras: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EncodingDeviceController],
      providers: [
        {
          provide: EncodingDeviceService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<EncodingDeviceController>(EncodingDeviceController);
    service = module.get<EncodingDeviceService>(EncodingDeviceService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createEncodingDevice', () => {
    it('should create an encoding device successfully', async () => {
      const createDto: CreateEncodingDeviceDto = {
        device_name: 'Test Device',
        device_address: '192.168.1.100',
        device_port: 8000,
        user_name: 'admin',
        password: 'password',
        brand: DeviceBrand.HIKVISION,
        access_protocol: AccessProtocol.HIKVISION_PRIVATE,
      };

      mockService.createEncodingDevice.mockResolvedValue(mockEncodingDevice);

      const result = await controller.createEncodingDevice(createDto);

      expect(service.createEncodingDevice).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockEncodingDevice);
    });
  });

  describe('getEncodingDevices', () => {
    it('should return paginated encoding devices', async () => {
      const queryDto: EncodingDeviceQueryDto = {
        brand: DeviceBrand.HIKVISION,
        is_active: true,
        limit: 10,
        page: 1,
      };

      const expectedResult = {
        data: [{ ...mockEncodingDevice, camera_count: 0 }],
        meta: {
          total: 1,
          limit: 10,
          page: 1,
          pages: 1,
        },
      };

      mockService.getEncodingDevices.mockResolvedValue(expectedResult);

      const result = await controller.getEncodingDevices(queryDto);

      expect(service.getEncodingDevices).toHaveBeenCalledWith(queryDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('getEncodingDeviceById', () => {
    it('should return an encoding device by id', async () => {
      mockService.getEncodingDeviceById.mockResolvedValue(mockEncodingDevice);

      const result = await controller.getEncodingDeviceById(
        mockEncodingDevice.id,
      );

      expect(service.getEncodingDeviceById).toHaveBeenCalledWith(
        mockEncodingDevice.id,
      );
      expect(result).toEqual(mockEncodingDevice);
    });

    it('should throw NotFoundException if device not found', async () => {
      mockService.getEncodingDeviceById.mockRejectedValue(
        new NotFoundException(),
      );

      await expect(
        controller.getEncodingDeviceById('non-existent-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getEncodingDeviceWithCameras', () => {
    it('should return encoding device with cameras', async () => {
      const deviceWithCameras = {
        ...mockEncodingDevice,
        cameras: [mockCamera],
      };

      mockService.getEncodingDeviceWithCameras.mockResolvedValue(
        deviceWithCameras,
      );

      const result = await controller.getEncodingDeviceWithCameras(
        mockEncodingDevice.id,
      );

      expect(service.getEncodingDeviceWithCameras).toHaveBeenCalledWith(
        mockEncodingDevice.id,
      );
      expect(result).toEqual(deviceWithCameras);
    });
  });

  describe('testDeviceConnection', () => {
    it('should return connection test result when successful', async () => {
      mockService.testDeviceConnection.mockResolvedValue(true);

      const result = await controller.testDeviceConnection(
        mockEncodingDevice.id,
      );

      expect(service.testDeviceConnection).toHaveBeenCalledWith(
        mockEncodingDevice.id,
      );
      expect(result).toEqual({
        connected: true,
        message: 'Connection successful',
      });
    });

    it('should return connection test result when failed', async () => {
      mockService.testDeviceConnection.mockResolvedValue(false);

      const result = await controller.testDeviceConnection(
        mockEncodingDevice.id,
      );

      expect(service.testDeviceConnection).toHaveBeenCalledWith(
        mockEncodingDevice.id,
      );
      expect(result).toEqual({
        connected: false,
        message: 'Connection failed',
      });
    });

    it('should handle connection test errors', async () => {
      const errorMessage = 'Connection timeout';
      mockService.testDeviceConnection.mockRejectedValue(
        new Error(errorMessage),
      );

      const result = await controller.testDeviceConnection(
        mockEncodingDevice.id,
      );

      expect(result).toEqual({
        connected: false,
        message: errorMessage,
      });
    });
  });

  describe('assignCameras', () => {
    it('should assign cameras to encoding device successfully', async () => {
      const assignCamerasDto: AssignCamerasDto = {
        camera_ids: ['camera-uuid-1', 'camera-uuid-2'],
      };

      const updatedDevice = {
        ...mockEncodingDevice,
        cameras: [mockCamera],
      };

      mockService.assignCameras.mockResolvedValue(updatedDevice);

      const result = await controller.assignCameras(
        mockEncodingDevice.id,
        assignCamerasDto,
      );

      expect(service.assignCameras).toHaveBeenCalledWith(
        mockEncodingDevice.id,
        assignCamerasDto.camera_ids,
      );
      expect(result).toEqual(updatedDevice);
    });

    it('should throw NotFoundException if encoding device not found', async () => {
      const assignCamerasDto: AssignCamerasDto = {
        camera_ids: ['camera-uuid-1'],
      };

      mockService.assignCameras.mockRejectedValue(new NotFoundException());

      await expect(
        controller.assignCameras('non-existent-id', assignCamerasDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if cameras not found', async () => {
      const assignCamerasDto: AssignCamerasDto = {
        camera_ids: ['invalid-camera-id'],
      };

      mockService.assignCameras.mockRejectedValue(
        new BadRequestException('Cameras not found'),
      );

      await expect(
        controller.assignCameras(mockEncodingDevice.id, assignCamerasDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('removeCameras', () => {
    it('should remove cameras from encoding device successfully', async () => {
      const assignCamerasDto: AssignCamerasDto = {
        camera_ids: ['camera-uuid-1'],
      };

      const updatedDevice = {
        ...mockEncodingDevice,
        cameras: [],
      };

      mockService.removeCameras.mockResolvedValue(updatedDevice);

      const result = await controller.removeCameras(
        mockEncodingDevice.id,
        assignCamerasDto,
      );

      expect(service.removeCameras).toHaveBeenCalledWith(
        mockEncodingDevice.id,
        assignCamerasDto.camera_ids,
      );
      expect(result).toEqual(updatedDevice);
    });

    it('should throw NotFoundException if encoding device not found', async () => {
      const assignCamerasDto: AssignCamerasDto = {
        camera_ids: ['camera-uuid-1'],
      };

      mockService.removeCameras.mockRejectedValue(new NotFoundException());

      await expect(
        controller.removeCameras('non-existent-id', assignCamerasDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('assignAreaToDevice', () => {
    it('should assign area to device successfully', async () => {
      const areaId = 'area-uuid-1';
      const updatedDevice = {
        ...mockEncodingDevice,
        device_area_id: areaId,
      };

      mockService.assignAreaToDevice.mockResolvedValue(updatedDevice);

      const result = await controller.assignAreaToDevice(
        mockEncodingDevice.id,
        { area_id: areaId },
      );

      expect(service.assignAreaToDevice).toHaveBeenCalledWith(
        mockEncodingDevice.id,
        areaId,
      );
      expect(result).toEqual(updatedDevice);
    });

    it('should throw BadRequestException if area not found', async () => {
      mockService.assignAreaToDevice.mockRejectedValue(
        new BadRequestException('Device area not found'),
      );

      await expect(
        controller.assignAreaToDevice(mockEncodingDevice.id, {
          area_id: 'invalid-area-id',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getRelatedCameras', () => {
    it('should return related cameras in same area', async () => {
      mockService.getRelatedCameras.mockResolvedValue([mockCamera]);

      const result = await controller.getRelatedCameras(mockEncodingDevice.id);

      expect(service.getRelatedCameras).toHaveBeenCalledWith(
        mockEncodingDevice.id,
      );
      expect(result).toEqual([mockCamera]);
    });

    it('should return empty array if no related cameras', async () => {
      mockService.getRelatedCameras.mockResolvedValue([]);

      const result = await controller.getRelatedCameras(mockEncodingDevice.id);

      expect(service.getRelatedCameras).toHaveBeenCalledWith(
        mockEncodingDevice.id,
      );
      expect(result).toEqual([]);
    });
  });

  describe('healthCheck', () => {
    it('should return health status', async () => {
      const result = await controller.healthCheck();

      expect(result).toEqual({
        status: 'ok',
        service: 'encoding-device',
        timestamp: expect.any(String),
      });
    });
  });
});
