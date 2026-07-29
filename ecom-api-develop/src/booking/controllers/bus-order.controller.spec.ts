import { Test, TestingModule } from '@nestjs/testing';
import { BusOrderController } from './bus-order.controller';
import { BusOrderService } from '../services/bus-order.service';
import { BusOrderFiltersDto } from '../dto/bus-order-filters.dto';
import { BusOrder, BusOrderStatus } from '../entities/bus-order.entity';
import { BusOrderResponseDto } from '../dto/bus-order-response.dto';
import { ValidationPipe } from '@nestjs/common';

describe('BusOrderController', () => {
  let controller: BusOrderController;

  const mockBusOrderService = {
    getAllOrdersWithFilters: jest.fn(),
    mapToResponseDto: jest.fn(),
    createBusOrder: jest.fn(),
    getOrderById: jest.fn(),
    updatePaymentStatus: jest.fn(),
    lookupTicket: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BusOrderController],
      providers: [
        {
          provide: BusOrderService,
          useValue: mockBusOrderService,
        },
      ],
    }).compile();

    controller = module.get<BusOrderController>(BusOrderController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllOrders', () => {
    const mockOrder: BusOrder = {
      id: '1',
      order_number: 'BO202412300001',
      customer_name: 'John Doe',
      customer_phone: '+84901234567',
      status: BusOrderStatus.CONFIRMED,
      total_amount: 250000,
      tickets: [
        {
          id: '1',
          ticket_number: 'TKT-20241230-0001',
          departure_date: '2024-12-30',
        },
      ],
    } as BusOrder;

    const mockResponseDto: BusOrderResponseDto = {
      id: '1',
      order_number: 'BO202412300001',
      customer_name: 'John Doe',
      customer_phone: '+84901234567',
      status: BusOrderStatus.CONFIRMED,
      total_amount: 250000,
      tickets: [
        {
          id: '1',
          ticket_number: 'TKT-20241230-0001',
          departure_date: '2024-12-30',
        },
      ],
    } as BusOrderResponseDto;

    beforeEach(() => {
      mockBusOrderService.mapToResponseDto.mockReturnValue(mockResponseDto);
    });

    it('should return orders with default pagination when no filters provided', async () => {
      const filters: BusOrderFiltersDto = {};
      const mockServiceResult = {
        orders: [mockOrder],
        total: 1,
      };

      mockBusOrderService.getAllOrdersWithFilters.mockResolvedValue(
        mockServiceResult,
      );

      const result = await controller.getAllOrders(filters);

      expect(mockBusOrderService.getAllOrdersWithFilters).toHaveBeenCalledWith(
        filters,
      );
      expect(mockBusOrderService.mapToResponseDto).toHaveBeenCalledWith(
        mockOrder,
      );
      expect(result).toEqual({
        orders: [mockResponseDto],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      });
    });

    it('should apply ticket number filter', async () => {
      const filters: BusOrderFiltersDto = {
        ticket_number: 'TKT-20241230-0001',
        page: 1,
        limit: 20,
      };
      const mockServiceResult = {
        orders: [mockOrder],
        total: 1,
      };

      mockBusOrderService.getAllOrdersWithFilters.mockResolvedValue(
        mockServiceResult,
      );

      const result = await controller.getAllOrders(filters);

      expect(mockBusOrderService.getAllOrdersWithFilters).toHaveBeenCalledWith(
        filters,
      );
      expect(result).toEqual({
        orders: [mockResponseDto],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      });
    });

    it('should apply departure date filter', async () => {
      const filters: BusOrderFiltersDto = {
        departure_date: '2024-12-30',
        page: 1,
        limit: 20,
      };
      const mockServiceResult = {
        orders: [mockOrder],
        total: 1,
      };

      mockBusOrderService.getAllOrdersWithFilters.mockResolvedValue(
        mockServiceResult,
      );

      const result = await controller.getAllOrders(filters);

      expect(mockBusOrderService.getAllOrdersWithFilters).toHaveBeenCalledWith(
        filters,
      );
      expect(result).toEqual({
        orders: [mockResponseDto],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      });
    });

    it('should apply status filter', async () => {
      const filters: BusOrderFiltersDto = {
        status: BusOrderStatus.CONFIRMED,
        page: 1,
        limit: 20,
      };
      const mockServiceResult = {
        orders: [mockOrder],
        total: 1,
      };

      mockBusOrderService.getAllOrdersWithFilters.mockResolvedValue(
        mockServiceResult,
      );

      const result = await controller.getAllOrders(filters);

      expect(mockBusOrderService.getAllOrdersWithFilters).toHaveBeenCalledWith(
        filters,
      );
      expect(result).toEqual({
        orders: [mockResponseDto],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      });
    });

    it('should apply multiple filters together', async () => {
      const filters: BusOrderFiltersDto = {
        ticket_number: 'TKT-20241230',
        departure_date: '2024-12-30',
        status: BusOrderStatus.CONFIRMED,
        order_number: 'BO202412300001',
        customer_name: 'John Doe',
        customer_phone: '+84901234567',
        page: 2,
        limit: 10,
      };
      const mockServiceResult = {
        orders: [mockOrder],
        total: 1,
      };

      mockBusOrderService.getAllOrdersWithFilters.mockResolvedValue(
        mockServiceResult,
      );

      const result = await controller.getAllOrders(filters);

      expect(mockBusOrderService.getAllOrdersWithFilters).toHaveBeenCalledWith(
        filters,
      );
      expect(result).toEqual({
        orders: [mockResponseDto],
        total: 1,
        page: 2,
        limit: 10,
        totalPages: 1,
      });
    });

    it('should handle custom pagination', async () => {
      const filters: BusOrderFiltersDto = {
        page: 3,
        limit: 5,
      };
      const mockServiceResult = {
        orders: [mockOrder],
        total: 15,
      };

      mockBusOrderService.getAllOrdersWithFilters.mockResolvedValue(
        mockServiceResult,
      );

      const result = await controller.getAllOrders(filters);

      expect(mockBusOrderService.getAllOrdersWithFilters).toHaveBeenCalledWith(
        filters,
      );
      expect(result).toEqual({
        orders: [mockResponseDto],
        total: 15,
        page: 3,
        limit: 5,
        totalPages: 3,
      });
    });

    it('should handle empty results', async () => {
      const filters: BusOrderFiltersDto = {
        ticket_number: 'NONEXISTENT',
      };
      const mockServiceResult = {
        orders: [],
        total: 0,
      };

      mockBusOrderService.getAllOrdersWithFilters.mockResolvedValue(
        mockServiceResult,
      );

      const result = await controller.getAllOrders(filters);

      expect(mockBusOrderService.getAllOrdersWithFilters).toHaveBeenCalledWith(
        filters,
      );
      expect(result).toEqual({
        orders: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      });
    });

    it('should calculate total pages correctly', async () => {
      const filters: BusOrderFiltersDto = {
        page: 1,
        limit: 3,
      };
      const mockServiceResult = {
        orders: [mockOrder, mockOrder, mockOrder],
        total: 10,
      };

      mockBusOrderService.getAllOrdersWithFilters.mockResolvedValue(
        mockServiceResult,
      );

      const result = await controller.getAllOrders(filters);

      expect(result.totalPages).toBe(4); // Math.ceil(10 / 3) = 4
    });

    it('should map all orders to response DTOs', async () => {
      const filters: BusOrderFiltersDto = {};
      const mockOrders = [mockOrder, { ...mockOrder, id: '2' }];
      const mockServiceResult = {
        orders: mockOrders,
        total: 2,
      };

      mockBusOrderService.getAllOrdersWithFilters.mockResolvedValue(
        mockServiceResult,
      );

      const result = await controller.getAllOrders(filters);

      expect(mockBusOrderService.mapToResponseDto).toHaveBeenCalledTimes(2);
      expect(mockBusOrderService.mapToResponseDto).toHaveBeenCalledWith(
        mockOrders[0],
      );
      expect(mockBusOrderService.mapToResponseDto).toHaveBeenCalledWith(
        mockOrders[1],
      );
      expect(result.orders).toHaveLength(2);
    });

    it('should handle service errors', async () => {
      const filters: BusOrderFiltersDto = {};
      const error = new Error('Database connection failed');

      mockBusOrderService.getAllOrdersWithFilters.mockRejectedValue(error);

      await expect(controller.getAllOrders(filters)).rejects.toThrow(
        'Database connection failed',
      );
    });

    it('should use default values when filters are undefined', async () => {
      const filters: BusOrderFiltersDto = {
        page: undefined,
        limit: undefined,
      };
      const mockServiceResult = {
        orders: [mockOrder],
        total: 1,
      };

      mockBusOrderService.getAllOrdersWithFilters.mockResolvedValue(
        mockServiceResult,
      );

      const result = await controller.getAllOrders(filters);

      expect(result.page).toBe(1);
      expect(result.limit).toBe(20);
      expect(result.totalPages).toBe(1);
    });
  });
});

// Additional integration test with ValidationPipe
describe('BusOrderController - ValidationPipe Integration', () => {
  let validationPipe: ValidationPipe;

  const mockBusOrderService = {
    getAllOrdersWithFilters: jest.fn(),
    mapToResponseDto: jest.fn(),
  };

  beforeEach(async () => {
    validationPipe = new ValidationPipe({ transform: true });
  });

  it('should transform and validate query parameters', async () => {
    const rawQuery = {
      page: '2',
      limit: '10',
      ticket_number: 'TKT-20241230-0001',
      departure_date: '2024-12-30',
      status: 'confirmed',
    };

    const transformedDto = await validationPipe.transform(rawQuery, {
      type: 'query',
      metatype: BusOrderFiltersDto,
    });

    expect(transformedDto.page).toBe(2);
    expect(transformedDto.limit).toBe(10);
    expect(typeof transformedDto.page).toBe('number');
    expect(typeof transformedDto.limit).toBe('number');
    expect(transformedDto.ticket_number).toBe('TKT-20241230-0001');
    expect(transformedDto.departure_date).toBe('2024-12-30');
    expect(transformedDto.status).toBe('confirmed');
  });
});
