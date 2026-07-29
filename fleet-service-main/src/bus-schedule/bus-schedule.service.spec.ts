import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { BusScheduleService } from './bus-schedule.service';
import { BusSchedule, ScheduleStatus } from './entities/bus-schedule.entity';
import { Bus, BusType } from '../bus/entities/bus.entity';
import { FleetTicket } from '../ticket/entities/fleet-ticket.entity';
import { CreateBulkBusScheduleDto } from './dto/create-bulk-bus-schedule.dto';
import { SearchBusScheduleDto } from './dto/search-bus-schedule.dto';
import * as dayjs from 'dayjs';
import * as utc from 'dayjs/plugin/utc';
import * as timezone from 'dayjs/plugin/timezone';

// Configure dayjs plugins for tests
dayjs.extend(utc);
dayjs.extend(timezone);

describe('BusScheduleService', () => {
  let service: BusScheduleService;
  let busScheduleRepository: Repository<BusSchedule>;
  let busRepository: Repository<Bus>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    remove: jest.fn(),
    count: jest.fn(),
    createQueryBuilder: jest.fn(() => ({
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
    })),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BusScheduleService,
        {
          provide: getRepositoryToken(BusSchedule),
          useValue: mockRepository,
        },
        {
          provide: getRepositoryToken(Bus),
          useValue: mockRepository,
        },
        {
          provide: getRepositoryToken(FleetTicket),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<BusScheduleService>(BusScheduleService);
    busScheduleRepository = module.get<Repository<BusSchedule>>(
      getRepositoryToken(BusSchedule),
    );
    busRepository = module.get<Repository<Bus>>(getRepositoryToken(Bus));

    // Reset all mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of bus schedules', async () => {
      const expectedSchedules = [];
      mockRepository.find.mockResolvedValue(expectedSchedules);

      const result = await service.findAll();

      expect(result).toBe(expectedSchedules);
      expect(busScheduleRepository.find).toHaveBeenCalledWith({
        relations: [
          'bus',
          'dropoffs',
          'dropoffs.arrival_place',
          'departure_place',
        ],
      });
    });
  });

  describe('findActiveSchedules', () => {
    it('should return active schedules only', async () => {
      const expectedSchedules = [];
      mockRepository.find.mockResolvedValue(expectedSchedules);

      const result = await service.findActiveSchedules();

      expect(result).toBe(expectedSchedules);
      expect(busScheduleRepository.find).toHaveBeenCalledWith({
        where: { status: ScheduleStatus.ACTIVE },
        relations: [
          'bus',
          'dropoffs',
          'dropoffs.arrival_place',
          'departure_place',
        ],
      });
    });
  });

  describe('createBulk', () => {
    const mockBus = {
      id: 'test-bus-id',
      bus_number: 'BUS001',
      bus_type: 'chair',
    };

    const inputBulkScheduleDto: CreateBulkBusScheduleDto = {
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

    it('should create multiple schedules for specified days', async () => {
      const expectedSchedules = [
        { id: '1', day_of_week: 1, ...inputBulkScheduleDto },
        { id: '2', day_of_week: 2, ...inputBulkScheduleDto },
        { id: '3', day_of_week: 3, ...inputBulkScheduleDto },
        { id: '4', day_of_week: 4, ...inputBulkScheduleDto },
        { id: '5', day_of_week: 5, ...inputBulkScheduleDto },
      ];

      mockRepository.findOne.mockResolvedValue(mockBus);
      mockRepository.create.mockImplementation((data) => data);
      mockRepository.save.mockResolvedValue(expectedSchedules);

      const actualResult = await service.createBulk(inputBulkScheduleDto);

      expect(actualResult).toBe(expectedSchedules);
      expect(busRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'test-bus-id' },
      });
      expect(busScheduleRepository.create).toHaveBeenCalledTimes(5);
      expect(busScheduleRepository.save).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ day_of_week: 1 }),
          expect.objectContaining({ day_of_week: 2 }),
          expect.objectContaining({ day_of_week: 3 }),
          expect.objectContaining({ day_of_week: 4 }),
          expect.objectContaining({ day_of_week: 5 }),
        ]),
      );
    });

    it('should throw NotFoundException when bus does not exist', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.createBulk(inputBulkScheduleDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.createBulk(inputBulkScheduleDto)).rejects.toThrow(
        'Bus with ID test-bus-id not found',
      );
    });

    it('should create schedules for whole week', async () => {
      const wholeWeekDto = {
        ...inputBulkScheduleDto,
        days_of_week: [0, 1, 2, 3, 4, 5, 6],
      };

      mockRepository.findOne.mockResolvedValue(mockBus);
      mockRepository.create.mockImplementation((data) => data);
      mockRepository.save.mockResolvedValue([]);

      await service.createBulk(wholeWeekDto);

      expect(busScheduleRepository.create).toHaveBeenCalledTimes(7);
      expect(busScheduleRepository.save).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ day_of_week: 0 }),
          expect.objectContaining({ day_of_week: 1 }),
          expect.objectContaining({ day_of_week: 2 }),
          expect.objectContaining({ day_of_week: 3 }),
          expect.objectContaining({ day_of_week: 4 }),
          expect.objectContaining({ day_of_week: 5 }),
          expect.objectContaining({ day_of_week: 6 }),
        ]),
      );
    });

    it('should create schedules for weekend only', async () => {
      const weekendDto = {
        ...inputBulkScheduleDto,
        days_of_week: [0, 6],
      };

      mockRepository.findOne.mockResolvedValue(mockBus);
      mockRepository.create.mockImplementation((data) => data);
      mockRepository.save.mockResolvedValue([]);

      await service.createBulk(weekendDto);

      expect(busScheduleRepository.create).toHaveBeenCalledTimes(2);
      expect(busScheduleRepository.save).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ day_of_week: 0 }),
          expect.objectContaining({ day_of_week: 6 }),
        ]),
      );
    });
  });

  describe('findByMultipleDays', () => {
    const mockQueryBuilder = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      getMany: jest.fn(),
    };

    beforeEach(() => {
      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
    });

    it('should return schedules for multiple days', async () => {
      const expectedSchedules = [
        { id: '1', day_of_week: 1 },
        { id: '2', day_of_week: 2 },
        { id: '3', day_of_week: 5 },
      ];
      const inputDaysOfWeek = [1, 2, 5];

      mockQueryBuilder.getMany.mockResolvedValue(expectedSchedules);

      const actualResult = await service.findByMultipleDays(inputDaysOfWeek);

      expect(actualResult).toBe(expectedSchedules);
      expect(busScheduleRepository.createQueryBuilder).toHaveBeenCalledWith(
        'schedule',
      );
      expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
        'schedule.bus',
        'bus',
      );
      expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
        'schedule.departure_place',
        'departure_place',
      );
      expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
        'schedule.dropoffs',
        'dropoffs',
      );
      expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
        'dropoffs.arrival_place',
        'arrival_place',
      );
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'schedule.day_of_week IN (:...daysOfWeek)',
        { daysOfWeek: inputDaysOfWeek },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'schedule.status = :status',
        { status: ScheduleStatus.ACTIVE },
      );
      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith(
        'schedule.day_of_week',
        'ASC',
      );
      expect(mockQueryBuilder.addOrderBy).toHaveBeenCalledWith(
        'schedule.departure_time',
        'ASC',
      );
    });

    it('should handle weekdays only', async () => {
      const weekdaysSchedules = [
        { id: '1', day_of_week: 1 },
        { id: '2', day_of_week: 2 },
        { id: '3', day_of_week: 3 },
        { id: '4', day_of_week: 4 },
        { id: '5', day_of_week: 5 },
      ];
      const weekdays = [1, 2, 3, 4, 5];

      mockQueryBuilder.getMany.mockResolvedValue(weekdaysSchedules);

      const actualResult = await service.findByMultipleDays(weekdays);

      expect(actualResult).toBe(weekdaysSchedules);
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'schedule.day_of_week IN (:...daysOfWeek)',
        { daysOfWeek: weekdays },
      );
    });

    it('should handle empty array', async () => {
      mockQueryBuilder.getMany.mockResolvedValue([]);

      const actualResult = await service.findByMultipleDays([]);

      expect(actualResult).toEqual([]);
    });
  });

  describe('searchByPlaceIds', () => {
    const mockQueryBuilder = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      getMany: jest.fn(),
    };

    const searchDto: SearchBusScheduleDto = {
      fromPlaceId: 1,
      toPlaceId: 2,
      departureDate: '2024-12-26',
      numTickets: 2,
    };

    beforeEach(() => {
      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
    });

    it('should search schedules and return results with remaining tickets', async () => {
      const mockSchedules = [
        {
          id: 'schedule-1',
          departure_time: '08:00:00',
          bus: { seats: 45 },
          dropoffs: [
            {
              id: 'dropoff-1',
              arrival_place_id: 2,
              duration_minutes: 240,
              calculateArrivalTime: jest.fn().mockReturnValue({
                arrival_time: '12:00:00',
              }),
            },
          ],
        },
      ];

      mockQueryBuilder.getMany.mockResolvedValue(mockSchedules);
      mockRepository.count.mockResolvedValue(3); // 3 tickets already issued

      const result = await service.searchByPlaceIds(searchDto);

      expect(result).toHaveLength(1);
      expect(result[0].remainingTickets).toBe(42); // 45 - 3 = 42
      expect(mockRepository.count).toHaveBeenCalledWith({
        where: {
          bus_schedule_id: 'schedule-1',
          dropoff_id: 'dropoff-1',
          departure_date: new Date('2024-12-26'),
          status: 'active',
        },
      });
    });

    it('should filter out schedules without enough remaining tickets', async () => {
      const mockSchedules = [
        {
          id: 'schedule-1',
          departure_time: '08:00:00',
          bus: { seats: 5 },
          dropoffs: [
            {
              id: 'dropoff-1',
              arrival_place_id: 2,
              duration_minutes: 240,
              calculateArrivalTime: jest.fn().mockReturnValue({
                arrival_time: '12:00:00',
              }),
            },
          ],
        },
      ];

      mockQueryBuilder.getMany.mockResolvedValue(mockSchedules);
      mockRepository.count.mockResolvedValue(4); // 4 tickets already issued, only 1 remaining but need 2

      const result = await service.searchByPlaceIds(searchDto);

      expect(result).toHaveLength(0); // Should be filtered out
    });

    it('should filter out past schedules when searching for today', async () => {
      // Mock current Vietnam time as 15:30
      const mockVietnamTime = dayjs('2024-12-25 15:30:00').tz(
        'Asia/Ho_Chi_Minh',
      );
      jest.spyOn(dayjs.prototype, 'tz').mockReturnValue(mockVietnamTime);
      jest.spyOn(dayjs, 'tz').mockReturnValue(mockVietnamTime);

      const todaySearchDto = {
        ...searchDto,
        departureDate: '2024-12-25', // Same day as mocked time
      };

      const expectedSchedules = [
        { id: '2', departure_time: '16:00:00' }, // Only future schedules
      ];
      mockQueryBuilder.getMany.mockResolvedValue(expectedSchedules);

      await service.searchByPlaceIds(todaySearchDto);

      // Verify that past schedules are filtered out
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'schedule.departure_time > :currentTime',
        { currentTime: '15:30:00' },
      );
    });

    it('should not filter past schedules when searching for future dates', async () => {
      // Mock current Vietnam time as 15:30 on 2024-12-25
      const mockVietnamTime = dayjs('2024-12-25 15:30:00').tz(
        'Asia/Ho_Chi_Minh',
      );
      jest.spyOn(dayjs.prototype, 'tz').mockReturnValue(mockVietnamTime);
      jest.spyOn(dayjs, 'tz').mockReturnValue(mockVietnamTime);

      const futureSearchDto = {
        ...searchDto,
        departureDate: '2024-12-26', // Future date
      };

      const expectedSchedules = [
        { id: '1', departure_time: '09:00:00' },
        { id: '2', departure_time: '16:00:00' },
      ];
      mockQueryBuilder.getMany.mockResolvedValue(expectedSchedules);

      await service.searchByPlaceIds(futureSearchDto);

      // Verify that time filtering is NOT applied for future dates
      expect(mockQueryBuilder.andWhere).not.toHaveBeenCalledWith(
        'schedule.departure_time > :currentTime',
        expect.any(Object),
      );
    });

    it('should apply bus type filters when specified', async () => {
      const searchWithBusTypes = {
        ...searchDto,
        busTypes: [BusType.CHAIR, BusType.LIMOUSINE],
      };

      await service.searchByPlaceIds(searchWithBusTypes);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'bus.bus_type IN (:...busTypes)',
        { busTypes: [BusType.CHAIR, BusType.LIMOUSINE] },
      );
    });

    it('should apply departure time range filters when specified', async () => {
      const searchWithTimeRange = {
        ...searchDto,
        departureTimeFrom: '08:00',
        departureTimeTo: '18:00',
      };

      await service.searchByPlaceIds(searchWithTimeRange);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'schedule.departure_time >= :departureTimeFrom',
        { departureTimeFrom: '08:00' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'schedule.departure_time <= :departureTimeTo',
        { departureTimeTo: '18:00' },
      );
    });

    it('should handle Vietnam timezone correctly for edge cases', async () => {
      // Test early morning (1 AM Vietnam time)
      const mockEarlyMorning = dayjs('2024-12-25 01:30:00').tz(
        'Asia/Ho_Chi_Minh',
      );
      jest.spyOn(dayjs.prototype, 'tz').mockReturnValue(mockEarlyMorning);
      jest.spyOn(dayjs, 'tz').mockReturnValue(mockEarlyMorning);

      const todaySearchDto = {
        ...searchDto,
        departureDate: '2024-12-25',
      };

      await service.searchByPlaceIds(todaySearchDto);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'schedule.departure_time > :currentTime',
        { currentTime: '01:30:00' },
      );
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });
  });
});
