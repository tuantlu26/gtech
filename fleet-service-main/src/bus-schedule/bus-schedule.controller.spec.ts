import { Test, TestingModule } from '@nestjs/testing';
import { BusScheduleController } from './bus-schedule.controller';
import { BusScheduleService } from './bus-schedule.service';
import { CreateBulkBusScheduleDto } from './dto/create-bulk-bus-schedule.dto';
import { ScheduleStatus } from './entities/bus-schedule.entity';
import { SearchBusScheduleDto } from './dto/search-bus-schedule.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { BusType } from '../bus/entities/bus.entity';

describe('BusScheduleController', () => {
  let controller: BusScheduleController;
  let service: BusScheduleService;

  const mockBusScheduleService = {
    create: jest.fn(),
    createBulk: jest.fn(),
    findAll: jest.fn(),
    findAllByBusId: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    searchByPlaceIds: jest.fn(),
    searchByPlaceIdsForUser: jest.fn(),
    findActiveSchedules: jest.fn(),
    findByDayOfWeek: jest.fn(),
    findByMultipleDays: jest.fn(),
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

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('search', () => {
    const baseSearchDto: SearchBusScheduleDto = {
      fromPlaceId: 1,
      toPlaceId: 2,
      departureDate: '2024-08-15',
      numTickets: 2,
    };

    it('should call busScheduleService.searchByPlaceIds when no user is authenticated', async () => {
      const expectedResult = [];
      mockBusScheduleService.searchByPlaceIds.mockResolvedValue(expectedResult);

      const mockRequest = { user: null };
      const result = await controller.search(baseSearchDto, mockRequest);

      expect(service.searchByPlaceIds).toHaveBeenCalledWith(baseSearchDto);
      expect(result).toBe(expectedResult);
    });

    it('should call busScheduleService.searchByPlaceIdsForUser when user is authenticated', async () => {
      const expectedResult = [];
      mockBusScheduleService.searchByPlaceIdsForUser.mockResolvedValue(
        expectedResult,
      );

      const mockRequest = { user: { id: 'user-1', role: 'RETAILER' } };
      const result = await controller.search(baseSearchDto, mockRequest);

      expect(service.searchByPlaceIdsForUser).toHaveBeenCalledWith(
        baseSearchDto,
        'user-1',
        'RETAILER',
      );
      expect(result).toBe(expectedResult);
    });

    describe('bus type filtering', () => {
      it('should handle single bus type filter', async () => {
        const searchWithBusType = {
          ...baseSearchDto,
          busTypes: [BusType.CHAIR],
        };
        const expectedResult = [];
        mockBusScheduleService.searchByPlaceIds.mockResolvedValue(
          expectedResult,
        );

        const mockRequest = { user: null };
        const result = await controller.search(searchWithBusType, mockRequest);

        expect(service.searchByPlaceIds).toHaveBeenCalledWith(
          searchWithBusType,
        );
        expect(result).toBe(expectedResult);
      });

      it('should handle multiple bus type filters', async () => {
        const searchWithBusTypes = {
          ...baseSearchDto,
          busTypes: [BusType.CHAIR, BusType.LIMOUSINE],
        };
        const expectedResult = [];
        mockBusScheduleService.searchByPlaceIds.mockResolvedValue(
          expectedResult,
        );

        const mockRequest = { user: null };
        const result = await controller.search(searchWithBusTypes, mockRequest);

        expect(service.searchByPlaceIds).toHaveBeenCalledWith(
          searchWithBusTypes,
        );
        expect(result).toBe(expectedResult);
      });

      it('should handle all bus type filters', async () => {
        const searchWithAllBusTypes = {
          ...baseSearchDto,
          busTypes: [BusType.CHAIR, BusType.LIMOUSINE, BusType.BED],
        };
        const expectedResult = [];
        mockBusScheduleService.searchByPlaceIds.mockResolvedValue(
          expectedResult,
        );

        const mockRequest = { user: null };
        const result = await controller.search(
          searchWithAllBusTypes,
          mockRequest,
        );

        expect(service.searchByPlaceIds).toHaveBeenCalledWith(
          searchWithAllBusTypes,
        );
        expect(result).toBe(expectedResult);
      });

      it('should handle empty bus types array', async () => {
        const searchWithEmptyBusTypes = {
          ...baseSearchDto,
          busTypes: [],
        };
        const expectedResult = [];
        mockBusScheduleService.searchByPlaceIds.mockResolvedValue(
          expectedResult,
        );

        const mockRequest = { user: null };
        const result = await controller.search(
          searchWithEmptyBusTypes,
          mockRequest,
        );

        expect(service.searchByPlaceIds).toHaveBeenCalledWith(
          searchWithEmptyBusTypes,
        );
        expect(result).toBe(expectedResult);
      });

      it('should handle undefined bus types', async () => {
        const searchWithUndefinedBusTypes = {
          ...baseSearchDto,
          busTypes: undefined,
        };
        const expectedResult = [];
        mockBusScheduleService.searchByPlaceIds.mockResolvedValue(
          expectedResult,
        );

        const mockRequest = { user: null };
        const result = await controller.search(
          searchWithUndefinedBusTypes,
          mockRequest,
        );

        expect(service.searchByPlaceIds).toHaveBeenCalledWith(
          searchWithUndefinedBusTypes,
        );
        expect(result).toBe(expectedResult);
      });

      it('should handle bus type filtering with authenticated user', async () => {
        const searchWithBusTypes = {
          ...baseSearchDto,
          busTypes: [BusType.LIMOUSINE],
        };
        const expectedResult = [];
        mockBusScheduleService.searchByPlaceIdsForUser.mockResolvedValue(
          expectedResult,
        );

        const mockRequest = { user: { id: 'user-1', role: 'RETAILER' } };
        const result = await controller.search(searchWithBusTypes, mockRequest);

        expect(service.searchByPlaceIdsForUser).toHaveBeenCalledWith(
          searchWithBusTypes,
          'user-1',
          'RETAILER',
        );
        expect(result).toBe(expectedResult);
      });
    });
  });

  it('should have a test endpoint', () => {
    const result = controller.test();
    expect(result).toHaveProperty('message');
    expect(result).toHaveProperty('timestamp');
    expect(result).toHaveProperty('service', 'fleet-service');
    expect(result).toHaveProperty('endpoints');
    expect(Array.isArray(result.endpoints)).toBe(true);
  });

  describe('findAll', () => {
    it('should call service.findAll when no busId provided', () => {
      controller.findAll(undefined, true);
      expect(service.findAll).toHaveBeenCalledWith(true);
    });

    it('should call service.findAllByBusId when busId provided', () => {
      const busId = 'test-bus-id';
      controller.findAll(busId, true);
      expect(service.findAllByBusId).toHaveBeenCalledWith(busId, true);
    });
  });

  describe('createBulk', () => {
    const mockBulkScheduleDto: CreateBulkBusScheduleDto = {
      bus_id: 'test-bus-id',
      departure_place_id: 24,
      departure_time: '08:00:00',
      arrival_time: '12:00:00',
      days_of_week: [1, 2, 3, 4, 5],
      price: 150000,
      available_seats: 45,
      status: ScheduleStatus.ACTIVE,
      notes: 'Weekly morning schedule',
    };

    const mockCreatedSchedules = [
      { id: '1', day_of_week: 1, ...mockBulkScheduleDto },
      { id: '2', day_of_week: 2, ...mockBulkScheduleDto },
      { id: '3', day_of_week: 3, ...mockBulkScheduleDto },
      { id: '4', day_of_week: 4, ...mockBulkScheduleDto },
      { id: '5', day_of_week: 5, ...mockBulkScheduleDto },
    ];

    it('should call service.createBulk with correct parameters', async () => {
      mockBusScheduleService.createBulk.mockResolvedValue(mockCreatedSchedules);

      const result = await controller.createBulk(mockBulkScheduleDto);

      expect(service.createBulk).toHaveBeenCalledWith(mockBulkScheduleDto);
      expect(result).toBe(mockCreatedSchedules);
    });

    it('should handle weekday schedule creation', async () => {
      const weekdayDto = {
        ...mockBulkScheduleDto,
        days_of_week: [1, 2, 3, 4, 5],
      };
      const expectedWeekdaySchedules = [
        { id: '1', day_of_week: 1, ...weekdayDto },
        { id: '2', day_of_week: 2, ...weekdayDto },
        { id: '3', day_of_week: 3, ...weekdayDto },
        { id: '4', day_of_week: 4, ...weekdayDto },
        { id: '5', day_of_week: 5, ...weekdayDto },
      ];

      mockBusScheduleService.createBulk.mockResolvedValue(
        expectedWeekdaySchedules,
      );

      const result = await controller.createBulk(weekdayDto);

      expect(service.createBulk).toHaveBeenCalledWith(weekdayDto);
      expect(result).toBe(expectedWeekdaySchedules);
    });

    it('should handle whole week schedule creation', async () => {
      const wholeWeekDto = {
        ...mockBulkScheduleDto,
        days_of_week: [0, 1, 2, 3, 4, 5, 6],
      };
      const expectedWholeWeekSchedules = [
        { id: '1', day_of_week: 0, ...wholeWeekDto },
        { id: '2', day_of_week: 1, ...wholeWeekDto },
        { id: '3', day_of_week: 2, ...wholeWeekDto },
        { id: '4', day_of_week: 3, ...wholeWeekDto },
        { id: '5', day_of_week: 4, ...wholeWeekDto },
        { id: '6', day_of_week: 5, ...wholeWeekDto },
        { id: '7', day_of_week: 6, ...wholeWeekDto },
      ];

      mockBusScheduleService.createBulk.mockResolvedValue(
        expectedWholeWeekSchedules,
      );

      const result = await controller.createBulk(wholeWeekDto);

      expect(service.createBulk).toHaveBeenCalledWith(wholeWeekDto);
      expect(result).toBe(expectedWholeWeekSchedules);
    });

    it('should handle weekend schedule creation', async () => {
      const weekendDto = {
        ...mockBulkScheduleDto,
        days_of_week: [0, 6],
      };
      const expectedWeekendSchedules = [
        { id: '1', day_of_week: 0, ...weekendDto },
        { id: '2', day_of_week: 6, ...weekendDto },
      ];

      mockBusScheduleService.createBulk.mockResolvedValue(
        expectedWeekendSchedules,
      );

      const result = await controller.createBulk(weekendDto);

      expect(service.createBulk).toHaveBeenCalledWith(weekendDto);
      expect(result).toBe(expectedWeekendSchedules);
    });

    it('should call service.findByMultipleDays with parsed days', () => {
      const mockSchedules = [
        { id: '1', day_of_week: 1 },
        { id: '2', day_of_week: 2 },
        { id: '3', day_of_week: 5 },
      ];
      const daysOfWeekString = '1,2,5';
      const expectedParsedDays = [1, 2, 5];

      mockBusScheduleService.findByMultipleDays.mockReturnValue(mockSchedules);

      const result = controller.findByMultipleDays(daysOfWeekString, true);

      expect(service.findByMultipleDays).toHaveBeenCalledWith(
        expectedParsedDays,
        true,
      );
      expect(result).toBe(mockSchedules);
    });

    it('should handle weekdays query', () => {
      const mockWeekdaySchedules = [
        { id: '1', day_of_week: 1 },
        { id: '2', day_of_week: 2 },
        { id: '3', day_of_week: 3 },
        { id: '4', day_of_week: 4 },
        { id: '5', day_of_week: 5 },
      ];
      const weekdaysString = '1,2,3,4,5';
      const expectedWeekdays = [1, 2, 3, 4, 5];

      mockBusScheduleService.findByMultipleDays.mockReturnValue(
        mockWeekdaySchedules,
      );

      const result = controller.findByMultipleDays(weekdaysString, true);

      expect(service.findByMultipleDays).toHaveBeenCalledWith(
        expectedWeekdays,
        true,
      );
      expect(result).toBe(mockWeekdaySchedules);
    });

    it('should handle weekend query', () => {
      const mockWeekendSchedules = [
        { id: '1', day_of_week: 0 },
        { id: '2', day_of_week: 6 },
      ];
      const weekendString = '0,6';
      const expectedWeekend = [0, 6];

      mockBusScheduleService.findByMultipleDays.mockReturnValue(
        mockWeekendSchedules,
      );

      const result = controller.findByMultipleDays(weekendString, true);

      expect(service.findByMultipleDays).toHaveBeenCalledWith(
        expectedWeekend,
        true,
      );
      expect(result).toBe(mockWeekendSchedules);
    });

    it('should filter out invalid day values', () => {
      const mockSchedules = [{ id: '1', day_of_week: 1 }];
      const invalidDaysString = '1,invalid,7,-1,2';
      const expectedValidDays = [1, 2]; // Only 1 and 2 are valid (0-6)

      mockBusScheduleService.findByMultipleDays.mockReturnValue(mockSchedules);

      const result = controller.findByMultipleDays(invalidDaysString, true);

      expect(service.findByMultipleDays).toHaveBeenCalledWith(
        expectedValidDays,
        true,
      );
      expect(result).toBe(mockSchedules);
    });

    it('should handle empty string input', () => {
      const mockSchedules = [];
      const emptyString = '';
      const expectedEmptyArray = [];

      mockBusScheduleService.findByMultipleDays.mockReturnValue(mockSchedules);

      const result = controller.findByMultipleDays(emptyString, true);

      expect(service.findByMultipleDays).toHaveBeenCalledWith(
        expectedEmptyArray,
        true,
      );
      expect(result).toBe(mockSchedules);
    });

    it('should handle spaces in day string', () => {
      const mockSchedules = [
        { id: '1', day_of_week: 1 },
        { id: '3', day_of_week: 3 },
      ];
      const spacedDaysString = ' 1, 3 ';
      const expectedTrimmedDays = [1, 3];

      mockBusScheduleService.findByMultipleDays.mockReturnValue(mockSchedules);

      const result = controller.findByMultipleDays(spacedDaysString, true);

      expect(service.findByMultipleDays).toHaveBeenCalledWith(
        expectedTrimmedDays,
        true,
      );
      expect(result).toBe(mockSchedules);
    });
  });
});
