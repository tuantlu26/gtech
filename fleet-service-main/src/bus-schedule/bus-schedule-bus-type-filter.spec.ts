import { Test, TestingModule } from '@nestjs/testing';
import { BusScheduleController } from './bus-schedule.controller';
import { BusScheduleService } from './bus-schedule.service';
import { SearchBusScheduleDto } from './dto/search-bus-schedule.dto';
import { BusType } from '../bus/entities/bus.entity';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

describe('BusScheduleController - Bus Type Filtering', () => {
  let controller: BusScheduleController;
  let service: BusScheduleService;

  const mockBusScheduleService = {
    searchByPlaceIds: jest.fn(),
    searchByPlaceIdsForUser: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BusScheduleController],
      providers: [
        {
          provide: BusScheduleService,
          useValue: mockBusScheduleService,
        },
        {
          provide: JwtService,
          useValue: {
            verify: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    })
      .overrideGuard('JwtAuthGuard')
      .useValue({ canActivate: () => true })
      .overrideGuard('JwtOrApiKeyGuard')
      .useValue({ canActivate: () => true })
      .overrideGuard('RolesGuard')
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<BusScheduleController>(BusScheduleController);
    service = module.get<BusScheduleService>(BusScheduleService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Bus Type Filtering Tests', () => {
    const baseSearchDto: SearchBusScheduleDto = {
      fromPlaceId: 1,
      toPlaceId: 2,
      departureDate: '2024-08-15',
      numTickets: 2,
    };

    const mockSchedulesWithBusTypes = [
      {
        id: 'schedule-1',
        departure_time: '08:00:00',
        bus: { id: 'bus-1', bus_type: BusType.CHAIR },
        remainingTickets: 20,
      },
      {
        id: 'schedule-2',
        departure_time: '10:00:00',
        bus: { id: 'bus-2', bus_type: BusType.LIMOUSINE },
        remainingTickets: 15,
      },
      {
        id: 'schedule-3',
        departure_time: '12:00:00',
        bus: { id: 'bus-3', bus_type: BusType.BED },
        remainingTickets: 25,
      },
    ];

    it('should pass single bus type filter to service', async () => {
      const searchWithChairType = {
        ...baseSearchDto,
        busTypes: [BusType.CHAIR],
      };

      mockBusScheduleService.searchByPlaceIds.mockResolvedValue(
        mockSchedulesWithBusTypes.filter(
          (schedule) => schedule.bus.bus_type === BusType.CHAIR,
        ),
      );

      const mockRequest = { user: null };
      const result = await controller.search(searchWithChairType, mockRequest);

      expect(service.searchByPlaceIds).toHaveBeenCalledWith(
        searchWithChairType,
      );
      expect(result).toHaveLength(1);
      expect(result[0].bus.bus_type).toBe(BusType.CHAIR);
    });

    it('should pass multiple bus type filters to service', async () => {
      const searchWithMultipleTypes = {
        ...baseSearchDto,
        busTypes: [BusType.CHAIR, BusType.LIMOUSINE],
      };

      mockBusScheduleService.searchByPlaceIds.mockResolvedValue(
        mockSchedulesWithBusTypes.filter(
          (schedule) =>
            schedule.bus.bus_type === BusType.CHAIR ||
            schedule.bus.bus_type === BusType.LIMOUSINE,
        ),
      );

      const mockRequest = { user: null };
      const result = await controller.search(
        searchWithMultipleTypes,
        mockRequest,
      );

      expect(service.searchByPlaceIds).toHaveBeenCalledWith(
        searchWithMultipleTypes,
      );
      expect(result).toHaveLength(2);
      expect(result.map((s) => s.bus.bus_type)).toEqual([
        BusType.CHAIR,
        BusType.LIMOUSINE,
      ]);
    });

    it('should handle all bus types filter', async () => {
      const searchWithAllTypes = {
        ...baseSearchDto,
        busTypes: [BusType.CHAIR, BusType.LIMOUSINE, BusType.BED],
      };

      mockBusScheduleService.searchByPlaceIds.mockResolvedValue(
        mockSchedulesWithBusTypes,
      );

      const mockRequest = { user: null };
      const result = await controller.search(searchWithAllTypes, mockRequest);

      expect(service.searchByPlaceIds).toHaveBeenCalledWith(searchWithAllTypes);
      expect(result).toHaveLength(3);
      expect(result.map((s) => s.bus.bus_type)).toEqual([
        BusType.CHAIR,
        BusType.LIMOUSINE,
        BusType.BED,
      ]);
    });

    it('should handle empty bus types array', async () => {
      const searchWithEmptyTypes = {
        ...baseSearchDto,
        busTypes: [],
      };

      mockBusScheduleService.searchByPlaceIds.mockResolvedValue(
        mockSchedulesWithBusTypes,
      );

      const mockRequest = { user: null };
      const result = await controller.search(searchWithEmptyTypes, mockRequest);

      expect(service.searchByPlaceIds).toHaveBeenCalledWith(
        searchWithEmptyTypes,
      );
      expect(result).toHaveLength(3);
    });

    it('should handle undefined bus types', async () => {
      const searchWithUndefinedTypes = {
        ...baseSearchDto,
        busTypes: undefined,
      };

      mockBusScheduleService.searchByPlaceIds.mockResolvedValue(
        mockSchedulesWithBusTypes,
      );

      const mockRequest = { user: null };
      const result = await controller.search(
        searchWithUndefinedTypes,
        mockRequest,
      );

      expect(service.searchByPlaceIds).toHaveBeenCalledWith(
        searchWithUndefinedTypes,
      );
      expect(result).toHaveLength(3);
    });

    it('should handle bus type filtering with authenticated user', async () => {
      const searchWithLimousineType = {
        ...baseSearchDto,
        busTypes: [BusType.LIMOUSINE],
      };

      mockBusScheduleService.searchByPlaceIdsForUser.mockResolvedValue(
        mockSchedulesWithBusTypes.filter(
          (schedule) => schedule.bus.bus_type === BusType.LIMOUSINE,
        ),
      );

      const mockRequest = { user: { id: 'user-1', role: 'RETAILER' } };
      const result = await controller.search(
        searchWithLimousineType,
        mockRequest,
      );

      expect(service.searchByPlaceIdsForUser).toHaveBeenCalledWith(
        searchWithLimousineType,
        'user-1',
        'RETAILER',
      );
      expect(result).toHaveLength(1);
      expect(result[0].bus.bus_type).toBe(BusType.LIMOUSINE);
    });

    it('should handle bed type filtering', async () => {
      const searchWithBedType = {
        ...baseSearchDto,
        busTypes: [BusType.BED],
      };

      mockBusScheduleService.searchByPlaceIds.mockResolvedValue(
        mockSchedulesWithBusTypes.filter(
          (schedule) => schedule.bus.bus_type === BusType.BED,
        ),
      );

      const mockRequest = { user: null };
      const result = await controller.search(searchWithBedType, mockRequest);

      expect(service.searchByPlaceIds).toHaveBeenCalledWith(searchWithBedType);
      expect(result).toHaveLength(1);
      expect(result[0].bus.bus_type).toBe(BusType.BED);
    });
  });
});
