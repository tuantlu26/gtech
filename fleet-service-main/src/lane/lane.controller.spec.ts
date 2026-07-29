import { Test, TestingModule } from '@nestjs/testing';
import { LaneController } from './lane.controller';
import { LaneService } from './lane.service';
import { Lane, LaneType } from './entities/lane.entity';
import { CreateLaneDto } from './dto/create-lane.dto';
import { UpdateLaneDto } from './dto/update-lane.dto';
import { LaneQueryDto } from './dto/lane-query.dto';

describe('LaneController', () => {
  let controller: LaneController;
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

  const mockLaneService = {
    createLane: jest.fn(),
    findAllLanes: jest.fn(),
    findLaneById: jest.fn(),
    updateLane: jest.fn(),
    deleteLane: jest.fn(),
    toggleLaneStatus: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LaneController],
      providers: [
        {
          provide: LaneService,
          useValue: mockLaneService,
        },
      ],
    }).compile();

    controller = module.get<LaneController>(LaneController);
    service = module.get<LaneService>(LaneService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createLane', () => {
    it('should create a lane', async () => {
      const createLaneDto: CreateLaneDto = {
        name: 'Test Lane',
        code: 'L001',
        computerMachine: 'Computer-01',
        type: LaneType.ENTRY,
      };

      mockLaneService.createLane.mockResolvedValue(mockLane);

      const result = await controller.createLane(createLaneDto);

      expect(service.createLane).toHaveBeenCalledWith(createLaneDto);
      expect(result).toEqual(mockLane);
    });
  });

  describe('findAllLanes', () => {
    it('should return paginated lanes', async () => {
      const queryDto: LaneQueryDto = {
        search: 'Test',
        limit: 10,
        page: 1,
      };

      const mockResponse = {
        lanes: [mockLane],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      mockLaneService.findAllLanes.mockResolvedValue(mockResponse);

      const result = await controller.findAllLanes(queryDto);

      expect(service.findAllLanes).toHaveBeenCalledWith(queryDto);
      expect(result).toEqual(mockResponse);
    });
  });

  describe('findLaneById', () => {
    it('should return a lane by id', async () => {
      mockLaneService.findLaneById.mockResolvedValue(mockLane);

      const result = await controller.findLaneById(mockLane.id);

      expect(service.findLaneById).toHaveBeenCalledWith(mockLane.id);
      expect(result).toEqual(mockLane);
    });
  });

  describe('updateLane', () => {
    it('should update a lane', async () => {
      const updateLaneDto: UpdateLaneDto = {
        name: 'Updated Lane',
      };
      const updatedLane = { ...mockLane, ...updateLaneDto };

      mockLaneService.updateLane.mockResolvedValue(updatedLane);

      const result = await controller.updateLane(mockLane.id, updateLaneDto);

      expect(service.updateLane).toHaveBeenCalledWith(
        mockLane.id,
        updateLaneDto,
      );
      expect(result).toEqual(updatedLane);
    });
  });

  describe('deleteLane', () => {
    it('should delete a lane', async () => {
      mockLaneService.deleteLane.mockResolvedValue(undefined);

      await controller.deleteLane(mockLane.id);

      expect(service.deleteLane).toHaveBeenCalledWith(mockLane.id);
    });
  });

  describe('toggleLaneStatus', () => {
    it('should toggle lane status', async () => {
      const toggledLane = { ...mockLane, isActive: false };
      mockLaneService.toggleLaneStatus.mockResolvedValue(toggledLane);

      const result = await controller.toggleLaneStatus(mockLane.id);

      expect(service.toggleLaneStatus).toHaveBeenCalledWith(mockLane.id);
      expect(result).toEqual(toggledLane);
    });
  });

  describe('testLaneService', () => {
    it('should return test message', async () => {
      const result = await controller.testLaneService();

      expect(result).toHaveProperty('message', 'Lane service is working');
      expect(result).toHaveProperty('timestamp');
      expect(typeof result.timestamp).toBe('string');
    });
  });
});
