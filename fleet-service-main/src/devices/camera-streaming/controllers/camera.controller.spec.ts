import { Test, TestingModule } from '@nestjs/testing';
import { CameraController } from './camera.controller';
import { CameraService } from '../services/camera.service';
import { CreateCameraDto } from '../dto/create-camera.dto';
import { CameraQueryDto } from '../dto/camera-query.dto';
import { Camera } from '../entities/camera.entity';
import {
  EncodingDevice,
  AccessProtocol,
} from '../../encoding-device/entities/encoding-device.entity';
import { DeviceBrand } from '../../shared/enums/device-brand.enum';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('CameraController', () => {
  let controller: CameraController;
  let service: CameraService;

  const mockCamera: Camera = {
    id: '123e4567-e89b-12d3-a456-426614174000',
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
    getRtspUrl: jest
      .fn()
      .mockReturnValue('rtsp://admin:password@192.168.1.100:554/stream'),
  };

  const mockEncodingDevice: EncodingDevice = {
    id: 'encoding-device-uuid-1',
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

  const mockService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    findByDeviceArea: jest.fn(),
    findByEncodingDevice: jest.fn(),
    testConnection: jest.fn(),
    assignAreaToCamera: jest.fn(),
    removeAreaFromCamera: jest.fn(),
    getRelatedEncodingDevices: jest.fn(),
    assignEncodingDevices: jest.fn(),
    removeEncodingDevices: jest.fn(),
    getEncodingDevicesForCamera: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CameraController],
      providers: [
        {
          provide: CameraService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<CameraController>(CameraController);
    service = module.get<CameraService>(CameraService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a camera successfully', async () => {
      const createCameraDto: CreateCameraDto = {
        name: 'Test Camera',
        ip: '192.168.1.100',
        username: 'admin',
        password: 'password',
        path: '/stream',
        brand: DeviceBrand.HIKVISION,
        encoding_device_id: 'encoding-device-uuid-1',
        device_area_id: 'area-uuid-1',
      };

      mockService.create.mockResolvedValue(mockCamera);
      const result = await controller.create(createCameraDto);

      expect(service.create).toHaveBeenCalledWith(createCameraDto);
      expect(result).toEqual(mockCamera);
    });

    it('should create camera with minimal data', async () => {
      const createCameraDto: CreateCameraDto = {
        name: 'Test Camera',
        ip: '192.168.1.100',
        username: 'admin',
        password: 'password',
        path: '/stream',
      };

      mockService.create.mockResolvedValue(mockCamera);
      const result = await controller.create(createCameraDto);

      expect(service.create).toHaveBeenCalledWith(createCameraDto);
      expect(result).toEqual(mockCamera);
    });

    it('should create a camera without encoding devices', async () => {
      const createCameraDto: CreateCameraDto = {
        name: 'Test Camera',
        ip: '192.168.1.100',
        port: 554,
        username: 'admin',
        password: 'password',
        path: '/stream',
        brand: DeviceBrand.HIKVISION,
        device_area_id: 'area-uuid-1',
      };

      const cameraWithoutEncodingDevice = {
        ...mockCamera,
        encoding_device: null,
      };
      mockService.create.mockResolvedValue(cameraWithoutEncodingDevice);

      const result = await controller.create(createCameraDto);

      expect(service.create).toHaveBeenCalledWith(createCameraDto);
      expect(result).toEqual(cameraWithoutEncodingDevice);
    });
  });

  describe('findAll', () => {
    it('should return all cameras with query parameters', async () => {
      const queryDto: CameraQueryDto = {
        search: 'Test Camera',
        is_active: true,
        limit: 20,
        page: 1,
      };

      const expectedResult = {
        data: [mockCamera],
        total: 1,
        limit: 20,
        page: 1,
      };

      mockService.findAll.mockResolvedValue(expectedResult);
      const result = await controller.findAll(queryDto);

      expect(service.findAll).toHaveBeenCalledWith(queryDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findOne', () => {
    it('should return a camera by id', async () => {
      mockService.findOne.mockResolvedValue(mockCamera);
      const result = await controller.findOne(mockCamera.id);

      expect(service.findOne).toHaveBeenCalledWith(mockCamera.id);
      expect(result).toEqual(mockCamera);
    });

    it('should throw NotFoundException if camera not found', async () => {
      mockService.findOne.mockRejectedValue(new NotFoundException());

      await expect(controller.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('assignEncodingDevices', () => {
    it('should assign encoding devices to camera successfully', async () => {
      const encodingDeviceIds = ['encoding-device-uuid-1'];
      const updatedCamera = {
        ...mockCamera,
        encoding_device: mockEncodingDevice,
      };
      mockService.assignEncodingDevices.mockResolvedValue(updatedCamera);

      const result = await controller.assignEncodingDevices(mockCamera.id, {
        encoding_device_ids: encodingDeviceIds,
      });

      expect(service.assignEncodingDevices).toHaveBeenCalledWith(
        mockCamera.id,
        encodingDeviceIds,
      );
      expect(result).toEqual(updatedCamera);
    });

    it('should throw BadRequestException if encoding devices not found', async () => {
      mockService.assignEncodingDevices.mockRejectedValue(
        new BadRequestException('Encoding devices not found'),
      );

      await expect(
        controller.assignEncodingDevices(mockCamera.id, {
          encoding_device_ids: ['invalid-device-id'],
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('removeEncodingDevices', () => {
    it('should remove encoding device from camera successfully', async () => {
      const updatedCamera = { ...mockCamera, encoding_device_id: null };
      mockService.removeEncodingDevices.mockResolvedValue(updatedCamera);

      const result = await controller.removeEncodingDevices(mockCamera.id);

      expect(service.removeEncodingDevices).toHaveBeenCalledWith(mockCamera.id);
      expect(result).toEqual(updatedCamera);
    });
  });

  describe('getEncodingDevicesForCamera', () => {
    it('should return all encoding devices for camera', async () => {
      mockService.getEncodingDevicesForCamera.mockResolvedValue([
        mockEncodingDevice,
      ]);

      const result = await controller.getEncodingDevicesForCamera(
        mockCamera.id,
      );

      expect(service.getEncodingDevicesForCamera).toHaveBeenCalledWith(
        mockCamera.id,
      );
      expect(result).toEqual([mockEncodingDevice]);
    });

    it('should return empty array if no encoding devices assigned', async () => {
      mockService.getEncodingDevicesForCamera.mockResolvedValue([]);

      const result = await controller.getEncodingDevicesForCamera(
        mockCamera.id,
      );

      expect(service.getEncodingDevicesForCamera).toHaveBeenCalledWith(
        mockCamera.id,
      );
      expect(result).toEqual([]);
    });
  });
});
