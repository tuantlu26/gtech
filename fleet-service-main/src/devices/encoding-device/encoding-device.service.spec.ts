import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EncodingDeviceService } from './encoding-device.service';
import { EncodingDevice } from './entities/encoding-device.entity';
import { DeviceArea } from '../device-area/entities/device-area.entity';
import { HikvisionConnector } from '../connectors/hikvision/hikvision.connector';
import { DeviceAreaService } from '../device-area/services/device-area.service';
import {
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Camera } from '../camera-streaming/entities/camera.entity';
import { getRepositoryToken as getCameraRepositoryToken } from '@nestjs/typeorm';

describe('EncodingDeviceService', () => {
  let service: EncodingDeviceService;

  const mockDeviceArea = {
    id: 'area-uuid',
    area_name: 'Test Area',
    description: 'Test area description',
    sequence_index: 0,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  };

  const mockEncodingDevice = {
    id: 'test-uuid',
    device_name: 'Test Device',
    device_address: '192.168.1.100',
    device_port: 8000,
    user_name: 'admin',
    password: 'password',
    brand: 'hikvision',
    access_protocol: 'hikvision_private',
    encrypted_add: false,
    encryption_key: null,
    mapped_port: false,
    mapped_port_number: null,
    verify_stream_encryption_key: false,
    is_active: true,
    is_connected: false,
    created_at: new Date(),
    updated_at: new Date(),
    device_area_id: null,
    device_area: null,
    cameras: [],
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findByIds: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(() => ({
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
    })),
  };

  const mockHikvisionConnector = {
    testConnection: jest.fn(),
    syncAreas: jest.fn(),
    getDeviceInfo: jest.fn(),
  };

  const mockDeviceAreaService = {
    create: jest.fn(),
    findOne: jest.fn(),
    findAll: jest.fn(),
    remove: jest.fn(),
  };

  const mockCameraRepository = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EncodingDeviceService,
        {
          provide: getRepositoryToken(EncodingDevice),
          useValue: mockRepository,
        },
        {
          provide: getRepositoryToken(DeviceArea),
          useValue: mockRepository,
        },
        {
          provide: HikvisionConnector,
          useValue: mockHikvisionConnector,
        },
        {
          provide: DeviceAreaService,
          useValue: mockDeviceAreaService,
        },
        {
          provide: getCameraRepositoryToken(Camera),
          useValue: mockCameraRepository,
        },
      ],
    }).compile();

    service = module.get<EncodingDeviceService>(EncodingDeviceService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createEncodingDevice', () => {
    const createDto = {
      device_name: 'Test Device',
      device_address: '192.168.1.100',
      device_port: 8000,
      user_name: 'admin',
      password: 'password',
    };

    it('should create a new encoding device successfully', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockEncodingDevice);
      mockRepository.save.mockResolvedValue(mockEncodingDevice);
      mockHikvisionConnector.testConnection.mockResolvedValue(true);

      jest
        .spyOn(service, 'getEncodingDeviceById')
        .mockResolvedValue(mockEncodingDevice as EncodingDevice);

      const result = await service.createEncodingDevice(createDto);

      expect(result).toEqual(mockEncodingDevice);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { device_address: createDto.device_address },
      });
      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createDto,
        device_area_id: undefined,
      });
    });

    it('should create a new encoding device with existing area', async () => {
      const createDtoWithArea = {
        ...createDto,
        device_area_id: 'area-uuid',
      };

      mockRepository.findOne
        .mockResolvedValueOnce(null) // For device check
        .mockResolvedValueOnce(mockDeviceArea); // For area check
      mockRepository.create.mockReturnValue(mockEncodingDevice);
      mockRepository.save.mockResolvedValue(mockEncodingDevice);
      mockHikvisionConnector.testConnection.mockResolvedValue(true);

      jest
        .spyOn(service, 'getEncodingDeviceById')
        .mockResolvedValue(mockEncodingDevice as EncodingDevice);

      const result = await service.createEncodingDevice(createDtoWithArea);

      expect(result).toEqual(mockEncodingDevice);
      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createDtoWithArea,
        device_area_id: 'area-uuid',
      });
    });

    it('should create a new encoding device with auto-created area', async () => {
      const createDtoWithAutoArea = {
        ...createDto,
        create_area_with_device_name: true,
      };

      mockRepository.findOne.mockResolvedValue(null); // For device check
      mockDeviceAreaService.create.mockResolvedValue(mockDeviceArea);
      mockRepository.create.mockReturnValue(mockEncodingDevice);
      mockRepository.save.mockResolvedValue(mockEncodingDevice);
      mockHikvisionConnector.testConnection.mockResolvedValue(true);

      jest
        .spyOn(service, 'getEncodingDeviceById')
        .mockResolvedValue(mockEncodingDevice as EncodingDevice);

      const result = await service.createEncodingDevice(createDtoWithAutoArea);

      expect(result).toEqual(mockEncodingDevice);
      expect(mockDeviceAreaService.create).toHaveBeenCalledWith({
        area_name: createDto.device_name,
        description: `Auto-created area for device: ${createDto.device_name}`,
      });
      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createDtoWithAutoArea,
        device_area_id: 'area-uuid',
      });
    });

    it('should throw ConflictException if device address already exists', async () => {
      mockRepository.findOne.mockResolvedValue(mockEncodingDevice);

      await expect(service.createEncodingDevice(createDto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should throw BadRequestException if provided area does not exist', async () => {
      const createDtoWithInvalidArea = {
        ...createDto,
        device_area_id: 'invalid-area-uuid',
      };

      mockRepository.findOne
        .mockResolvedValueOnce(null) // For device check
        .mockResolvedValueOnce(null); // For area check

      await expect(
        service.createEncodingDevice(createDtoWithInvalidArea),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getEncodingDeviceById', () => {
    it('should return an encoding device by ID', async () => {
      mockRepository.findOne.mockResolvedValue(mockEncodingDevice);

      const result = await service.getEncodingDeviceById('test-uuid');

      expect(result).toEqual(mockEncodingDevice);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'test-uuid' },
        relations: ['device_area'],
      });
    });

    it('should throw NotFoundException if device not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.getEncodingDeviceById('non-existent-uuid'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('assignAreaToDevice', () => {
    it('should assign an area to a device successfully', async () => {
      jest
        .spyOn(service, 'getEncodingDeviceById')
        .mockResolvedValue(mockEncodingDevice as EncodingDevice);
      mockRepository.findOne.mockResolvedValue(mockDeviceArea); // For area validation
      mockRepository.save.mockResolvedValue({
        ...mockEncodingDevice,
        device_area_id: 'area-uuid',
      });

      const result = await service.assignAreaToDevice('test-uuid', 'area-uuid');

      expect(result).toBeDefined();
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw BadRequestException if area not found', async () => {
      jest
        .spyOn(service, 'getEncodingDeviceById')
        .mockResolvedValue(mockEncodingDevice as EncodingDevice);
      mockRepository.findOne.mockResolvedValue(null); // Area not found

      await expect(
        service.assignAreaToDevice('test-uuid', 'invalid-area-uuid'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('removeAreaFromDevice', () => {
    it('should remove area from device successfully', async () => {
      jest
        .spyOn(service, 'getEncodingDeviceById')
        .mockResolvedValue(mockEncodingDevice as EncodingDevice);
      mockRepository.save.mockResolvedValue({
        ...mockEncodingDevice,
        device_area_id: null,
      });

      const result = await service.removeAreaFromDevice('test-uuid');

      expect(result).toBeDefined();
      expect(mockRepository.save).toHaveBeenCalled();
    });
  });

  describe('deleteEncodingDevice', () => {
    it('should delete an encoding device', async () => {
      jest
        .spyOn(service, 'getEncodingDeviceById')
        .mockResolvedValue(mockEncodingDevice as EncodingDevice);
      mockRepository.remove.mockResolvedValue(undefined);

      await service.deleteEncodingDevice('test-uuid');

      expect(service.getEncodingDeviceById).toHaveBeenCalledWith('test-uuid');
      expect(mockRepository.remove).toHaveBeenCalledWith(mockEncodingDevice);
    });
  });

  describe('getEncodingDeviceWithCameras', () => {
    it('should return encoding device with cameras and device areas', async () => {
      const deviceWithCameras = {
        ...mockEncodingDevice,
        cameras: [
          {
            id: 'camera-1',
            name: 'Camera 1',
            encoding_device_id: mockEncodingDevice.id,
            device_area: mockDeviceArea,
          },
        ],
      };

      mockRepository.findOne.mockResolvedValue(deviceWithCameras);

      const result = await service.getEncodingDeviceWithCameras(
        mockEncodingDevice.id,
      );

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockEncodingDevice.id },
        relations: ['device_area', 'cameras', 'cameras.device_area'],
      });
      expect(result).toEqual(deviceWithCameras);
    });

    it('should throw NotFoundException when device not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.getEncodingDeviceWithCameras('non-existent-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });


  describe('getRelatedCameras', () => {
    beforeEach(() => {
      jest
        .spyOn(service, 'getEncodingDeviceById')
        .mockResolvedValue(mockEncodingDevice);
    });

    it('should return cameras in the same area as encoding device', async () => {
      const mockCameras = [
        {
          id: 'camera-1',
          name: 'Camera 1',
          device_area_id: mockEncodingDevice.device_area_id,
          is_active: true,
        },
      ];

      mockCameraRepository.find.mockResolvedValue(mockCameras);

      const result = await service.getRelatedCameras(mockEncodingDevice.id);

      expect(mockCameraRepository.find).toHaveBeenCalledWith({
        where: {
          device_area_id: mockEncodingDevice.device_area_id,
          is_active: true,
        },
        relations: ['device_area'],
      });
      expect(result).toEqual(mockCameras);
    });

    it('should return empty array when device has no area assigned', async () => {
      const deviceWithoutArea = { ...mockEncodingDevice, device_area_id: null };
      jest
        .spyOn(service, 'getEncodingDeviceById')
        .mockResolvedValue(deviceWithoutArea);

      const result = await service.getRelatedCameras(mockEncodingDevice.id);

      expect(result).toEqual([]);
      expect(mockCameraRepository.find).not.toHaveBeenCalled();
    });
  });
});
