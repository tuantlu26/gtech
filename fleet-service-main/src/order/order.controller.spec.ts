import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { CreateExternalOrderDto } from './dto/create-external-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatisticsQueryDto } from './dto/order-statistics-query.dto';
import { OrderStatisticsResponseDto } from './dto/order-statistics-response.dto';
import { Order, OrderStatus, PaymentMethod } from './entities/order.entity';
import { SaleChannel } from '../ticket/entities/fleet-ticket.entity';

describe('OrderController', () => {
  let controller: OrderController;
  let mockOrderService: jest.Mocked<OrderService>;

  const mockOrder: Order = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    customer_name: 'John Doe',
    customer_phone: '+84901234567',
    customer_email: 'john.doe@example.com',
    total_amount: 150.75,
    status: OrderStatus.PAID,
    payment_method: PaymentMethod.CASH,
    created_at: new Date('2024-03-20T10:00:00Z'),
    updated_at: new Date('2024-03-20T10:00:00Z'),
    tickets: [],
  };

  const mockExternalOrder: Order = {
    ...mockOrder,
    issued_by_system: 'booking-platform',
    external_system_name: 'Travel Booking Platform',
  };

  beforeEach(async () => {
    const mockService = {
      create: jest.fn(),
      createOrderWithIssuer: jest.fn(),
      createFromExternalSystem: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      getOrderStatistics: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [
        {
          provide: OrderService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<OrderController>(OrderController);
    mockOrderService = module.get(OrderService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new order', async () => {
      // Arrange
      const inputCreateOrderDto: CreateOrderDto = {
        customer_name: 'John Doe',
        customer_phone: '+84901234567',
        customer_email: 'john.doe@example.com',
        payment_method: PaymentMethod.CASH,
        sale_channel: SaleChannel.ONLINE,
        tickets: [],
      };
      const mockRequest = {
        user: {
          id: 'user-123',
          role: 'RETAILER',
        },
      };
      mockOrderService.createOrderWithIssuer.mockResolvedValue(mockOrder);

      // Act
      const actualResult = await controller.create(
        inputCreateOrderDto,
        mockRequest,
      );

      // Assert
      expect(actualResult).toEqual(mockOrder);
      expect(mockOrderService.createOrderWithIssuer).toHaveBeenCalledWith(
        inputCreateOrderDto,
        'user-123',
        'RETAILER',
      );
    });

    it('should create an order without email', async () => {
      // Arrange
      const inputCreateOrderDto: CreateOrderDto = {
        customer_name: 'John Doe',
        customer_phone: '+84901234567',
        payment_method: PaymentMethod.CASH,
        sale_channel: SaleChannel.ONLINE,
        tickets: [],
      };
      const mockRequest = {
        user: {
          id: 'user-123',
          role: 'RETAILER',
        },
      };
      const expectedOrder: Order = {
        ...mockOrder,
        customer_email: undefined,
      };
      mockOrderService.createOrderWithIssuer.mockResolvedValue(expectedOrder);

      // Act
      const actualResult = await controller.create(
        inputCreateOrderDto,
        mockRequest,
      );

      // Assert
      expect(actualResult).toEqual(expectedOrder);
      expect(mockOrderService.createOrderWithIssuer).toHaveBeenCalledWith(
        inputCreateOrderDto,
        'user-123',
        'RETAILER',
      );
    });
  });

  describe('createFromExternalService', () => {
    it('should create an order from external service successfully', async () => {
      // Arrange
      const inputExternalOrderDto: CreateExternalOrderDto = {
        system_id: 'booking-platform',
        system_name: 'Travel Booking Platform',
        customer_name: 'John Doe',
        customer_phone: '+84901234567',
        customer_email: 'john.doe@example.com',
        payment_method: PaymentMethod.CASH,
        tickets: [
          {
            bus_schedule_id: '456e7890-e89b-12d3-a456-426614174001',
            dropoff_id: '789e0123-e89b-12d3-a456-426614174003',
            departure_date: '2024-03-21',
            quantity: 2,
          },
        ],
      };
      mockOrderService.createFromExternalSystem.mockResolvedValue(
        mockExternalOrder,
      );

      // Act
      const actualResult = await controller.createFromExternalService(
        inputExternalOrderDto,
      );

      // Assert
      expect(actualResult).toEqual(mockExternalOrder);
      expect(mockOrderService.createFromExternalSystem).toHaveBeenCalledWith(
        inputExternalOrderDto,
      );
      expect(actualResult.issued_by_system).toBe('booking-platform');
      expect(actualResult.external_system_name).toBe('Travel Booking Platform');
    });

    it('should create an order from external service without system name', async () => {
      // Arrange
      const inputExternalOrderDto: CreateExternalOrderDto = {
        system_id: 'api-client',
        customer_name: 'Jane Smith',
        customer_phone: '+84987654321',
        payment_method: PaymentMethod.QR_CODE,
        tickets: [
          {
            bus_schedule_id: '456e7890-e89b-12d3-a456-426614174001',
            dropoff_id: '789e0123-e89b-12d3-a456-426614174003',
            departure_date: '2024-03-21',
            quantity: 1,
          },
        ],
      };
      const expectedExternalOrder: Order = {
        ...mockOrder,
        customer_name: 'Jane Smith',
        customer_phone: '+84987654321',
        payment_method: PaymentMethod.QR_CODE,
        issued_by_system: 'api-client',
        external_system_name: undefined,
      };
      mockOrderService.createFromExternalSystem.mockResolvedValue(
        expectedExternalOrder,
      );

      // Act
      const actualResult = await controller.createFromExternalService(
        inputExternalOrderDto,
      );

      // Assert
      expect(actualResult).toEqual(expectedExternalOrder);
      expect(mockOrderService.createFromExternalSystem).toHaveBeenCalledWith(
        inputExternalOrderDto,
      );
      expect(actualResult.issued_by_system).toBe('api-client');
      expect(actualResult.external_system_name).toBeUndefined();
    });

    it('should handle service errors when creating external orders', async () => {
      // Arrange
      const inputExternalOrderDto: CreateExternalOrderDto = {
        system_id: 'error-system',
        customer_name: 'Error Customer',
        payment_method: PaymentMethod.CASH,
        tickets: [],
      };
      const mockError = new Error('Database connection failed');
      mockOrderService.createFromExternalSystem.mockRejectedValue(mockError);

      // Act & Assert
      await expect(
        controller.createFromExternalService(inputExternalOrderDto),
      ).rejects.toThrow('Database connection failed');
      expect(mockOrderService.createFromExternalSystem).toHaveBeenCalledWith(
        inputExternalOrderDto,
      );
    });
  });

  describe('findAll', () => {
    it('should return an array of orders', async () => {
      // Arrange
      const expectedOrders = [mockOrder];
      mockOrderService.findAll.mockResolvedValue(expectedOrders);

      // Act
      const actualResult = await controller.findAll();

      // Assert
      expect(actualResult).toEqual(expectedOrders);
      expect(mockOrderService.findAll).toHaveBeenCalled();
    });

    it('should return an empty array when no orders exist', async () => {
      // Arrange
      const expectedOrders: Order[] = [];
      mockOrderService.findAll.mockResolvedValue(expectedOrders);

      // Act
      const actualResult = await controller.findAll();

      // Assert
      expect(actualResult).toEqual(expectedOrders);
      expect(mockOrderService.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return an order by id', async () => {
      // Arrange
      const inputId = '123e4567-e89b-12d3-a456-426614174000';
      mockOrderService.findOne.mockResolvedValue(mockOrder);

      // Act
      const actualResult = await controller.findOne(inputId);

      // Assert
      expect(actualResult).toEqual(mockOrder);
      expect(mockOrderService.findOne).toHaveBeenCalledWith(inputId);
    });
  });

  describe('update', () => {
    it('should update an order', async () => {
      // Arrange
      const inputId = '123e4567-e89b-12d3-a456-426614174000';
      const inputUpdateOrderDto: UpdateOrderDto = {
        customer_name: 'Jane Doe',
        status: OrderStatus.CANCELLED,
      };
      const expectedUpdatedOrder: Order = {
        ...mockOrder,
        customer_name: 'Jane Doe',
        status: OrderStatus.CANCELLED,
        updated_at: new Date('2024-03-21T10:00:00Z'),
      };
      mockOrderService.update.mockResolvedValue(expectedUpdatedOrder);

      // Act
      const actualResult = await controller.update(
        inputId,
        inputUpdateOrderDto,
      );

      // Assert
      expect(actualResult).toEqual(expectedUpdatedOrder);
      expect(mockOrderService.update).toHaveBeenCalledWith(
        inputId,
        inputUpdateOrderDto,
      );
    });

    it('should update order with partial data', async () => {
      // Arrange
      const inputId = '123e4567-e89b-12d3-a456-426614174000';
      const inputUpdateOrderDto: UpdateOrderDto = {
        status: OrderStatus.PENDING,
      };
      const expectedUpdatedOrder: Order = {
        ...mockOrder,
        status: OrderStatus.PENDING,
        updated_at: new Date('2024-03-21T10:00:00Z'),
      };
      mockOrderService.update.mockResolvedValue(expectedUpdatedOrder);

      // Act
      const actualResult = await controller.update(
        inputId,
        inputUpdateOrderDto,
      );

      // Assert
      expect(actualResult).toEqual(expectedUpdatedOrder);
      expect(mockOrderService.update).toHaveBeenCalledWith(
        inputId,
        inputUpdateOrderDto,
      );
    });

    it('should update order email', async () => {
      // Arrange
      const inputId = '123e4567-e89b-12d3-a456-426614174000';
      const inputUpdateOrderDto: UpdateOrderDto = {
        customer_email: 'newemail@example.com',
      };
      const expectedUpdatedOrder: Order = {
        ...mockOrder,
        customer_email: 'newemail@example.com',
        updated_at: new Date('2024-03-21T10:00:00Z'),
      };
      mockOrderService.update.mockResolvedValue(expectedUpdatedOrder);

      // Act
      const actualResult = await controller.update(
        inputId,
        inputUpdateOrderDto,
      );

      // Assert
      expect(actualResult).toEqual(expectedUpdatedOrder);
      expect(mockOrderService.update).toHaveBeenCalledWith(
        inputId,
        inputUpdateOrderDto,
      );
    });
  });

  describe('remove', () => {
    it('should remove an order', async () => {
      // Arrange
      const inputId = '123e4567-e89b-12d3-a456-426614174000';
      mockOrderService.remove.mockResolvedValue();

      // Act
      await controller.remove(inputId);

      // Assert
      expect(mockOrderService.remove).toHaveBeenCalledWith(inputId);
    });
  });

  describe('getStatistics', () => {
    const mockStatisticsResponse: OrderStatisticsResponseDto = {
      by_employee: [
        {
          employee_id: 'employee-123',
          employee_name: 'John Doe',
          total_tickets_issued: 10,
          total_qr_amount: 500000,
          total_cash_amount: 300000,
          total_amount: 800000,
        },
      ],
      by_payment_method: [
        {
          payment_method: PaymentMethod.CASH,
          total_amount: 300000,
          order_count: 3,
        },
        {
          payment_method: PaymentMethod.QR_CODE,
          total_amount: 500000,
          order_count: 5,
        },
      ],
      total_tickets_issued: 10,
      total_amount: 800000,
      date_range: '2024-03-20 to 2024-03-21',
    };

    const mockUser = {
      id: 'user-123',
      role: 'manager',
    };

    const mockRequest = {
      user: mockUser,
    };

    it('should return order statistics without filters', async () => {
      // Arrange
      const queryDto: OrderStatisticsQueryDto = {};
      mockOrderService.getOrderStatistics.mockResolvedValue(
        mockStatisticsResponse,
      );

      // Act
      const result = await controller.getStatistics(queryDto, mockRequest);

      // Assert
      expect(result).toEqual(mockStatisticsResponse);
      expect(mockOrderService.getOrderStatistics).toHaveBeenCalledWith(
        queryDto,
        mockUser.id,
        mockUser.role,
      );
    });

    it('should return order statistics with date filters', async () => {
      // Arrange
      const queryDto: OrderStatisticsQueryDto = {
        start_date: '2024-03-20',
        end_date: '2024-03-21',
      };
      mockOrderService.getOrderStatistics.mockResolvedValue(
        mockStatisticsResponse,
      );

      // Act
      const result = await controller.getStatistics(queryDto, mockRequest);

      // Assert
      expect(result).toEqual(mockStatisticsResponse);
      expect(mockOrderService.getOrderStatistics).toHaveBeenCalledWith(
        queryDto,
        mockUser.id,
        mockUser.role,
      );
    });

    it('should return order statistics with employee_id filter', async () => {
      // Arrange
      const queryDto: OrderStatisticsQueryDto = {
        employee_id: 'employee-123',
      };
      mockOrderService.getOrderStatistics.mockResolvedValue(
        mockStatisticsResponse,
      );

      // Act
      const result = await controller.getStatistics(queryDto, mockRequest);

      // Assert
      expect(result).toEqual(mockStatisticsResponse);
      expect(mockOrderService.getOrderStatistics).toHaveBeenCalledWith(
        queryDto,
        mockUser.id,
        mockUser.role,
      );
    });

    it('should return order statistics with ticket_issuer_id filter', async () => {
      // Arrange
      const queryDto: OrderStatisticsQueryDto = {
        ticket_issuer_id: 'ticket-issuer-456',
      };
      mockOrderService.getOrderStatistics.mockResolvedValue(
        mockStatisticsResponse,
      );

      // Act
      const result = await controller.getStatistics(queryDto, mockRequest);

      // Assert
      expect(result).toEqual(mockStatisticsResponse);
      expect(mockOrderService.getOrderStatistics).toHaveBeenCalledWith(
        queryDto,
        mockUser.id,
        mockUser.role,
      );
    });

    it('should return order statistics with all filters', async () => {
      // Arrange
      const queryDto: OrderStatisticsQueryDto = {
        start_date: '2024-03-20',
        end_date: '2024-03-21',
        employee_id: 'employee-123',
        ticket_issuer_id: 'ticket-issuer-456',
      };
      mockOrderService.getOrderStatistics.mockResolvedValue(
        mockStatisticsResponse,
      );

      // Act
      const result = await controller.getStatistics(queryDto, mockRequest);

      // Assert
      expect(result).toEqual(mockStatisticsResponse);
      expect(mockOrderService.getOrderStatistics).toHaveBeenCalledWith(
        queryDto,
        mockUser.id,
        mockUser.role,
      );
    });

    it('should handle service errors when getting statistics', async () => {
      // Arrange
      const queryDto: OrderStatisticsQueryDto = {};
      const mockError = new Error('Database query failed');
      mockOrderService.getOrderStatistics.mockRejectedValue(mockError);

      // Act & Assert
      await expect(
        controller.getStatistics(queryDto, mockRequest),
      ).rejects.toThrow('Database query failed');
      expect(mockOrderService.getOrderStatistics).toHaveBeenCalledWith(
        queryDto,
        mockUser.id,
        mockUser.role,
      );
    });
  });
});
