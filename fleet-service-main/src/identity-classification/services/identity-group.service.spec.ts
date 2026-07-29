import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { IdentityGroupService } from './identity-group.service';
import {
  IdentityGroup,
  IdentityGroupType,
  VehicleType,
  PlateComparisonLevel,
  ComparisonMethod,
  AutoRecognitionTiming,
} from '../entities/identity-group.entity';

describe('IdentityGroupService', () => {
  let service: IdentityGroupService;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const mockIdentityGroup = {
    id: '123e4567-e89b-12d3-a456-426614174001',
    code: 'CAR_MONTHLY_001',
    group_name: 'Drivers',
    description: 'All driver-related identity classifications',
    type: IdentityGroupType.MONTHLY,
    vehicle_type: VehicleType.CAR,
    plate_comparison_level: PlateComparisonLevel.EXACT,
    comparison_method: ComparisonMethod.COMPARE_ALL,
    auto_recognition_timing: [
      AutoRecognitionTiming.WHEN_ENTERING,
      AutoRecognitionTiming.WHEN_EXITING,
    ],
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
    classifications: [],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IdentityGroupService,
        {
          provide: getRepositoryToken(IdentityGroup),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<IdentityGroupService>(IdentityGroupService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createIdentityGroup', () => {
    it('should create a new identity group', async () => {
      const createDto = {
        code: 'CAR_MONTHLY_001',
        group_name: 'Drivers',
        description: 'All driver-related identity classifications',
        type: IdentityGroupType.MONTHLY,
        vehicle_type: VehicleType.CAR,
        plate_comparison_level: PlateComparisonLevel.EXACT,
        comparison_method: ComparisonMethod.COMPARE_ALL,
        auto_recognition_timing: [
          AutoRecognitionTiming.WHEN_ENTERING,
          AutoRecognitionTiming.WHEN_EXITING,
        ],
        is_active: true,
      };

      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockIdentityGroup);
      mockRepository.save.mockResolvedValue(mockIdentityGroup);

      const result = await service.createIdentityGroup(createDto);

      expect(mockRepository.findOne).toHaveBeenCalledTimes(2);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { group_name: 'Drivers', is_active: true },
      });
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { code: 'CAR_MONTHLY_001', is_active: true },
      });
      expect(mockRepository.create).toHaveBeenCalledWith(createDto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockIdentityGroup);
      expect(result).toEqual(mockIdentityGroup);
    });

    it('should throw ConflictException if group name already exists', async () => {
      const createDto = {
        code: 'CAR_MONTHLY_001',
        group_name: 'Drivers',
        description: 'All driver-related identity classifications',
        type: IdentityGroupType.MONTHLY,
        vehicle_type: VehicleType.CAR,
        plate_comparison_level: PlateComparisonLevel.EXACT,
        comparison_method: ComparisonMethod.COMPARE_ALL,
      };

      mockRepository.findOne
        .mockResolvedValueOnce(mockIdentityGroup)
        .mockResolvedValueOnce(null);

      await expect(service.createIdentityGroup(createDto)).rejects.toThrow(
        ConflictException,
      );
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { group_name: 'Drivers', is_active: true },
      });
    });
  });

  describe('findIdentityGroupById', () => {
    it('should return identity group by id', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';

      // Reset all previous mocks and set up fresh mock for this test
      mockRepository.findOne.mockReset();
      mockRepository.findOne.mockResolvedValue(mockIdentityGroup);

      const result = await service.findIdentityGroupById(id);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id, is_active: true },
        relations: ['classifications'],
      });
      expect(result).toEqual(mockIdentityGroup);
    });

    it('should throw NotFoundException if not found', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';

      mockRepository.findOne.mockReset();
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findIdentityGroupById(id)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findAllIdentityGroups', () => {
    it('should return all identity groups', async () => {
      const groups = [mockIdentityGroup];

      mockRepository.find.mockResolvedValue(groups);

      const result = await service.findAllIdentityGroups();

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { is_active: true },
        relations: ['classifications'],
        order: { group_name: 'ASC' },
      });
      expect(result).toEqual(groups);
    });
  });

  describe('updateIdentityGroup', () => {
    it('should update identity group with new group name', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';
      const updateDto = {
        group_name: 'Updated Drivers',
        code: 'CAR_MONTHLY_002',
      };

      const updatedGroup = { ...mockIdentityGroup, ...updateDto };

      mockRepository.findOne
        .mockResolvedValueOnce(mockIdentityGroup) // findIdentityGroupById
        .mockResolvedValueOnce(null) // validateUniqueGroupName
        .mockResolvedValueOnce(null); // validateUniqueCode

      mockRepository.save.mockResolvedValue(updatedGroup);

      const result = await service.updateIdentityGroup(id, updateDto);

      expect(mockRepository.save).toHaveBeenCalledWith({
        ...mockIdentityGroup,
        ...updateDto,
      });
      expect(result).toEqual(updatedGroup);
    });

    it('should throw ConflictException if new group name already exists', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';
      const updateDto = {
        group_name: 'Existing Group',
      };

      const existingGroup = {
        ...mockIdentityGroup,
        id: 'different-id',
        group_name: 'Existing Group',
      };

      mockRepository.findOne
        .mockResolvedValueOnce(mockIdentityGroup) // findIdentityGroupById
        .mockResolvedValueOnce(existingGroup); // validateUniqueGroupName

      await expect(service.updateIdentityGroup(id, updateDto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should throw ConflictException if new code already exists', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';
      const updateDto = {
        code: 'EXISTING_CODE',
      };

      const existingGroup = {
        ...mockIdentityGroup,
        id: 'different-id',
        code: 'EXISTING_CODE',
      };

      mockRepository.findOne
        .mockResolvedValueOnce(mockIdentityGroup) // findIdentityGroupById
        .mockResolvedValueOnce(existingGroup); // validateUniqueCode

      await expect(service.updateIdentityGroup(id, updateDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('deleteIdentityGroup', () => {
    it('should soft delete identity group', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';

      mockRepository.findOne.mockResolvedValue(mockIdentityGroup);
      mockRepository.save.mockResolvedValue({
        ...mockIdentityGroup,
        is_active: false,
      });

      await service.deleteIdentityGroup(id);

      expect(mockRepository.save).toHaveBeenCalledWith({
        ...mockIdentityGroup,
        is_active: false,
      });
    });
  });

  describe('permanentDeleteIdentityGroup', () => {
    it('should permanently delete identity group with no classifications', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';

      mockRepository.findOne.mockResolvedValue({
        ...mockIdentityGroup,
        classifications: [],
      });
      mockRepository.remove.mockResolvedValue(undefined);

      await service.permanentDeleteIdentityGroup(id);

      expect(mockRepository.remove).toHaveBeenCalledWith({
        ...mockIdentityGroup,
        classifications: [],
      });
    });

    it('should throw ConflictException if group has classifications', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';

      mockRepository.findOne.mockResolvedValue({
        ...mockIdentityGroup,
        classifications: [{ id: 'classification-1' }],
      });

      await expect(service.permanentDeleteIdentityGroup(id)).rejects.toThrow(
        ConflictException,
      );
    });
  });
});
