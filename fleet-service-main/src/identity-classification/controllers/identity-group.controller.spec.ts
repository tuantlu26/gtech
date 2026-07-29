import { Test, TestingModule } from '@nestjs/testing';
import { IdentityGroupController } from './identity-group.controller';
import { IdentityGroupService } from '../services/identity-group.service';
import { CreateIdentityGroupDto } from '../dto/create-identity-group.dto';
import { UpdateIdentityGroupDto } from '../dto/update-identity-group.dto';
import {
  IdentityGroupType,
  VehicleType,
  PlateComparisonLevel,
  ComparisonMethod,
  AutoRecognitionTiming,
} from '../entities/identity-group.entity';

describe('IdentityGroupController', () => {
  let controller: IdentityGroupController;
  let service: IdentityGroupService;

  const mockIdentityGroupService = {
    createIdentityGroup: jest.fn(),
    findAllIdentityGroups: jest.fn(),
    findIdentityGroupById: jest.fn(),
    updateIdentityGroup: jest.fn(),
    deleteIdentityGroup: jest.fn(),
    permanentDeleteIdentityGroup: jest.fn(),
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
      controllers: [IdentityGroupController],
      providers: [
        {
          provide: IdentityGroupService,
          useValue: mockIdentityGroupService,
        },
      ],
    }).compile();

    controller = module.get<IdentityGroupController>(IdentityGroupController);
    service = module.get<IdentityGroupService>(IdentityGroupService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createIdentityGroup', () => {
    it('should create a new identity group', async () => {
      const createDto: CreateIdentityGroupDto = {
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

      mockIdentityGroupService.createIdentityGroup.mockResolvedValue(
        mockIdentityGroup,
      );

      const result = await controller.createIdentityGroup(createDto);

      expect(service.createIdentityGroup).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockIdentityGroup);
    });

    it('should create identity group with minimal required fields', async () => {
      const createDto: CreateIdentityGroupDto = {
        code: 'MOTO_DAILY_001',
        group_name: 'Motorcycle Daily',
        type: IdentityGroupType.DAILY,
        vehicle_type: VehicleType.MOTORCYCLE,
        plate_comparison_level: PlateComparisonLevel.APPROXIMATE,
        comparison_method: ComparisonMethod.ENTRY_PLATE_ONLY,
      };

      const expectedGroup = {
        ...mockIdentityGroup,
        code: 'MOTO_DAILY_001',
        group_name: 'Motorcycle Daily',
        type: IdentityGroupType.DAILY,
        vehicle_type: VehicleType.MOTORCYCLE,
        plate_comparison_level: PlateComparisonLevel.APPROXIMATE,
        comparison_method: ComparisonMethod.ENTRY_PLATE_ONLY,
        auto_recognition_timing: undefined,
      };

      mockIdentityGroupService.createIdentityGroup.mockResolvedValue(
        expectedGroup,
      );

      const result = await controller.createIdentityGroup(createDto);

      expect(service.createIdentityGroup).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(expectedGroup);
    });
  });

  describe('findAllIdentityGroups', () => {
    it('should return all identity groups', async () => {
      const groups = [mockIdentityGroup];

      mockIdentityGroupService.findAllIdentityGroups.mockResolvedValue(groups);

      const result = await controller.findAllIdentityGroups();

      expect(service.findAllIdentityGroups).toHaveBeenCalled();
      expect(result).toEqual(groups);
    });
  });

  describe('findIdentityGroupById', () => {
    it('should return a specific identity group', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';

      mockIdentityGroupService.findIdentityGroupById.mockResolvedValue(
        mockIdentityGroup,
      );

      const result = await controller.findIdentityGroupById(id);

      expect(service.findIdentityGroupById).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockIdentityGroup);
    });
  });

  describe('updateIdentityGroup', () => {
    it('should update an identity group with all fields', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';
      const updateDto: UpdateIdentityGroupDto = {
        code: 'CAR_MONTHLY_002',
        group_name: 'Updated Drivers',
        description: 'Updated description',
        type: IdentityGroupType.VIP,
        vehicle_type: VehicleType.CAR,
        plate_comparison_level: PlateComparisonLevel.EXACT,
        comparison_method: ComparisonMethod.VEHICLE_PLATE_ONLY,
        auto_recognition_timing: [AutoRecognitionTiming.WHEN_ENTERING],
        is_active: false,
      };

      const updatedGroup = {
        ...mockIdentityGroup,
        ...updateDto,
      };

      mockIdentityGroupService.updateIdentityGroup.mockResolvedValue(
        updatedGroup,
      );

      const result = await controller.updateIdentityGroup(id, updateDto);

      expect(service.updateIdentityGroup).toHaveBeenCalledWith(id, updateDto);
      expect(result).toEqual(updatedGroup);
    });

    it('should update identity group with partial fields', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';
      const updateDto: UpdateIdentityGroupDto = {
        group_name: 'Updated Drivers',
        plate_comparison_level: PlateComparisonLevel.APPROXIMATE,
      };

      const updatedGroup = {
        ...mockIdentityGroup,
        ...updateDto,
      };

      mockIdentityGroupService.updateIdentityGroup.mockResolvedValue(
        updatedGroup,
      );

      const result = await controller.updateIdentityGroup(id, updateDto);

      expect(service.updateIdentityGroup).toHaveBeenCalledWith(id, updateDto);
      expect(result).toEqual(updatedGroup);
    });
  });

  describe('deleteIdentityGroup', () => {
    it('should soft delete an identity group', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';

      mockIdentityGroupService.deleteIdentityGroup.mockResolvedValue(undefined);

      await controller.deleteIdentityGroup(id);

      expect(service.deleteIdentityGroup).toHaveBeenCalledWith(id);
    });
  });

  describe('permanentDeleteIdentityGroup', () => {
    it('should permanently delete an identity group', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';

      mockIdentityGroupService.permanentDeleteIdentityGroup.mockResolvedValue(
        undefined,
      );

      await controller.permanentDeleteIdentityGroup(id);

      expect(service.permanentDeleteIdentityGroup).toHaveBeenCalledWith(id);
    });
  });

  describe('adminTest', () => {
    it('should return test information', () => {
      const result = controller.adminTest();

      expect(result.message).toBe('Identity Groups module is working');
      expect(result.service).toBe('fleet-service');
      expect(result.endpoints).toHaveLength(6);
    });
  });
});
