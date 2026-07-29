import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DeviceAreaService } from './device-area.service';
import { DeviceArea } from '../entities/device-area.entity';
import { CreateDeviceAreaDto } from '../dto/create-device-area.dto';
import { NotFoundException } from '@nestjs/common';

describe('DeviceAreaService', () => {
  let service: DeviceAreaService;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findByIds: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockArea: DeviceArea = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    area_name: 'Test Area',
    description: 'Test Description',
    parent_area_id: null,
    hierarchy_path: [],
    sequence_index: 0,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
    parent: null,
    children: [],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeviceAreaService,
        {
          provide: getRepositoryToken(DeviceArea),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<DeviceAreaService>(DeviceAreaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a device area successfully', async () => {
      const createDto: CreateDeviceAreaDto = {
        area_name: 'Test Area',
        description: 'Test Description',
      };

      mockRepository.create.mockReturnValue(mockArea);
      mockRepository.save.mockResolvedValue(mockArea);

      const result = await service.create(createDto);

      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createDto,
        hierarchy_path: [],
      });
      expect(mockRepository.save).toHaveBeenCalledWith(mockArea);
      expect(result).toEqual(mockArea);
    });

    it('should create a device area with parent hierarchy', async () => {
      const parentArea = {
        ...mockArea,
        id: 'parent-id',
        hierarchy_path: ['root-id'],
      };
      const createDto: CreateDeviceAreaDto = {
        area_name: 'Child Area',
        parent_area_id: 'parent-id',
      };

      mockRepository.findOne.mockResolvedValue(parentArea);
      mockRepository.create.mockReturnValue(mockArea);
      mockRepository.save.mockResolvedValue(mockArea);

      const result = await service.create(createDto);

      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createDto,
        hierarchy_path: ['root-id', 'parent-id'],
      });
      expect(result).toEqual(mockArea);
    });
  });

  describe('findAll', () => {
    it('should return all active areas', async () => {
      const areas = [mockArea];
      mockRepository.find.mockResolvedValue(areas);

      const result = await service.findAll();

      expect(result).toEqual(areas);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { is_active: true },
        relations: ['children'],
        order: { sequence_index: 'ASC' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a device area when found', async () => {
      mockRepository.findOne.mockResolvedValue(mockArea);

      const result = await service.findOne(
        '123e4567-e89b-12d3-a456-426614174000',
      );

      expect(result).toEqual(mockArea);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '123e4567-e89b-12d3-a456-426614174000', is_active: true },
        relations: ['parent', 'children'],
      });
    });

    it('should throw NotFoundException when area not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findChildren', () => {
    it('should return children of a parent area', async () => {
      const childAreas = [mockArea];
      mockRepository.find.mockResolvedValue(childAreas);

      const result = await service.findChildren('parent-id');

      expect(result).toEqual(childAreas);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { parent_area_id: 'parent-id', is_active: true },
        relations: ['children'],
        order: { sequence_index: 'ASC' },
      });
    });
  });

  describe('getHierarchy', () => {
    it('should return hierarchy for an area', async () => {
      const rootArea = { ...mockArea, id: 'root-id' };
      const parentArea = { ...mockArea, id: 'parent-id' };
      const currentArea = {
        ...mockArea,
        id: 'current-id',
        hierarchy_path: ['root-id', 'parent-id'],
      };

      mockRepository.findOne.mockResolvedValue(currentArea);
      mockRepository.findByIds.mockResolvedValue([rootArea, parentArea]);

      const result = await service.getHierarchy('current-id');

      expect(result).toEqual([rootArea, parentArea]);
    });

    it('should return single area when no hierarchy exists', async () => {
      const areaWithoutHierarchy = { ...mockArea, hierarchy_path: [] };
      mockRepository.findOne.mockResolvedValue(areaWithoutHierarchy);

      const result = await service.getHierarchy(
        '123e4567-e89b-12d3-a456-426614174000',
      );

      expect(result).toEqual([areaWithoutHierarchy]);
    });
  });

  describe('remove', () => {
    it('should deactivate an area successfully', async () => {
      const mockAreaToRemove = { ...mockArea };
      mockRepository.findOne.mockResolvedValue(mockAreaToRemove);
      mockRepository.find.mockResolvedValue([]); // No children
      mockRepository.save.mockResolvedValue({
        ...mockAreaToRemove,
        is_active: false,
      });

      await service.remove('123e4567-e89b-12d3-a456-426614174000');

      expect(mockRepository.save).toHaveBeenCalledWith({
        ...mockAreaToRemove,
        is_active: false,
      });
    });

    it('should recursively delete area and all its children', async () => {
      const parentArea = { ...mockArea, id: 'parent-id' };
      const childArea1 = { ...mockArea, id: 'child-1-id' };
      const childArea2 = { ...mockArea, id: 'child-2-id' };
      const grandchildArea = { ...mockArea, id: 'grandchild-id' };

      // Mock findOne calls for each area
      mockRepository.findOne
        .mockResolvedValueOnce(parentArea) // First call for parent
        .mockResolvedValueOnce(childArea1) // Call for child 1
        .mockResolvedValueOnce(childArea2) // Call for child 2
        .mockResolvedValueOnce(grandchildArea); // Call for grandchild

      // Mock findChildren calls
      mockRepository.find
        .mockResolvedValueOnce([childArea1, childArea2]) // Parent has 2 children
        .mockResolvedValueOnce([grandchildArea]) // Child 1 has 1 grandchild
        .mockResolvedValueOnce([]) // Child 2 has no children
        .mockResolvedValueOnce([]); // Grandchild has no children

      // Mock save for deactivation
      mockRepository.save.mockResolvedValue({ ...mockArea, is_active: false });

      await service.remove('parent-id');

      // Verify that save was called 4 times (for all areas in the hierarchy)
      expect(mockRepository.save).toHaveBeenCalledTimes(4);

      // Verify all areas were deactivated
      expect(mockRepository.save).toHaveBeenCalledWith({
        ...grandchildArea,
        is_active: false,
      });
      expect(mockRepository.save).toHaveBeenCalledWith({
        ...childArea1,
        is_active: false,
      });
      expect(mockRepository.save).toHaveBeenCalledWith({
        ...childArea2,
        is_active: false,
      });
      expect(mockRepository.save).toHaveBeenCalledWith({
        ...parentArea,
        is_active: false,
      });
    });
  });
});
