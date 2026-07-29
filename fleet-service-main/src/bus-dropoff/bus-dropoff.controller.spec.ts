import { Test, TestingModule } from '@nestjs/testing';
import { BusDropOffController } from './bus-dropoff.controller';
import { BusDropOffService } from './bus-dropoff.service';
import { CreateBusDropOffDto } from './dto/create-bus-dropoff.dto';
import { UpdateBusDropOffDto } from './dto/update-bus-dropoff.dto';
import { ReorderDropoffsDto } from './dto/reorder-dropoffs.dto';
import { BusDropOff } from './entities/bus-dropoff.entity';

describe('BusDropOffController', () => {
  let controller: BusDropOffController;
  let service: BusDropOffService;

  const mockBusDropOff: BusDropOff = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    bus_schedule_id: '123e4567-e89b-12d3-a456-426614174001',
    arrival_place_id: 31,
    location_name: 'Ho Chi Minh City',
    duration_minutes: 90,
    ticket_price: 150000,
    dropoff_order: 1,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
    bus_schedule: {} as any,
    arrival_place: {} as any,
    calculateArrivalTime: jest.fn(),
    get schedule() {
      return this.bus_schedule;
    },
  };

  const mockBusDropOffService = {
    create: jest.fn(),
    findAllByScheduleId: jest.fn(),
    findAllByScheduleIdWithArrivalTimes: jest.fn(),
    findOneByScheduleId: jest.fn(),
    updateByScheduleId: jest.fn(),
    removeByScheduleId: jest.fn(),
    calculateArrivalDateTime: jest.fn(),
    reorderDropoffs: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BusDropOffController],
      providers: [
        {
          provide: BusDropOffService,
          useValue: mockBusDropOffService,
        },
      ],
    }).compile();

    controller = module.get<BusDropOffController>(BusDropOffController);
    service = module.get<BusDropOffService>(BusDropOffService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a bus dropoff', async () => {
      const createDto: CreateBusDropOffDto = {
        arrival_place_id: 31,
        location_name: 'Ho Chi Minh City',
        duration_minutes: 90,
        ticket_price: 150000,
        dropoff_order: 1,
      };

      mockBusDropOffService.create.mockResolvedValue(mockBusDropOff);

      const result = await controller.create(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        createDto,
      );

      expect(result).toEqual(mockBusDropOff);
      expect(service.create).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        createDto,
      );
    });
  });

  describe('findAll', () => {
    it('should return all dropoffs for a schedule', async () => {
      const mockDropoffs = [mockBusDropOff];
      mockBusDropOffService.findAllByScheduleId.mockResolvedValue(mockDropoffs);

      const result = await controller.findAll(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
      );

      expect(result).toEqual(mockDropoffs);
      expect(service.findAllByScheduleId).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
      );
    });

    it('should return dropoffs with arrival times when departure date is provided', async () => {
      const mockDropoffs = [mockBusDropOff];
      mockBusDropOffService.findAllByScheduleIdWithArrivalTimes.mockResolvedValue(
        mockDropoffs,
      );

      const result = await controller.findAll(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        '2024-12-25',
      );

      expect(result).toEqual(mockDropoffs);
      expect(service.findAllByScheduleIdWithArrivalTimes).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        '2024-12-25',
      );
    });
  });

  describe('findOne', () => {
    it('should return a specific dropoff', async () => {
      mockBusDropOffService.findOneByScheduleId.mockResolvedValue(
        mockBusDropOff,
      );

      const result = await controller.findOne(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        '123e4567-e89b-12d3-a456-426614174000',
      );

      expect(result).toEqual(mockBusDropOff);
      expect(service.findOneByScheduleId).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        '123e4567-e89b-12d3-a456-426614174000',
      );
    });
  });

  describe('update', () => {
    it('should update a dropoff', async () => {
      const updateDto: UpdateBusDropOffDto = {
        ticket_price: 160000,
      };

      mockBusDropOffService.updateByScheduleId.mockResolvedValue({
        ...mockBusDropOff,
        ticket_price: 160000,
      });

      const result = await controller.update(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        '123e4567-e89b-12d3-a456-426614174000',
        updateDto,
      );

      expect(result.ticket_price).toBe(160000);
      expect(service.updateByScheduleId).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        '123e4567-e89b-12d3-a456-426614174000',
        updateDto,
      );
    });
  });

  describe('remove', () => {
    it('should remove a dropoff', async () => {
      mockBusDropOffService.removeByScheduleId.mockResolvedValue({
        ...mockBusDropOff,
        is_active: false,
      });

      const result = await controller.remove(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        '123e4567-e89b-12d3-a456-426614174000',
      );

      expect(result.is_active).toBe(false);
      expect(service.removeByScheduleId).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        '123e4567-e89b-12d3-a456-426614174000',
      );
    });
  });

  describe('calculateArrivalTime', () => {
    it('should calculate arrival time for a dropoff', async () => {
      const mockArrivalData = {
        departure_date: '2024-12-25',
        departure_time: '08:00:00',
        departure_datetime: '2024-12-25T08:00:00.000Z',
        arrival_date: '2024-12-25',
        arrival_time: '09:30:00',
        arrival_datetime: '2024-12-25T09:30:00.000Z',
        duration_minutes: 90,
        dropoff: mockBusDropOff,
      };

      mockBusDropOffService.calculateArrivalDateTime.mockResolvedValue(
        mockArrivalData,
      );

      const result = await controller.calculateArrivalTime(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        '123e4567-e89b-12d3-a456-426614174000',
        '2024-12-25',
      );

      expect(result).toEqual(mockArrivalData);
      expect(service.calculateArrivalDateTime).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        '123e4567-e89b-12d3-a456-426614174000',
        '2024-12-25',
      );
    });
  });

  describe('reorderDropoffs', () => {
    it('should reorder dropoffs successfully', async () => {
      const reorderDto: ReorderDropoffsDto = {
        dropoffIds: [
          '123e4567-e89b-12d3-a456-426614174002',
          '123e4567-e89b-12d3-a456-426614174000',
          '123e4567-e89b-12d3-a456-426614174003',
        ],
      };

      const mockReorderedDropoffs = [
        {
          ...mockBusDropOff,
          id: '123e4567-e89b-12d3-a456-426614174002',
          dropoff_order: 1,
        },
        {
          ...mockBusDropOff,
          id: '123e4567-e89b-12d3-a456-426614174000',
          dropoff_order: 2,
        },
        {
          ...mockBusDropOff,
          id: '123e4567-e89b-12d3-a456-426614174003',
          dropoff_order: 3,
        },
      ];

      mockBusDropOffService.reorderDropoffs.mockResolvedValue(
        mockReorderedDropoffs,
      );

      const result = await controller.reorderDropoffs(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        reorderDto,
      );

      expect(result).toEqual(mockReorderedDropoffs);
      expect(service.reorderDropoffs).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
        reorderDto.dropoffIds,
      );
    });
  });
});
