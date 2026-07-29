import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { OrderService } from './order.service';
import { Order, OrderStatus, PaymentMethod } from './entities/order.entity';
import {
  FleetTicket,
  SaleChannel,
} from '../ticket/entities/fleet-ticket.entity';
import { BusScheduleService } from '../bus-schedule/bus-schedule.service';
import { BusDropOffService } from '../bus-dropoff/bus-dropoff.service';
import { EmployeeFleetService } from '../employees/services/employee-fleet.service';
import {
  BusSchedule,
  ScheduleStatus,
} from '../bus-schedule/entities/bus-schedule.entity';
import { BusDropOff } from '../bus-dropoff/entities/bus-dropoff.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { CreateExternalOrderDto } from './dto/create-external-order.dto';
import { EmployeeRole } from '../employees/entities/bus-station-employee.entity';

describe('OrderService', () => {
  let service: OrderService;
  let mockOrderRepository: jest.Mocked<Repository<Order>>;
  let mockFleetTicketRepository: jest.Mocked<Repository<FleetTicket>>;
  let mockDataSource: jest.Mocked<DataSource>;
  let mockQueryRunner: jest.Mocked<QueryRunner>;
  let mockEntityManager: any;
  let mockBusScheduleService: jest.Mocked<BusScheduleService>;
  let mockBusDropOffService: jest.Mocked<BusDropOffService>;
  let mockEmployeeFleetService: jest.Mocked<EmployeeFleetService>;

  const mockOrder = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    customer_name: 'John Doe',
    customer_phone: '+84901234567',
    customer_email: 'john.doe@example.com',
    total_amount: 150000,
    status: OrderStatus.PAID,
    payment_method: PaymentMethod.CASH,
    created_at: new Date('2024-03-20T10:00:00Z'),
    updated_at: new Date('2024-03-20T10:00:00Z'),
    tickets: [],
  };

  const mockExternalOrder = {
    ...mockOrder,
    issued_by_system: 'booking-platform',
    external_system_name: 'Travel Booking Platform',
  };

  const mockBusSchedule = {
    id: '456e7890-e89b-12d3-a456-426614174001',
    bus_id: '789e0123-e89b-12d3-a456-426614174002',
    departure_place_id: 1,
    departure_time: '08:00:00',
    day_of_week: 1,
    status: ScheduleStatus.ACTIVE,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
    bus: {
      id: '789e0123-e89b-12d3-a456-426614174002',
    },
    departure_place: null,
    dropoffs: [],
  };

  const mockBusDropOff = {
    id: '789e0123-e89b-12d3-a456-426614174003',
    bus_schedule_id: '456e7890-e89b-12d3-a456-426614174001',
    arrival_place_id: 2,
    ticket_price: 75000,
    dropoff_order: 1,
    is_active: true,
    duration_minutes: 90,
  };

  const mockCreateOrderDto: CreateOrderDto = {
    customer_name: 'John Doe',
    customer_phone: '+84901234567',
    customer_email: 'john.doe@example.com',
    payment_method: PaymentMethod.CASH,
    sale_channel: SaleChannel.ONLINE,
    tickets: [
      {
        bus_schedule_id: '456e7890-e89b-12d3-a456-426614174001',
        dropoff_id: '789e0123-e89b-12d3-a456-426614174003',
        departure_date: '2024-03-21',
        quantity: 2,
      },
    ],
  };

  const mockCreateExternalOrderDto: CreateExternalOrderDto = {
    system_id: 'booking-platform',
    system_name: 'Travel Booking Platform',
    customer_name: 'John Doe',
    customer_phone: '+84901234567',
    customer_email: 'john.doe@example.com',
    payment_method: PaymentMethod.CASH,
    sale_channel: SaleChannel.ONLINE,
    tickets: [
      {
        bus_schedule_id: '456e7890-e89b-12d3-a456-426614174001',
        dropoff_id: '789e0123-e89b-12d3-a456-426614174003',
        departure_date: '2024-03-21',
        quantity: 2,
      },
    ],
  };

  beforeEach(async () => {
    // Create mock EntityManager
    mockEntityManager = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
      merge: jest.fn(),
    };

    // Create mock QueryRunner
    mockQueryRunner = {
      connect: jest.fn(),
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
      manager: mockEntityManager,
      isTransactionActive: false,
      isReleased: false,
    } as any;

    // Create mock DataSource
    mockDataSource = {
      createQueryRunner: jest.fn().mockReturnValue(mockQueryRunner),
    } as any;

    // Create mock repositories
    mockOrderRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      createQueryBuilder: jest.fn(),
    } as any;

    mockFleetTicketRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    } as any;

    // Create mock services
    mockBusScheduleService = {
      findOne: jest.fn(),
      calculateRemainingTickets: jest.fn(),
    } as any;

    mockBusDropOffService = {
      findOneByScheduleId: jest.fn(),
    } as any;

    mockEmployeeFleetService = {
      getEmployeeFleetIds: jest.fn(),
    } as any;

    // Setup default mock implementations
    mockBusScheduleService.calculateRemainingTickets.mockResolvedValue(100);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        {
          provide: getRepositoryToken(Order),
          useValue: mockOrderRepository,
        },
        {
          provide: getRepositoryToken(FleetTicket),
          useValue: mockFleetTicketRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
        {
          provide: BusScheduleService,
          useValue: mockBusScheduleService,
        },
        {
          provide: BusDropOffService,
          useValue: mockBusDropOffService,
        },
        {
          provide: EmployeeFleetService,
          useValue: mockEmployeeFleetService,
        },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createFromExternalSystem', () => {
    it('should create an order from external system with tracking information', async () => {
      // Arrange
      const mockTicket = {
        id: 'ticket-1',
        external_order_id: mockOrder.id,
        ticket_number: 'TKT-12345678',
        price: 75000,
      };

      // Mock transaction manager methods
      mockEntityManager.create
        .mockReturnValueOnce(mockExternalOrder)
        .mockImplementation(() => mockTicket);

      mockEntityManager.findOne
        .mockResolvedValueOnce(mockBusSchedule as unknown as BusSchedule)
        .mockResolvedValueOnce(mockBusDropOff as BusDropOff);

      mockEntityManager.save
        .mockResolvedValueOnce({ ...mockExternalOrder, id: mockOrder.id })
        .mockResolvedValueOnce([mockTicket]);

      // Mock final order retrieval
      mockOrderRepository.findOne.mockResolvedValue({
        ...mockExternalOrder,
        tickets: [mockTicket],
      } as Order);

      // Act
      const result = await service.createFromExternalSystem(
        mockCreateExternalOrderDto,
      );

      // Assert
      expect(result).toBeDefined();
      expect(result.issued_by_system).toBe('booking-platform');
      expect(result.external_system_name).toBe('Travel Booking Platform');
      expect(mockQueryRunner.connect).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.startTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
    });

    it('should create an order from external system without system name', async () => {
      // Arrange
      const externalOrderDtoWithoutName: CreateExternalOrderDto = {
        ...mockCreateExternalOrderDto,
        system_name: undefined,
      };
      const expectedOrderWithoutName = {
        ...mockExternalOrder,
        external_system_name: undefined,
      };
      const mockTicket = {
        id: 'ticket-1',
        external_order_id: mockOrder.id,
        ticket_number: 'TKT-12345678',
        price: 75000,
      };

      // Mock transaction manager methods
      mockEntityManager.create
        .mockReturnValueOnce(expectedOrderWithoutName)
        .mockImplementation(() => mockTicket);

      mockEntityManager.findOne
        .mockResolvedValueOnce(mockBusSchedule as unknown as BusSchedule)
        .mockResolvedValueOnce(mockBusDropOff as BusDropOff);

      mockEntityManager.save
        .mockResolvedValueOnce({
          ...expectedOrderWithoutName,
          id: mockOrder.id,
        })
        .mockResolvedValueOnce([mockTicket]);

      // Mock final order retrieval
      mockOrderRepository.findOne.mockResolvedValue({
        ...expectedOrderWithoutName,
        tickets: [mockTicket],
      } as Order);

      // Act
      const result = await service.createFromExternalSystem(
        externalOrderDtoWithoutName,
      );

      // Assert
      expect(result).toBeDefined();
      expect(result.issued_by_system).toBe('booking-platform');
      expect(result.external_system_name).toBeUndefined();
    });

    it('should handle transaction rollback on error in external order creation', async () => {
      // Arrange
      const mockError = new Error('Database connection failed');

      mockEntityManager.create.mockImplementation(() => {
        throw mockError;
      });

      // Act & Assert
      await expect(
        service.createFromExternalSystem(mockCreateExternalOrderDto),
      ).rejects.toThrow('Database connection failed');

      expect(mockQueryRunner.connect).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.startTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
    });

    it('should extract system information correctly from DTO', async () => {
      // Arrange
      const mockTicket = {
        id: 'ticket-1',
        external_order_id: mockOrder.id,
        ticket_number: 'TKT-12345678',
        price: 75000,
      };

      // Mock transaction manager methods
      mockEntityManager.create.mockImplementation((entity, data) => {
        // Verify that system information is correctly extracted and set
        if (entity === Order) {
          expect(data.issued_by_system).toBe('booking-platform');
          expect(data.external_system_name).toBe('Travel Booking Platform');
          expect(data.system_id).toBeUndefined(); // Should be removed
          expect(data.system_name).toBeUndefined(); // Should be removed
          return { ...data, id: mockOrder.id };
        }
        return mockTicket;
      });

      mockEntityManager.findOne
        .mockResolvedValueOnce(mockBusSchedule as unknown as BusSchedule)
        .mockResolvedValueOnce(mockBusDropOff as BusDropOff);

      mockEntityManager.save
        .mockResolvedValueOnce({ ...mockExternalOrder, id: mockOrder.id })
        .mockResolvedValueOnce([mockTicket]);

      mockOrderRepository.findOne.mockResolvedValue({
        ...mockExternalOrder,
        tickets: [mockTicket],
      } as Order);

      // Act
      await service.createFromExternalSystem(mockCreateExternalOrderDto);

      // Assert
      expect(mockEntityManager.create).toHaveBeenCalledWith(
        Order,
        expect.objectContaining({
          issued_by_system: 'booking-platform',
          external_system_name: 'Travel Booking Platform',
          customer_name: 'John Doe',
          customer_phone: '+84901234567',
          payment_method: PaymentMethod.CASH,
        }),
      );
    });
  });

  describe('create', () => {
    it('should create an order successfully with proper transaction management', async () => {
      // Arrange
      const expectedOrder = { ...mockOrder };
      const mockTicket = {
        id: 'ticket-1',
        external_order_id: mockOrder.id,
        ticket_number: 'TKT-12345678',
      };

      // Mock transaction manager methods
      mockEntityManager.create
        .mockReturnValueOnce(mockOrder)
        .mockImplementation(() => mockTicket);

      mockEntityManager.findOne
        .mockResolvedValueOnce(mockBusSchedule as unknown as BusSchedule)
        .mockResolvedValueOnce(mockBusDropOff as BusDropOff);

      mockEntityManager.save
        .mockResolvedValueOnce({ ...expectedOrder, id: mockOrder.id })
        .mockResolvedValueOnce([mockTicket]);

      // Mock final order retrieval
      mockOrderRepository.findOne.mockResolvedValue({
        ...expectedOrder,
        tickets: [mockTicket],
      } as Order);

      // Act
      const result = await service.create(mockCreateOrderDto);

      // Assert
      expect(mockQueryRunner.connect).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.startTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
      expect(result).toEqual({
        ...expectedOrder,
        tickets: [mockTicket],
      });
    });

    it('should handle transaction rollback on error', async () => {
      // Arrange
      const mockError = new NotFoundException('Bus schedule not found');

      mockEntityManager.create.mockReturnValue(mockOrder);
      mockEntityManager.findOne.mockRejectedValue(mockError);

      // Act & Assert
      await expect(service.create(mockCreateOrderDto)).rejects.toThrow(
        'Bus schedule not found',
      );

      expect(mockQueryRunner.connect).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.startTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
    });

    it('should throw BadRequestException when insufficient tickets available', async () => {
      // Arrange
      const orderDtoWithTooManyTickets = {
        ...mockCreateOrderDto,
        tickets: [
          {
            bus_schedule_id: '456e7890-e89b-12d3-a456-426614174001',
            dropoff_id: '789e0123-e89b-12d3-a456-426614174003',
            departure_date: '2024-03-21',
            quantity: 10, // Requesting more tickets than available
          },
        ],
      };

      // Mock calculateRemainingTickets to return only 3 available tickets
      mockBusScheduleService.calculateRemainingTickets.mockResolvedValue(3);

      // Act & Assert
      await expect(service.create(orderDtoWithTooManyTickets)).rejects.toThrow(
        'Insufficient tickets available for schedule 456e7890-e89b-12d3-a456-426614174001 on 2024-03-21. Only 3 tickets remaining, but 10 requested.',
      );

      // Verify availability was checked
      expect(
        mockBusScheduleService.calculateRemainingTickets,
      ).toHaveBeenCalledWith(
        '456e7890-e89b-12d3-a456-426614174001',
        '2024-03-21',
      );

      // Verify transaction was started but rolled back
      expect(mockQueryRunner.connect).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.startTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
    });

    it('should proceed with order creation when sufficient tickets available', async () => {
      // Arrange
      const orderDtoWithAvailableTickets = {
        ...mockCreateOrderDto,
        tickets: [
          {
            bus_schedule_id: '456e7890-e89b-12d3-a456-426614174001',
            dropoff_id: '789e0123-e89b-12d3-a456-426614174003',
            departure_date: '2024-03-21',
            quantity: 2, // Requesting reasonable number of tickets
          },
        ],
      };

      const mockTicket = {
        id: 'ticket-1',
        external_order_id: mockOrder.id,
        ticket_number: 'TKT-12345678',
      };

      // Mock calculateRemainingTickets to return sufficient tickets
      mockBusScheduleService.calculateRemainingTickets.mockResolvedValue(10);

      // Mock transaction manager methods
      mockEntityManager.create
        .mockReturnValueOnce(mockOrder)
        .mockImplementation(() => mockTicket);

      mockEntityManager.findOne
        .mockResolvedValueOnce(mockBusSchedule as unknown as BusSchedule)
        .mockResolvedValueOnce(mockBusDropOff as BusDropOff);

      mockEntityManager.save
        .mockResolvedValueOnce({ ...mockOrder, id: mockOrder.id })
        .mockResolvedValueOnce([mockTicket]);

      mockOrderRepository.findOne.mockResolvedValue({
        ...mockOrder,
        tickets: [mockTicket],
      } as Order);

      // Act
      const result = await service.create(orderDtoWithAvailableTickets);

      // Assert
      expect(
        mockBusScheduleService.calculateRemainingTickets,
      ).toHaveBeenCalledWith(
        '456e7890-e89b-12d3-a456-426614174001',
        '2024-03-21',
      );

      expect(mockQueryRunner.connect).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.startTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
      expect(result).toBeDefined();
    });
  });

  describe('findAll', () => {
    it('should return all orders with relations', async () => {
      // Arrange
      const expectedOrders = [mockOrder];
      mockOrderRepository.find.mockResolvedValue(expectedOrders as Order[]);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toEqual(expectedOrders);
      expect(mockOrderRepository.find).toHaveBeenCalledWith({
        relations: [
          'tickets',
          'tickets.bus_schedule',
          'tickets.bus_schedule.bus',
          'tickets.bus_schedule.bus.fleet',
          'tickets.bus_schedule.departure_place',
          'tickets.dropoff',
          'tickets.dropoff.arrival_place',
        ],
      });
    });
  });

  describe('findOne', () => {
    it('should return an order by id with relations', async () => {
      // Arrange
      const orderId = '123e4567-e89b-12d3-a456-426614174000';
      mockOrderRepository.findOne.mockResolvedValue(mockOrder as Order);

      // Act
      const result = await service.findOne(orderId);

      // Assert
      expect(result).toEqual(mockOrder);
      expect(mockOrderRepository.findOne).toHaveBeenCalledWith({
        where: { id: orderId },
        relations: [
          'tickets',
          'tickets.bus_schedule',
          'tickets.bus_schedule.bus',
          'tickets.bus_schedule.bus.fleet',
          'tickets.bus_schedule.departure_place',
          'tickets.dropoff',
          'tickets.dropoff.arrival_place',
        ],
      });
    });

    it('should throw NotFoundException when order not found', async () => {
      // Arrange
      const orderId = 'non-existent-id';
      mockOrderRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.findOne(orderId)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(orderId)).rejects.toThrow(
        `Order with ID "${orderId}" not found`,
      );
    });
  });

  describe('remove', () => {
    it('should delete an order successfully', async () => {
      // Arrange
      const orderId = '123e4567-e89b-12d3-a456-426614174000';
      mockOrderRepository.delete.mockResolvedValue({ affected: 1, raw: {} });

      // Act
      await service.remove(orderId);

      // Assert
      expect(mockOrderRepository.delete).toHaveBeenCalledWith(orderId);
    });
  });

  describe('getOrderStatistics', () => {
    const mockEmployee = {
      id: 'employee-123',
      fullName: 'John Doe',
    };

    const mockTicket = {
      id: 'ticket-123',
      ticket_number: 'TKT-12345678',
      price: 75000,
      issued_by_employee_id: 'employee-123',
    };

    const mockOrderWithTickets = {
      id: 'order-123',
      customer_name: 'Customer Name',
      customer_phone: '+84901234567',
      total_amount: 150000,
      payment_method: PaymentMethod.CASH,
      issued_by_employee_id: 'employee-123',
      issued_by_employee: mockEmployee,
      tickets: [mockTicket, mockTicket],
      created_at: new Date('2024-03-20T10:00:00Z'),
    };

    const mockUserId = 'user-123';
    const mockManagerRole = EmployeeRole.MANAGER;
    const mockAdminRole = EmployeeRole.ADMIN;
    const mockRetailerRole = EmployeeRole.RETAILER;

    let mockQueryBuilder: any;

    beforeEach(() => {
      mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn(),
      };
      mockOrderRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
    });

    it('should return statistics without any filters for manager', async () => {
      // Arrange
      const queryDto = {};
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockManagerRole,
      );

      // Assert
      expect(result).toEqual({
        by_employee: [
          {
            employee_id: 'employee-123',
            employee_name: 'John Doe',
            total_tickets_issued: 2,
            total_qr_amount: 0,
            total_cash_amount: 150000,
            total_amount: 150000,
          },
        ],
        by_payment_method: [
          {
            payment_method: PaymentMethod.CASH,
            total_amount: 150000,
            order_count: 1,
          },
        ],
        total_tickets_issued: 2,
        total_amount: 150000,
        date_range: 'All time',
      });
    });

    it('should filter by start_date', async () => {
      // Arrange
      const queryDto = { start_date: '2024-03-20' };
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockManagerRole,
      );

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'DATE(order.created_at) >= :start_date',
        { start_date: '2024-03-20' },
      );
      expect(result.date_range).toBe('From 2024-03-20');
    });

    it('should filter by end_date', async () => {
      // Arrange
      const queryDto = { end_date: '2024-03-21' };
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockManagerRole,
      );

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'DATE(order.created_at) <= :end_date',
        { end_date: '2024-03-21' },
      );
      expect(result.date_range).toBe('Until 2024-03-21');
    });

    it('should filter by date range', async () => {
      // Arrange
      const queryDto = { start_date: '2024-03-20', end_date: '2024-03-21' };
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockManagerRole,
      );

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'DATE(order.created_at) >= :start_date',
        { start_date: '2024-03-20' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'DATE(order.created_at) <= :end_date',
        { end_date: '2024-03-21' },
      );
      expect(result.date_range).toBe('2024-03-20 to 2024-03-21');
    });

    it('should apply employee_id filter for manager when provided', async () => {
      // Arrange
      const queryDto = { employee_id: 'employee-123' };
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockManagerRole,
      );

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order.issued_by_employee_id = :employee_id',
        { employee_id: 'employee-123' },
      );
      expect(result.by_employee).toHaveLength(1);
      expect(result.total_tickets_issued).toBe(2);
    });

    it('should NOT apply employee_id filter for manager when not provided', async () => {
      // Arrange
      const queryDto = {};
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockManagerRole,
      );

      // Assert
      expect(mockQueryBuilder.andWhere).not.toHaveBeenCalledWith(
        'order.issued_by_employee_id = :employee_id',
        expect.any(Object),
      );
      expect(result.by_employee).toHaveLength(1);
      expect(result.total_tickets_issued).toBe(2);
    });

    it('should apply employee_id filter for admin when provided', async () => {
      // Arrange
      const queryDto = { employee_id: 'employee-123' };
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockAdminRole,
      );

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order.issued_by_employee_id = :employee_id',
        { employee_id: 'employee-123' },
      );
      expect(result.by_employee).toHaveLength(1);
      expect(result.total_tickets_issued).toBe(2);
    });

    it('should NOT apply employee_id filter for admin when not provided', async () => {
      // Arrange
      const queryDto = {};
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockAdminRole,
      );

      // Assert
      expect(mockQueryBuilder.andWhere).not.toHaveBeenCalledWith(
        'order.issued_by_employee_id = :employee_id',
        expect.any(Object),
      );
      expect(result.by_employee).toHaveLength(1);
      expect(result.total_tickets_issued).toBe(2);
    });

    it('should apply employee_id filter for retailer when provided', async () => {
      // Arrange
      const queryDto = { employee_id: 'employee-123' };
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockRetailerRole,
      );

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order.issued_by_employee_id = :employee_id',
        { employee_id: 'employee-123' },
      );
      expect(result.by_employee).toHaveLength(1);
      expect(result.total_tickets_issued).toBe(2);
    });

    it('should default to user ID filter for retailer when employee_id not provided', async () => {
      // Arrange
      const queryDto = {};
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockRetailerRole,
      );

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order.issued_by_employee_id = :employee_id',
        { employee_id: mockUserId },
      );
      expect(result.by_employee).toHaveLength(1);
      expect(result.total_tickets_issued).toBe(2);
    });

    it('should apply fleet-based filtering for retailer when employee_id not provided', async () => {
      // Arrange
      const queryDto = {};
      const mockOrders = [mockOrderWithTickets];
      const mockFleetIds = ['fleet-123', 'fleet-456'];

      // Mock EmployeeFleetService
      const mockEmployeeFleetService = {
        getEmployeeFleetIds: jest.fn().mockResolvedValue(mockFleetIds),
      };

      // Replace the service instance
      (service as any).employeeFleetService = mockEmployeeFleetService;

      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);
      mockQueryBuilder.leftJoinAndSelect.mockReturnThis();

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockRetailerRole,
      );

      // Assert
      expect(mockEmployeeFleetService.getEmployeeFleetIds).toHaveBeenCalledWith(
        mockUserId,
      );
      expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
        'order.tickets',
        'order_ticket',
      );
      expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
        'order_ticket.bus_schedule',
        'order_bus_schedule',
      );
      expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
        'order_bus_schedule.bus',
        'order_bus',
      );
      expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
        'order_bus.fleet',
        'order_fleet',
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order_fleet.id IN (:...assignedFleetIds)',
        { assignedFleetIds: mockFleetIds },
      );
      expect(result.by_employee).toHaveLength(1);
      expect(result.total_tickets_issued).toBe(2);
    });

    it('should return no results for retailer with no fleet assignments when employee_id not provided', async () => {
      // Arrange
      const queryDto = {};
      const mockOrders = [];

      // Mock EmployeeFleetService to return no fleet assignments
      const mockEmployeeFleetService = {
        getEmployeeFleetIds: jest.fn().mockResolvedValue([]),
      };

      // Replace the service instance
      (service as any).employeeFleetService = mockEmployeeFleetService;

      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(queryDto, mockUserId, mockRetailerRole);

      // Assert
      expect(mockEmployeeFleetService.getEmployeeFleetIds).toHaveBeenCalledWith(mockUserId);
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('1 = 0');
      expect(result.by_employee).toHaveLength(0);
      expect(result.total_tickets_issued).toBe(0);
    });

    it('should apply search filter across ticket fields', async () => {
      // Arrange
      const queryDto = { search: 'TKT-DHHNHU3' };
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(queryDto, mockUserId, mockManagerRole);

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        expect.any(Object), // Brackets object
      );
      expect(result.by_employee).toHaveLength(1);
      expect(result.total_tickets_issued).toBe(2);
    });

    it('should not apply search filter when search is not provided', async () => {
      // Arrange
      const queryDto = {};
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(queryDto, mockUserId, mockManagerRole);

      // Assert
      // Should not have called andWhere with Brackets for search
      const andWhereCalls = mockQueryBuilder.andWhere.mock.calls;
      const searchCalls = andWhereCalls.filter(call =>
        call[0] && typeof call[0] === 'object' && call[0].constructor.name === 'Brackets'
      );
      expect(searchCalls).toHaveLength(0);
      expect(result.by_employee).toHaveLength(1);
      expect(result.total_tickets_issued).toBe(2);
    });

    it('should filter by ticket_issuer_id (ticket issuer)', async () => {
      // Arrange
      const queryDto = { ticket_issuer_id: 'ticket-issuer-456' };
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockManagerRole,
      );

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ticket.issued_by_employee_id = :ticket_issuer_id',
        { ticket_issuer_id: 'ticket-issuer-456' },
      );
      expect(result.by_employee).toHaveLength(1);
      expect(result.total_tickets_issued).toBe(2);
    });

    it('should filter by both employee_id and ticket_issuer_id', async () => {
      // Arrange
      const queryDto = {
        employee_id: 'order-issuer-123',
        ticket_issuer_id: 'ticket-issuer-456',
      };
      const mockOrders = [mockOrderWithTickets];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockManagerRole,
      );

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order.issued_by_employee_id = :employee_id',
        { employee_id: 'order-issuer-123' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ticket.issued_by_employee_id = :ticket_issuer_id',
        { ticket_issuer_id: 'ticket-issuer-456' },
      );
      expect(result.by_employee).toHaveLength(1);
      expect(result.total_tickets_issued).toBe(2);
    });

    it('should handle mixed payment methods correctly', async () => {
      // Arrange
      const queryDto = {};
      const mockOrderCash = {
        ...mockOrderWithTickets,
        id: 'order-cash',
        payment_method: PaymentMethod.CASH,
        total_amount: 100000,
      };
      const mockOrderQR = {
        ...mockOrderWithTickets,
        id: 'order-qr',
        payment_method: PaymentMethod.QR_CODE,
        total_amount: 200000,
      };
      const mockOrders = [mockOrderCash, mockOrderQR];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockManagerRole,
      );

      // Assert
      expect(result.by_employee).toEqual([
        {
          employee_id: 'employee-123',
          employee_name: 'John Doe',
          total_tickets_issued: 4,
          total_qr_amount: 200000,
          total_cash_amount: 100000,
          total_amount: 300000,
        },
      ]);
      expect(result.by_payment_method).toEqual(
        expect.arrayContaining([
          {
            payment_method: PaymentMethod.CASH,
            total_amount: 100000,
            order_count: 1,
          },
          {
            payment_method: PaymentMethod.QR_CODE,
            total_amount: 200000,
            order_count: 1,
          },
        ]),
      );
    });

    it('should handle orders with no employee information', async () => {
      // Arrange
      const queryDto = {};
      const mockOrderWithoutEmployee = {
        ...mockOrderWithTickets,
        issued_by_employee_id: null,
        issued_by_employee: null,
      };
      const mockOrders = [mockOrderWithoutEmployee];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockManagerRole,
      );

      // Assert
      expect(result.by_employee).toEqual([]);
      expect(result.total_tickets_issued).toBe(2);
      expect(result.total_amount).toBe(150000);
    });

    it('should handle empty orders array', async () => {
      // Arrange
      const queryDto = {};
      const mockOrders = [];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockManagerRole,
      );

      // Assert
      expect(result).toEqual({
        by_employee: [],
        by_payment_method: [],
        total_tickets_issued: 0,
        total_amount: 0,
        date_range: 'All time',
      });
    });

    it('should handle orders with decimal amounts correctly', async () => {
      // Arrange
      const queryDto = {};
      const mockOrderWithDecimal = {
        ...mockOrderWithTickets,
        total_amount: '150.75', // String representation of decimal
      };
      const mockOrders = [mockOrderWithDecimal];
      mockQueryBuilder.getMany.mockResolvedValue(mockOrders);

      // Act
      const result = await service.getOrderStatistics(
        queryDto,
        mockUserId,
        mockManagerRole,
      );

      // Assert
      expect(result.total_amount).toBe(150.75);
      expect(result.by_employee[0].total_amount).toBe(150.75);
    });
  });
});
