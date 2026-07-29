import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { BusDropOffService } from './bus-dropoff.service';
import { BusDropOff } from './entities/bus-dropoff.entity';
import { BusSchedule } from '../bus-schedule/entities/bus-schedule.entity';
import { Bus } from '../bus/entities/bus.entity';
import { CreateBusDropOffDto } from './dto/create-bus-dropoff.dto';

describe('BusDropOffService', () => {
  let service: BusDropOffService;
  let busDropOffRepository: Repository<BusDropOff>;
  let busScheduleRepository: Repository<BusSchedule>;
  let busRepository: Repository<Bus>;

  const mockBus = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    name: 'Test Bus',
  };

  const mockSchedule = {
    id: '123e4567-e89b-12d3-a456-426614174001',
    bus_id: '123e4567-e89b-12d3-a456-426614174000',
    departure_time: '08:00:00',
  };

  const mockBusDropOff = {
    id: '123e4567-e89b-12d3-a456-426614174002',
    bus_schedule_id: '123e4567-e89b-12d3-a456-426614174001',
    arrival_place_id: 31,
    location_name: 'Ho Chi Minh City',
    duration_minutes: 90,
    ticket_price: 150000,
    dropoff_order: 1,
    is_active: true,
    calculateArrivalTime: jest.fn().mockReturnValue({
      arrival_time: '09:30:00',
      arrival_date: '2024-12-25',
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BusDropOffService,
        {
          provide: getRepositoryToken(BusDropOff),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(BusSchedule),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Bus),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<BusDropOffService>(BusDropOffService);
    busDropOffRepository = module.get<Repository<BusDropOff>>(
      getRepositoryToken(BusDropOff),
    );
    busScheduleRepository = module.get<Repository<BusSchedule>>(
      getRepositoryToken(BusSchedule),
    );
    busRepository = module.get<Repository<Bus>>(getRepositoryToken(Bus));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a bus dropoff successfully', async () => {
      const createDto: CreateBusDropOffDto = {
        arrival_place_id: 31,
        location_name: 'Ho Chi Minh City',
        duration_minutes: 90,
        ticket_price: 150000,
        dropoff_order: 1,
      };

      jest.spyOn(busRepository, 'findOne').mockResolvedValue(mockBus as any);
      jest
        .spyOn(busScheduleRepository, 'findOne')
        .mockResolvedValue(mockSchedule as any);

      // Mock the duplicate check to return null (no duplicate)
      jest
        .spyOn(busDropOffRepository, 'findOne')
        .mockResolvedValueOnce(null) // First call for duplicate check
        .mockResolvedValueOnce(mockBusDropOff as any); // Second call after save

      jest
        .spyOn(busDropOffRepository, 'create')
        .mockReturnValue(mockBusDropOff as any);
      jest
        .spyOn(busDropOffRepository, 'save')
        .mockResolvedValue(mockBusDropOff as any);

      const result = await service.create(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        createDto,
      );

      expect(result).toEqual(mockBusDropOff);
      expect(busRepository.findOne).toHaveBeenCalledWith({
        where: { id: '123e4567-e89b-12d3-a456-426614174000' },
      });
      expect(busScheduleRepository.findOne).toHaveBeenCalledWith({
        where: {
          id: '123e4567-e89b-12d3-a456-426614174001',
          bus_id: '123e4567-e89b-12d3-a456-426614174000',
        },
      });
    });

    it('should throw NotFoundException when bus is not found', async () => {
      const createDto: CreateBusDropOffDto = {
        arrival_place_id: 31,
        location_name: 'Ho Chi Minh City',
        duration_minutes: 90,
        ticket_price: 150000,
        dropoff_order: 1,
      };

      jest.spyOn(busRepository, 'findOne').mockResolvedValue(null);

      await expect(
        service.create(
          '123e4567-e89b-12d3-a456-426614174000',
          '123e4567-e89b-12d3-a456-426614174001',
          createDto,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when schedule is not found', async () => {
      const createDto: CreateBusDropOffDto = {
        arrival_place_id: 31,
        location_name: 'Ho Chi Minh City',
        duration_minutes: 90,
        ticket_price: 150000,
        dropoff_order: 1,
      };

      jest.spyOn(busRepository, 'findOne').mockResolvedValue(mockBus as any);
      jest.spyOn(busScheduleRepository, 'findOne').mockResolvedValue(null);

      await expect(
        service.create(
          '123e4567-e89b-12d3-a456-426614174000',
          '123e4567-e89b-12d3-a456-426614174001',
          createDto,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when duplicate dropoff exists', async () => {
      const createDto: CreateBusDropOffDto = {
        arrival_place_id: 31,
        location_name: 'Ho Chi Minh City',
        duration_minutes: 90,
        ticket_price: 150000,
        dropoff_order: 1,
      };

      const existingDropoff = {
        ...mockBusDropOff,
        arrival_place_id: 31,
      };

      jest.spyOn(busRepository, 'findOne').mockResolvedValue(mockBus as any);
      jest
        .spyOn(busScheduleRepository, 'findOne')
        .mockResolvedValue(mockSchedule as any);

      // Mock the duplicate validation call
      jest
        .spyOn(busDropOffRepository, 'findOne')
        .mockResolvedValueOnce(existingDropoff as any); // First call for duplicate check

      await expect(
        service.create(
          '123e4567-e89b-12d3-a456-426614174000',
          '123e4567-e89b-12d3-a456-426614174001',
          createDto,
        ),
      ).rejects.toThrow(
        new BadRequestException(
          'A dropoff with arrival place ID 31 already exists for this bus schedule',
        ),
      );
    });
  });

  describe('findAllByScheduleId', () => {
    it('should return all active dropoffs for a schedule', async () => {
      const mockDropoffs = [mockBusDropOff];

      jest.spyOn(busRepository, 'findOne').mockResolvedValue(mockBus as any);
      jest
        .spyOn(busScheduleRepository, 'findOne')
        .mockResolvedValue(mockSchedule as any);
      jest
        .spyOn(busDropOffRepository, 'find')
        .mockResolvedValue(mockDropoffs as any);

      const result = await service.findAllByScheduleId(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
      );

      expect(result).toEqual(mockDropoffs);
      expect(busDropOffRepository.find).toHaveBeenCalledWith({
        where: {
          bus_schedule_id: '123e4567-e89b-12d3-a456-426614174001',
          is_active: true,
        },
        relations: ['arrival_place'],
        order: { dropoff_order: 'ASC' },
      });
    });
  });

  describe('findOneByScheduleId', () => {
    it('should return a specific dropoff', async () => {
      jest.spyOn(busRepository, 'findOne').mockResolvedValue(mockBus as any);
      jest
        .spyOn(busScheduleRepository, 'findOne')
        .mockResolvedValue(mockSchedule as any);
      jest
        .spyOn(busDropOffRepository, 'findOne')
        .mockResolvedValue(mockBusDropOff as any);

      const result = await service.findOneByScheduleId(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        '123e4567-e89b-12d3-a456-426614174002',
      );

      expect(result).toEqual(mockBusDropOff);
      expect(busDropOffRepository.findOne).toHaveBeenCalledWith({
        where: {
          id: '123e4567-e89b-12d3-a456-426614174002',
          bus_schedule_id: '123e4567-e89b-12d3-a456-426614174001',
          is_active: true,
        },
        relations: ['arrival_place'],
      });
    });

    it('should throw NotFoundException when dropoff is not found', async () => {
      jest.spyOn(busRepository, 'findOne').mockResolvedValue(mockBus as any);
      jest
        .spyOn(busScheduleRepository, 'findOne')
        .mockResolvedValue(mockSchedule as any);
      jest.spyOn(busDropOffRepository, 'findOne').mockResolvedValue(null);

      await expect(
        service.findOneByScheduleId(
          '123e4567-e89b-12d3-a456-426614174000',
          '123e4567-e89b-12d3-a456-426614174001',
          '123e4567-e89b-12d3-a456-426614174002',
        ),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('removeByScheduleId', () => {
    it('should soft delete a dropoff by setting is_active to false', async () => {
      const mockDropoffToDelete = { ...mockBusDropOff, is_active: true };
      const mockDeletedDropoff = { ...mockBusDropOff, is_active: false };

      jest.spyOn(busRepository, 'findOne').mockResolvedValue(mockBus as any);
      jest
        .spyOn(busScheduleRepository, 'findOne')
        .mockResolvedValue(mockSchedule as any);
      jest
        .spyOn(busDropOffRepository, 'findOne')
        .mockResolvedValue(mockDropoffToDelete as any);
      jest
        .spyOn(busDropOffRepository, 'save')
        .mockResolvedValue(mockDeletedDropoff as any);

      const result = await service.removeByScheduleId(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        '123e4567-e89b-12d3-a456-426614174002',
      );

      expect(result.is_active).toBe(false);
      expect(busDropOffRepository.save).toHaveBeenCalledWith({
        ...mockDropoffToDelete,
        is_active: false,
      });
    });
  });

  describe('reorderDropoffs', () => {
    it('should reorder dropoffs successfully', async () => {
      const dropoffIds = [
        '123e4567-e89b-12d3-a456-426614174003',
        '123e4567-e89b-12d3-a456-426614174002',
        '123e4567-e89b-12d3-a456-426614174004',
      ];

      const mockDropoffs = [
        { ...mockBusDropOff, id: '123e4567-e89b-12d3-a456-426614174002' },
        { ...mockBusDropOff, id: '123e4567-e89b-12d3-a456-426614174003' },
        { ...mockBusDropOff, id: '123e4567-e89b-12d3-a456-426614174004' },
      ];

      const mockReorderedDropoffs = [
        {
          ...mockBusDropOff,
          id: '123e4567-e89b-12d3-a456-426614174003',
          dropoff_order: 1,
        },
        {
          ...mockBusDropOff,
          id: '123e4567-e89b-12d3-a456-426614174002',
          dropoff_order: 2,
        },
        {
          ...mockBusDropOff,
          id: '123e4567-e89b-12d3-a456-426614174004',
          dropoff_order: 3,
        },
      ];

      jest.spyOn(busRepository, 'findOne').mockResolvedValue(mockBus as any);
      jest
        .spyOn(busScheduleRepository, 'findOne')
        .mockResolvedValue(mockSchedule as any);
      jest
        .spyOn(busDropOffRepository, 'find')
        .mockResolvedValueOnce(mockDropoffs as any)
        .mockResolvedValueOnce(mockReorderedDropoffs as any);
      jest.spyOn(busDropOffRepository, 'update').mockResolvedValue({} as any);

      const result = await service.reorderDropoffs(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        dropoffIds,
      );

      expect(result).toEqual(mockReorderedDropoffs);
      expect(busDropOffRepository.update).toHaveBeenCalledTimes(3);
      expect(busDropOffRepository.update).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174003',
        { dropoff_order: 1 },
      );
      expect(busDropOffRepository.update).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174002',
        { dropoff_order: 2 },
      );
      expect(busDropOffRepository.update).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174004',
        { dropoff_order: 3 },
      );
    });

    it('should throw BadRequestException for invalid dropoff IDs', async () => {
      const dropoffIds = ['123e4567-e89b-12d3-a456-426614174003', 'invalid-id'];

      const mockDropoffs = [
        { ...mockBusDropOff, id: '123e4567-e89b-12d3-a456-426614174002' },
      ];

      jest.spyOn(busRepository, 'findOne').mockResolvedValue(mockBus as any);
      jest
        .spyOn(busScheduleRepository, 'findOne')
        .mockResolvedValue(mockSchedule as any);
      jest
        .spyOn(busDropOffRepository, 'find')
        .mockResolvedValue(mockDropoffs as any);

      await expect(
        service.reorderDropoffs(
          '123e4567-e89b-12d3-a456-426614174000',
          '123e4567-e89b-12d3-a456-426614174001',
          dropoffIds,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when no dropoffs exist', async () => {
      const dropoffIds = ['123e4567-e89b-12d3-a456-426614174003'];

      jest.spyOn(busRepository, 'findOne').mockResolvedValue(mockBus as any);
      jest
        .spyOn(busScheduleRepository, 'findOne')
        .mockResolvedValue(mockSchedule as any);
      jest.spyOn(busDropOffRepository, 'find').mockResolvedValue([]);

      await expect(
        service.reorderDropoffs(
          '123e4567-e89b-12d3-a456-426614174000',
          '123e4567-e89b-12d3-a456-426614174001',
          dropoffIds,
        ),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
