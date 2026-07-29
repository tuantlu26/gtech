import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CameraService } from './camera.service';
import { Camera } from '../entities/camera.entity';
import { DeviceArea } from '../../device-area/entities/device-area.entity';
import { EncodingDevice } from '../../encoding-device/entities/encoding-device.entity';
import { DeviceAreaService } from '../../device-area/services/device-area.service';
import { CreateCameraDto } from '../dto/create-camera.dto';
import { UpdateCameraDto } from '../dto/update-camera.dto';
import { DeviceBrand } from '../../shared/enums/device-brand.enum';

describe('CameraService', () => {
  let service: CameraService;
  let cameraRepository: jest.Mocked<Repository<Camera>>;
  let deviceAreaRepository: jest.Mocked<Repository<DeviceArea>>;
  let encodingDeviceRepository: jest.Mocked<Repository<EncodingDevice>>;
  let deviceAreaService: jest.Mocked<DeviceAreaService>;

  const mockCamera: Partial<Camera> = {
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
    is_active: true,
    is_streaming: false,
  };

  const mockEncodingDevice: Partial<EncodingDevice> = {
    id: 'encoding-device-uuid-1',
    device_name: 'Test Encoding Device',
    device_address: '192.168.1.100',
    device_area_id: 'area-uuid-1',
    is_active: true,
  };

  const mockDeviceArea: Partial<DeviceArea> = {
    id: 'area-uuid-1',
    area_name: 'Test Area',
    description: 'Test area for cameras',
    is_active: true,
  };

  const mockNewDeviceArea: Partial<DeviceArea> = {
    id: 'area-uuid-2',
    area_name: 'New Test Area',
    description: 'New test area for cameras',
    is_active: true,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CameraService,
        {
          provide: getRepositoryToken(Camera),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            remove: jest.fn(),
            createQueryBuilder: jest.fn(),
            findByIds: jest.fn(),
            update: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(DeviceArea),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(EncodingDevice),
          useValue: {
            findOne: jest.fn(),
            findByIds: jest.fn(),
            find: jest.fn(),
          },
        },
        {
          provide: DeviceAreaService,
          useValue: {
            getAreaWithDevices: jest.fn(),
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CameraService>(CameraService);
    cameraRepository = module.get(getRepositoryToken(Camera));
    deviceAreaRepository = module.get(getRepositoryToken(DeviceArea));
    encodingDeviceRepository = module.get(getRepositoryToken(EncodingDevice));
    deviceAreaService = module.get(DeviceAreaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createDto: CreateCameraDto = {
      name: 'Test Camera',
      ip: '192.168.1.100',
      username: 'admin',
      password: 'password',
      path: '/stream',
      encoding_device_id: 'encoding-device-uuid-1',
      device_area_id: 'area-uuid-1',
    };

    it('should create a camera with valid encoding devices', async () => {
      encodingDeviceRepository.findByIds.mockResolvedValue([
        mockEncodingDevice as EncodingDevice,
      ]);
      deviceAreaRepository.findOne.mockResolvedValue(
        mockDeviceArea as DeviceArea,
      );
      cameraRepository.create.mockReturnValue(mockCamera as Camera);
      cameraRepository.save.mockResolvedValue(mockCamera as Camera);

      const result = await service.create(createDto);

      expect(encodingDeviceRepository.findByIds).toHaveBeenCalledWith([
        'encoding-device-uuid-1',
      ]);
      expect(result).toEqual(mockCamera);
    });

    it('should create a camera without device area and encoding device', async () => {
      const createDtoMinimal: CreateCameraDto = {
        name: 'Test Camera',
        ip: '192.168.1.100',
        username: 'admin',
        password: 'password',
        path: '/stream',
      };

      cameraRepository.create.mockReturnValue(mockCamera as Camera);
      cameraRepository.save.mockResolvedValue(mockCamera as Camera);

      const result = await service.create(createDtoMinimal);

      expect(cameraRepository.create).toHaveBeenCalledWith({
        name: 'Test Camera',
        ip: '192.168.1.100',
        username: 'admin',
        password: 'password',
        path: '/stream',
        device_area_id: undefined,
        encoding_device_id: undefined,
      });
      expect(result).toEqual(mockCamera);
    });

    it('should create a camera without encoding device', async () => {
      const createDtoWithoutEncodingDevice: CreateCameraDto = {
        name: 'Test Camera',
        ip: '192.168.1.100',
        username: 'admin',
        password: 'password',
        path: '/stream',
        device_area_id: 'area-uuid-1',
      };

      deviceAreaRepository.findOne.mockResolvedValue(
        mockDeviceArea as DeviceArea,
      );
      cameraRepository.create.mockReturnValue(mockCamera as Camera);
      cameraRepository.save.mockResolvedValue(mockCamera as Camera);

      const result = await service.create(createDtoWithoutEncodingDevice);

      expect(cameraRepository.create).toHaveBeenCalledWith({
        name: 'Test Camera',
        ip: '192.168.1.100',
        username: 'admin',
        password: 'password',
        path: '/stream',
        device_area_id: 'area-uuid-1',
        encoding_device_id: undefined,
      });
      expect(result).toEqual(mockCamera);
    });

    it('should throw BadRequestException for invalid encoding device ID', async () => {
      encodingDeviceRepository.findOne.mockResolvedValue(null);

      await expect(service.create(createDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(encodingDeviceRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'encoding-device-uuid-1' },
      });
    });

    it('should throw BadRequestException for invalid device area ID', async () => {
      const createDtoWithInvalidArea: CreateCameraDto = {
        ...createDto,
        device_area_id: 'invalid-area-id',
      };

      encodingDeviceRepository.findByIds.mockResolvedValue([
        mockEncodingDevice as EncodingDevice,
      ]);
      deviceAreaRepository.findOne.mockResolvedValue(null);

      await expect(service.create(createDtoWithInvalidArea)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should create camera without device area if encoding device has no area', async () => {
      const encodingDeviceWithoutArea = {
        ...mockEncodingDevice,
        device_area_id: null,
      };

      encodingDeviceRepository.findByIds.mockResolvedValue([
        encodingDeviceWithoutArea as EncodingDevice,
      ]);
      cameraRepository.create.mockReturnValue(mockCamera as Camera);
      cameraRepository.save.mockResolvedValue(mockCamera as Camera);

      const result = await service.create(createDto);

      expect(cameraRepository.create).toHaveBeenCalledWith({
        name: 'Test Camera',
        ip: '192.168.1.100',
        username: 'admin',
        password: 'password',
        path: '/stream',
        device_area_id: undefined,
        encoding_device_id: 'encoding-device-uuid-1',
      });
      expect(result).toEqual(mockCamera);
    });
  });

  describe('update', () => {
    const updateDto: UpdateCameraDto = {
      name: 'Updated Camera',
      device_area_id: 'area-uuid-2',
    };

    it('should update camera without area change', async () => {
      const updateDtoWithoutAreaChange: UpdateCameraDto = {
        name: 'Updated Camera',
      };

      cameraRepository.findOne.mockResolvedValue(mockCamera as Camera);
      cameraRepository.save.mockResolvedValue({
        ...mockCamera,
        name: 'Updated Camera',
      } as Camera);

      const result = await service.update(
        'camera-uuid-1',
        updateDtoWithoutAreaChange,
      );

      expect(cameraRepository.save).toHaveBeenCalled();
      expect(deviceAreaService.getAreaWithDevices).not.toHaveBeenCalled();
      expect(result).toEqual({
        ...mockCamera,
        name: 'Updated Camera',
      });
    });

    it('should update camera and trigger area refresh when area changes', async () => {
      cameraRepository.findOne
        .mockResolvedValueOnce(mockCamera as Camera) // findOne in update
        .mockResolvedValueOnce({
          ...mockCamera,
          device_area_id: 'area-uuid-2',
          name: 'Updated Camera',
        } as Camera); // findOne at the end

      deviceAreaRepository.findOne.mockResolvedValue(
        mockNewDeviceArea as DeviceArea,
      );
      cameraRepository.save.mockResolvedValue({
        ...mockCamera,
        device_area_id: 'area-uuid-2',
        name: 'Updated Camera',
      } as Camera);

      deviceAreaService.getAreaWithDevices.mockResolvedValue({
        encoding_devices: [],
        cameras: [],
      });

      const result = await service.update('camera-uuid-1', updateDto);

      expect(cameraRepository.save).toHaveBeenCalled();
      // The service should trigger background refresh for both old and new areas
      expect(deviceAreaService.getAreaWithDevices).toHaveBeenCalledTimes(2);
      expect(deviceAreaService.getAreaWithDevices).toHaveBeenCalledWith(
        'area-uuid-1',
      ); // old area
      expect(deviceAreaService.getAreaWithDevices).toHaveBeenCalledWith(
        'area-uuid-2',
      ); // new area
      expect(result).toEqual({
        ...mockCamera,
        device_area_id: 'area-uuid-2',
        name: 'Updated Camera',
      });
    });

    it('should throw BadRequestException for empty device area ID', async () => {
      const updateDtoWithEmptyArea: UpdateCameraDto = {
        device_area_id: '',
      };

      cameraRepository.findOne.mockResolvedValue(mockCamera as Camera);

      await expect(
        service.update('camera-uuid-1', updateDtoWithEmptyArea),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for invalid device area ID', async () => {
      const updateDtoWithInvalidArea: UpdateCameraDto = {
        device_area_id: 'invalid-area-id',
      };

      cameraRepository.findOne.mockResolvedValue(mockCamera as Camera);
      deviceAreaRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('camera-uuid-1', updateDtoWithInvalidArea),
      ).rejects.toThrow(BadRequestException);
    });

    it('should handle background refresh errors gracefully', async () => {
      cameraRepository.findOne
        .mockResolvedValueOnce(mockCamera as Camera)
        .mockResolvedValueOnce({
          ...mockCamera,
          device_area_id: 'area-uuid-2',
        } as Camera);

      deviceAreaRepository.findOne.mockResolvedValue(
        mockNewDeviceArea as DeviceArea,
      );
      cameraRepository.save.mockResolvedValue({
        ...mockCamera,
        device_area_id: 'area-uuid-2',
      } as Camera);

      // Mock background refresh to throw error
      deviceAreaService.getAreaWithDevices.mockRejectedValue(
        new Error('Background refresh failed'),
      );

      // Should not throw error even if background refresh fails
      const result = await service.update('camera-uuid-1', {
        device_area_id: 'area-uuid-2',
      });

      expect(result).toBeDefined();
    });
  });

  describe('findByDeviceArea', () => {
    it('should return cameras by device area ID with relations', async () => {
      const cameras = [mockCamera] as Camera[];
      cameraRepository.find.mockResolvedValue(cameras);

      const result = await service.findByDeviceArea('area-uuid-1');

      expect(cameraRepository.find).toHaveBeenCalledWith({
        where: { device_area_id: 'area-uuid-1', is_active: true },
        relations: ['device_area', 'encoding_device'],
      });
      expect(result).toEqual(cameras);
    });
  });

  describe('findByEncodingDevice', () => {
    it('should return cameras by encoding device ID', async () => {
      const cameras = [mockCamera] as Camera[];
      const mockQueryBuilder = {
        innerJoin: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(cameras),
      } as any;

      cameraRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.findByEncodingDevice(
        'encoding-device-uuid-1',
      );

      expect(mockQueryBuilder.innerJoin).toHaveBeenCalledWith(
        'camera.encoding_device',
        'encoding_device',
      );
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'encoding_device.id = :encodingDeviceId',
        { encodingDeviceId: 'encoding-device-uuid-1' },
      );
      expect(result).toEqual(cameras);
    });
  });

  describe('getRelatedEncodingDevices', () => {
    it('should return encoding devices in the same area as camera', async () => {
      cameraRepository.findOne.mockResolvedValue(mockCamera as Camera);
      encodingDeviceRepository.find.mockResolvedValue([
        mockEncodingDevice as EncodingDevice,
      ]);

      const result = await service.getRelatedEncodingDevices('camera-uuid-1');

      expect(encodingDeviceRepository.find).toHaveBeenCalledWith({
        where: {
          device_area_id: 'area-uuid-1',
          is_active: true,
        },
        relations: ['device_area'],
      });
      expect(result).toEqual([mockEncodingDevice]);
    });
  });

  describe('assignAreaToCamera', () => {
    it('should assign area to camera successfully', async () => {
      cameraRepository.findOne
        .mockResolvedValueOnce(mockCamera as Camera) // findOne in assignAreaToCamera
        .mockResolvedValueOnce({
          ...mockCamera,
          device_area_id: 'area-uuid-2',
        } as Camera); // findOne at the end

      deviceAreaRepository.findOne.mockResolvedValue(
        mockNewDeviceArea as DeviceArea,
      );
      cameraRepository.save.mockResolvedValue({
        ...mockCamera,
        device_area_id: 'area-uuid-2',
      } as Camera);

      const result = await service.assignAreaToCamera(
        'camera-uuid-1',
        'area-uuid-2',
      );

      expect(deviceAreaRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'area-uuid-2' },
      });
      expect(cameraRepository.save).toHaveBeenCalled();
      expect(result).toEqual({
        ...mockCamera,
        device_area_id: 'area-uuid-2',
      });
    });

    it('should throw BadRequestException for invalid area ID', async () => {
      cameraRepository.findOne.mockResolvedValue(mockCamera as Camera);
      deviceAreaRepository.findOne.mockResolvedValue(null);

      await expect(
        service.assignAreaToCamera('camera-uuid-1', 'invalid-area-id'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('removeAreaFromCamera', () => {
    it('should always throw BadRequestException', async () => {
      await expect(
        service.removeAreaFromCamera('camera-uuid-1'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findOne', () => {
    it('should return camera when found', async () => {
      cameraRepository.findOne.mockResolvedValue(mockCamera as Camera);

      const result = await service.findOne('camera-uuid-1');

      expect(cameraRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'camera-uuid-1' },
        relations: ['device_area', 'encoding_device'],
      });
      expect(result).toEqual(mockCamera);
    });

    it('should throw NotFoundException when camera not found', async () => {
      cameraRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('assignEncodingDevices', () => {
    it('should assign single encoding device to camera', async () => {
      cameraRepository.findOne.mockResolvedValue(mockCamera as Camera);
      encodingDeviceRepository.findOne.mockResolvedValue(
        mockEncodingDevice as EncodingDevice,
      );
      cameraRepository.save.mockResolvedValue({
        ...mockCamera,
        encoding_device_id: 'encoding-device-uuid-1',
      } as Camera);
      jest.spyOn(service, 'findOne').mockResolvedValue(mockCamera as Camera);

      const result = await service.assignEncodingDevices('camera-uuid-1', [
        'encoding-device-uuid-1',
      ]);

      expect(cameraRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'camera-uuid-1' },
        relations: ['encoding_device'],
      });
      expect(encodingDeviceRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'encoding-device-uuid-1' },
      });
      expect(cameraRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockCamera);
    });

    it('should throw BadRequestException for multiple encoding devices', async () => {
      await expect(
        service.assignEncodingDevices('camera-uuid-1', [
          'encoding-device-uuid-1',
          'encoding-device-uuid-2',
        ]),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for empty encoding device list', async () => {
      await expect(
        service.assignEncodingDevices('camera-uuid-1', []),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for invalid encoding device', async () => {
      cameraRepository.findOne.mockResolvedValue(mockCamera as Camera);
      encodingDeviceRepository.findOne.mockResolvedValue(null);

      await expect(
        service.assignEncodingDevices('camera-uuid-1', [
          'invalid-encoding-device-id',
        ]),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException for invalid camera', async () => {
      cameraRepository.findOne.mockResolvedValue(null);

      await expect(
        service.assignEncodingDevices('invalid-camera-id', [
          'encoding-device-uuid-1',
        ]),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('removeEncodingDevices', () => {
    it('should remove encoding device from camera', async () => {
      cameraRepository.findOne.mockResolvedValue(mockCamera as Camera);
      cameraRepository.save.mockResolvedValue({
        ...mockCamera,
        encoding_device_id: null,
      } as Camera);
      jest.spyOn(service, 'findOne').mockResolvedValue(mockCamera as Camera);

      const result = await service.removeEncodingDevices('camera-uuid-1');

      expect(cameraRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'camera-uuid-1' },
        relations: ['encoding_device'],
      });
      expect(cameraRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockCamera);
    });

    it('should throw NotFoundException for invalid camera', async () => {
      cameraRepository.findOne.mockResolvedValue(null);

      await expect(
        service.removeEncodingDevices('invalid-camera-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getEncodingDevicesForCamera', () => {
    it('should return encoding device for camera', async () => {
      const cameraWithEncodingDevice = {
        ...mockCamera,
        encoding_device: mockEncodingDevice,
      } as Camera;

      cameraRepository.findOne.mockResolvedValue(cameraWithEncodingDevice);

      const result = await service.getEncodingDevicesForCamera('camera-uuid-1');

      expect(cameraRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'camera-uuid-1' },
        relations: ['encoding_device'],
      });
      expect(result).toEqual([mockEncodingDevice]);
    });

    it('should return empty array when camera has no encoding device', async () => {
      const cameraWithoutEncodingDevice = {
        ...mockCamera,
        encoding_device: null,
      } as Camera;

      cameraRepository.findOne.mockResolvedValue(cameraWithoutEncodingDevice);

      const result = await service.getEncodingDevicesForCamera('camera-uuid-1');

      expect(result).toEqual([]);
    });

    it('should throw NotFoundException for invalid camera', async () => {
      cameraRepository.findOne.mockResolvedValue(null);

      await expect(
        service.getEncodingDevicesForCamera('invalid-camera-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove camera successfully', async () => {
      cameraRepository.findOne.mockResolvedValue(mockCamera as Camera);
      cameraRepository.remove.mockResolvedValue(mockCamera as Camera);

      await service.remove('camera-uuid-1');

      expect(cameraRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'camera-uuid-1' },
        relations: ['device_area'],
      });
      expect(cameraRepository.remove).toHaveBeenCalledWith(mockCamera);
    });
  });

  describe('testConnection', () => {
    it('should return connection status', async () => {
      cameraRepository.findOne.mockResolvedValue(mockCamera as Camera);

      const result = await service.testConnection('camera-uuid-1');

      expect(result).toEqual({ isConnected: true });
    });
  });
});
