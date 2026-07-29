import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { LaneService } from './lane.service';
import { Lane, LaneType } from './entities/lane.entity';
import { CreateLaneDto } from './dto/create-lane.dto';
import { UpdateLaneDto } from './dto/update-lane.dto';
import { LaneQueryDto } from './dto/lane-query.dto';

describe('LaneService', () => {
  let service: LaneService;

  const mockLane: Lane = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    name: 'Test Lane',
    code: 'L001',
    computerMachine: 'Computer-01',
    type: LaneType.ENTRY,
    blackLicensePlateRule: null,
    autoOpenBarrierRule: null,
    islandLane: null,
    useLoop: false,
    displayLedBoard: false,
    minimumTimeBetweenAccess: null,
    isActive: true,

    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockQueryBuilder = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LaneService,
        {
          provide: getRepositoryToken(Lane),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<LaneService>(LaneService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createLane', () => {
    const createLaneDto: CreateLaneDto = {
      name: 'Test Lane',
      code: 'L001',
      computerMachine: 'Computer-01',
      type: LaneType.ENTRY,
    };

    it('should create a lane successfully', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockLane);
      mockRepository.save.mockResolvedValue(mockLane);

      const result = await service.createLane(createLaneDto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { code: createLaneDto.code },
      });
      expect(mockRepository.create).toHaveBeenCalledWith(createLaneDto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockLane);
      expect(result).toEqual(mockLane);
    });

    it('should throw ConflictException if code already exists', async () => {
      mockRepository.findOne.mockResolvedValue(mockLane);

      await expect(service.createLane(createLaneDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('findAllLanes', () => {
    const queryDto: LaneQueryDto = {
      search: 'Test',
      type: LaneType.ENTRY,
      limit: 10,
      page: 1,
    };

    it('should return paginated lanes', async () => {
      const mockLanes = [mockLane];
      const mockTotal = 1;

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
      mockQueryBuilder.getManyAndCount.mockResolvedValue([
        mockLanes,
        mockTotal,
      ]);

      const result = await service.findAllLanes(queryDto);

      expect(result).toEqual({
        lanes: mockLanes,
        total: mockTotal,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });
  });

  describe('findLaneById', () => {
    it('should return lane if found', async () => {
      mockRepository.findOne.mockResolvedValue(mockLane);

      const result = await service.findLaneById(mockLane.id);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockLane.id },
      });
      expect(result).toEqual(mockLane);
    });

    it('should throw NotFoundException if lane not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findLaneById('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateLane', () => {
    const updateLaneDto: UpdateLaneDto = {
      name: 'Updated Lane',
    };

    it('should update lane successfully', async () => {
      const updatedLane = { ...mockLane, ...updateLaneDto };
      mockRepository.findOne.mockResolvedValue(mockLane);
      mockRepository.save.mockResolvedValue(updatedLane);

      const result = await service.updateLane(mockLane.id, updateLaneDto);

      expect(result).toEqual(updatedLane);
    });

    it('should throw ConflictException if new code already exists', async () => {
      const updateWithCode: UpdateLaneDto = { code: 'L002' };
      const existingLane = { ...mockLane, code: 'L002' };

      mockRepository.findOne
        .mockResolvedValueOnce(mockLane)
        .mockResolvedValueOnce(existingLane);

      await expect(
        service.updateLane(mockLane.id, updateWithCode),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('deleteLane', () => {
    it('should delete lane successfully', async () => {
      mockRepository.findOne.mockResolvedValue(mockLane);
      mockRepository.remove.mockResolvedValue(mockLane);

      await service.deleteLane(mockLane.id);

      expect(mockRepository.remove).toHaveBeenCalledWith(mockLane);
    });
  });

  describe('toggleLaneStatus', () => {
    it('should toggle lane status', async () => {
      const toggledLane = { ...mockLane, isActive: false };
      mockRepository.findOne.mockResolvedValue(mockLane);
      mockRepository.save.mockResolvedValue(toggledLane);

      const result = await service.toggleLaneStatus(mockLane.id);

      expect(result.isActive).toBe(false);
    });
  });
});
