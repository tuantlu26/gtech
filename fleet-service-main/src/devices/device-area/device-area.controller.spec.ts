import { Test, TestingModule } from '@nestjs/testing';
import { DeviceAreaController } from './device-area.controller';
import { DeviceAreaService } from './services/device-area.service';
import { AreaSyncService } from './services/area-sync.service';
import { CreateDeviceAreaDto } from './dto/create-device-area.dto';
import { BulkAssignDevicesDto } from './dto/bulk-assign-devices.dto';
import { DeviceAreaWithDevicesResponseDto } from './dto/device-area-with-devices-response.dto';
import { DeviceArea } from './entities/device-area.entity';
import { DeviceAreaSync } from './entities/device-area-sync.entity';
import { NotFoundException } from '@nestjs/common';

describe('DeviceAreaController', () => {
  let controller: DeviceAreaController;
  let deviceAreaService: DeviceAreaService;
  let areaSyncService: AreaSyncService;

  const mockDeviceArea: DeviceArea = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    area_name: 'Test Area',
    description: 'Test area description',
    parent_area_id: null,
    hierarchy_path: [],
    sequence_index: 0,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
    parent: null,
    children: [],
  };

  const mockDeviceAreaSync: DeviceAreaSync = {
    id: '123e4567-e89b-12d3-a456-426614174001',
    device_area_id: '123e4567-e89b-12d3-a456-426614174000',
    device_id: 'device-uuid-1',
    external_id: 'ext-123',
    external_guid: 'guid-123',
    sync_status: 'success',
    last_sync_at: new Date(),
    sync_error: null,
    external_data: {},
    created_at: new Date(),
    updated_at: new Date(),
    device_area: mockDeviceArea,
  };

  const mockDeviceAreaService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    findHierarchy: jest.fn(),
    findChildren: jest.fn(),
    getAreaWithDevices: jest.fn(),
    bulkAssignDevices: jest.fn(),
  };

  const mockAreaSyncService = {
    findByDeviceId: jest.fn(),
    getSyncStatus: jest.fn(),
    retryFailedSync: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeviceAreaController],
      providers: [
        {
          provide: DeviceAreaService,
          useValue: mockDeviceAreaService,
        },
        {
          provide: AreaSyncService,
          useValue: mockAreaSyncService,
        },
      ],
    }).compile();

    controller = module.get<DeviceAreaController>(DeviceAreaController);
    deviceAreaService = module.get<DeviceAreaService>(DeviceAreaService);
    areaSyncService = module.get<AreaSyncService>(AreaSyncService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a device area successfully', async () => {
      const createDto: CreateDeviceAreaDto = {
        area_name: 'Test Area',
        description: 'Test area description',
        parent_area_id: null,
        sequence_index: 0,
      };

      mockDeviceAreaService.create.mockResolvedValue(mockDeviceArea);

      const result = await controller.create(createDto);

      expect(deviceAreaService.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockDeviceArea);
    });
  });

  describe('findAll', () => {
    it('should return all device areas', async () => {
      const expectedAreas = [mockDeviceArea];
      mockDeviceAreaService.findAll.mockResolvedValue(expectedAreas);

      const result = await controller.findAll();

      expect(deviceAreaService.findAll).toHaveBeenCalled();
      expect(result).toEqual(expectedAreas);
    });
  });

  describe('findOne', () => {
    it('should return a device area by id', async () => {
      mockDeviceAreaService.findOne.mockResolvedValue(mockDeviceArea);

      const result = await controller.findOne(mockDeviceArea.id);

      expect(deviceAreaService.findOne).toHaveBeenCalledWith(mockDeviceArea.id);
      expect(result).toEqual(mockDeviceArea);
    });

    it('should throw NotFoundException if area not found', async () => {
      mockDeviceAreaService.findOne.mockRejectedValue(new NotFoundException());

      await expect(controller.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should remove a device area successfully', async () => {
      mockDeviceAreaService.remove.mockResolvedValue(undefined);

      await controller.remove(mockDeviceArea.id);

      expect(deviceAreaService.remove).toHaveBeenCalledWith(mockDeviceArea.id);
    });

    it('should throw NotFoundException if area not found', async () => {
      mockDeviceAreaService.remove.mockRejectedValue(new NotFoundException());

      await expect(controller.remove('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getHierarchy', () => {
    it('should return area hierarchy', async () => {
      const hierarchyData = [mockDeviceArea];
      mockDeviceAreaService.findHierarchy.mockResolvedValue(hierarchyData);

      const result = await controller.getHierarchy(mockDeviceArea.id);

      expect(deviceAreaService.findHierarchy).toHaveBeenCalledWith(
        mockDeviceArea.id,
      );
      expect(result).toEqual(hierarchyData);
    });
  });

  describe('getChildren', () => {
    it('should return child areas', async () => {
      const childAreas = [
        {
          ...mockDeviceArea,
          id: 'child-area-1',
          parent_area_id: mockDeviceArea.id,
        },
      ];
      mockDeviceAreaService.findChildren.mockResolvedValue(childAreas);

      const result = await controller.getChildren(mockDeviceArea.id);

      expect(deviceAreaService.findChildren).toHaveBeenCalledWith(
        mockDeviceArea.id,
      );
      expect(result).toEqual(childAreas);
    });

    it('should return empty array if no children', async () => {
      mockDeviceAreaService.findChildren.mockResolvedValue([]);

      const result = await controller.getChildren(mockDeviceArea.id);

      expect(deviceAreaService.findChildren).toHaveBeenCalledWith(
        mockDeviceArea.id,
      );
      expect(result).toEqual([]);
    });
  });

  describe('getAreaWithDevices', () => {
    it('should return area with all devices', async () => {
      const areaWithDevices: DeviceAreaWithDevicesResponseDto = {
        id: mockDeviceArea.id,
        area_name: mockDeviceArea.area_name,
        description: mockDeviceArea.description,
        parent_area_id: mockDeviceArea.parent_area_id,
        hierarchy_path: mockDeviceArea.hierarchy_path,
        sequence_index: mockDeviceArea.sequence_index,
        is_active: mockDeviceArea.is_active,
        created_at: mockDeviceArea.created_at,
        updated_at: mockDeviceArea.updated_at,
        encoding_devices: [],
        cameras: [],
      };

      mockDeviceAreaService.getAreaWithDevices.mockResolvedValue(
        areaWithDevices,
      );

      const result = await controller.getAreaWithDevices(mockDeviceArea.id);

      expect(deviceAreaService.getAreaWithDevices).toHaveBeenCalledWith(
        mockDeviceArea.id,
      );
      expect(result).toEqual(areaWithDevices);
    });
  });

  describe('bulkAssignDevices', () => {
    it('should bulk assign devices to area successfully', async () => {
      const bulkAssignDto: BulkAssignDevicesDto = {
        encoding_device_ids: ['device-1', 'device-2'],
        camera_ids: ['camera-1', 'camera-2'],
      };

      const expectedResult: DeviceAreaWithDevicesResponseDto = {
        id: mockDeviceArea.id,
        area_name: mockDeviceArea.area_name,
        description: mockDeviceArea.description,
        parent_area_id: mockDeviceArea.parent_area_id,
        hierarchy_path: mockDeviceArea.hierarchy_path,
        sequence_index: mockDeviceArea.sequence_index,
        is_active: mockDeviceArea.is_active,
        created_at: mockDeviceArea.created_at,
        updated_at: mockDeviceArea.updated_at,
        encoding_devices: [],
        cameras: [],
      };

      mockDeviceAreaService.bulkAssignDevices.mockResolvedValue(expectedResult);

      const result = await controller.bulkAssignDevices(
        mockDeviceArea.id,
        bulkAssignDto,
      );

      expect(deviceAreaService.bulkAssignDevices).toHaveBeenCalledWith(
        mockDeviceArea.id,
        bulkAssignDto,
      );
      expect(result).toEqual(expectedResult);
    });

    it('should handle bulk assign with only encoding devices', async () => {
      const bulkAssignDto: BulkAssignDevicesDto = {
        encoding_device_ids: ['device-1'],
      };

      const expectedResult: DeviceAreaWithDevicesResponseDto = {
        id: mockDeviceArea.id,
        area_name: mockDeviceArea.area_name,
        description: mockDeviceArea.description,
        parent_area_id: mockDeviceArea.parent_area_id,
        hierarchy_path: mockDeviceArea.hierarchy_path,
        sequence_index: mockDeviceArea.sequence_index,
        is_active: mockDeviceArea.is_active,
        created_at: mockDeviceArea.created_at,
        updated_at: mockDeviceArea.updated_at,
        encoding_devices: [],
        cameras: [],
      };

      mockDeviceAreaService.bulkAssignDevices.mockResolvedValue(expectedResult);

      const result = await controller.bulkAssignDevices(
        mockDeviceArea.id,
        bulkAssignDto,
      );

      expect(deviceAreaService.bulkAssignDevices).toHaveBeenCalledWith(
        mockDeviceArea.id,
        bulkAssignDto,
      );
      expect(result).toEqual(expectedResult);
    });

    it('should handle bulk assign with only cameras', async () => {
      const bulkAssignDto: BulkAssignDevicesDto = {
        camera_ids: ['camera-1'],
      };

      const expectedResult: DeviceAreaWithDevicesResponseDto = {
        id: mockDeviceArea.id,
        area_name: mockDeviceArea.area_name,
        description: mockDeviceArea.description,
        parent_area_id: mockDeviceArea.parent_area_id,
        hierarchy_path: mockDeviceArea.hierarchy_path,
        sequence_index: mockDeviceArea.sequence_index,
        is_active: mockDeviceArea.is_active,
        created_at: mockDeviceArea.created_at,
        updated_at: mockDeviceArea.updated_at,
        encoding_devices: [],
        cameras: [],
      };

      mockDeviceAreaService.bulkAssignDevices.mockResolvedValue(expectedResult);

      const result = await controller.bulkAssignDevices(
        mockDeviceArea.id,
        bulkAssignDto,
      );

      expect(deviceAreaService.bulkAssignDevices).toHaveBeenCalledWith(
        mockDeviceArea.id,
        bulkAssignDto,
      );
      expect(result).toEqual(expectedResult);
    });
  });

  describe('getDeviceAreas', () => {
    it('should return device areas by device id', async () => {
      const deviceId = 'device-uuid-1';
      const expectedSyncs = [mockDeviceAreaSync];

      mockAreaSyncService.findByDeviceId.mockResolvedValue(expectedSyncs);

      const result = await controller.getDeviceAreas(deviceId);

      expect(areaSyncService.findByDeviceId).toHaveBeenCalledWith(deviceId);
      expect(result).toEqual(expectedSyncs);
    });

    it('should return empty array if no device areas found', async () => {
      const deviceId = 'device-uuid-2';
      mockAreaSyncService.findByDeviceId.mockResolvedValue([]);

      const result = await controller.getDeviceAreas(deviceId);

      expect(areaSyncService.findByDeviceId).toHaveBeenCalledWith(deviceId);
      expect(result).toEqual([]);
    });
  });

  describe('getSyncStatus', () => {
    it('should return sync status for device', async () => {
      const deviceId = 'device-uuid-1';
      const syncStatus = {
        device_id: deviceId,
        sync_count: 1,
        last_sync: new Date(),
        success_count: 1,
        error_count: 0,
      };

      mockAreaSyncService.getSyncStatus.mockResolvedValue(syncStatus);

      const result = await controller.getSyncStatus(deviceId);

      expect(areaSyncService.getSyncStatus).toHaveBeenCalledWith(deviceId);
      expect(result).toEqual(syncStatus);
    });
  });

  describe('retrySync', () => {
    it('should retry failed sync for device', async () => {
      const deviceId = 'device-uuid-1';
      const retryResult = {
        success: true,
        message: 'Sync retry completed successfully',
      };

      mockAreaSyncService.retryFailedSync.mockResolvedValue(retryResult);

      const result = await controller.retrySync(deviceId);

      expect(areaSyncService.retryFailedSync).toHaveBeenCalledWith(deviceId);
      expect(result).toEqual(retryResult);
    });

    it('should handle retry failure', async () => {
      const deviceId = 'device-uuid-1';
      const retryResult = {
        success: false,
        message: 'Sync retry failed',
      };

      mockAreaSyncService.retryFailedSync.mockResolvedValue(retryResult);

      const result = await controller.retrySync(deviceId);

      expect(areaSyncService.retryFailedSync).toHaveBeenCalledWith(deviceId);
      expect(result).toEqual(retryResult);
    });
  });
});
