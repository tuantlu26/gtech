import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SelectQueryBuilder } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { BusOrderService } from './bus-order.service';
import { BusOrder, BusOrderStatus } from '../entities/bus-order.entity';
import { BusTicket } from '../entities/bus-ticket.entity';
import { BusOrderFiltersDto } from '../dto/bus-order-filters.dto';
import { MicroserviceClientService } from '../../shared/services/microservice-client.service';
import { TransportMicroserviceService } from '../../shared/services/transport-microservice.service';
import { BidvOpenApiService } from '../../bidv-openapi/bidv-openapi.service';

describe('BusOrderService - getAllOrdersWithFilters', () => {
  let service: BusOrderService;
  let mockQueryBuilder: SelectQueryBuilder<BusOrder>;

  const mockBusOrderRepository = {
    createQueryBuilder: jest.fn(),
    findAndCount: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };

  const mockBusTicketRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };

  const mockMicroserviceClientService = {
    request: jest.fn(),
  };

  const mockTransportMicroserviceService = {
    submitOrder: jest.fn(),
  };

  const mockBidvOpenApiService = {
    generateQrCode: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    // Mock query builder methods
    mockQueryBuilder = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
    } as any;

    mockBusOrderRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BusOrderService,
        {
          provide: getRepositoryToken(BusOrder),
          useValue: mockBusOrderRepository,
        },
        {
          provide: getRepositoryToken(BusTicket),
          useValue: mockBusTicketRepository,
        },
        {
          provide: MicroserviceClientService,
          useValue: mockMicroserviceClientService,
        },
        {
          provide: TransportMicroserviceService,
          useValue: mockTransportMicroserviceService,
        },
        {
          provide: BidvOpenApiService,
          useValue: mockBidvOpenApiService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<BusOrderService>(BusOrderService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllOrdersWithFilters', () => {
    const mockOrders: BusOrder[] = [
      {
        id: '1',
        order_number: 'BO202412300001',
        customer_name: 'John Doe',
        customer_phone: '+84901234567',
        status: BusOrderStatus.CONFIRMED,
        tickets: [
          {
            id: '1',
            ticket_number: 'TKT-20241230-0001',
            departure_date: '2024-12-30',
          },
        ],
      } as BusOrder,
      {
        id: '2',
        order_number: 'BO202412300002',
        customer_name: 'Jane Smith',
        customer_phone: '+84901234568',
        status: BusOrderStatus.PENDING,
        tickets: [
          {
            id: '2',
            ticket_number: 'TKT-20241231-0001',
            departure_date: '2024-12-31',
          },
        ],
      } as BusOrder,
    ];

    it('should return all orders with default pagination when no filters applied', async () => {
      const filters: BusOrderFiltersDto = {};
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockResolvedValue([
        mockOrders,
        2,
      ]);

      const result = await service.getAllOrdersWithFilters(filters);

      expect(mockBusOrderRepository.createQueryBuilder).toHaveBeenCalledWith(
        'order',
      );
      expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
        'order.tickets',
        'ticket',
      );
      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith(
        'order.created_at',
        'DESC',
      );
      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(0);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(20);
      expect(result).toEqual({ orders: mockOrders, total: 2 });
    });

    it('should apply ticket number filter', async () => {
      const filters: BusOrderFiltersDto = { ticket_number: 'TKT-20241230' };
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockResolvedValue([
        [mockOrders[0]],
        1,
      ]);

      const result = await service.getAllOrdersWithFilters(filters);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ticket.ticket_number ILIKE :ticketNumber',
        { ticketNumber: '%TKT-20241230%' },
      );
      expect(result).toEqual({ orders: [mockOrders[0]], total: 1 });
    });

    it('should apply departure date filter', async () => {
      const filters: BusOrderFiltersDto = { departure_date: '2024-12-30' };
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockResolvedValue([
        [mockOrders[0]],
        1,
      ]);

      const result = await service.getAllOrdersWithFilters(filters);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ticket.departure_date = :departureDate',
        { departureDate: '2024-12-30' },
      );
      expect(result).toEqual({ orders: [mockOrders[0]], total: 1 });
    });

    it('should apply status filter', async () => {
      const filters: BusOrderFiltersDto = { status: BusOrderStatus.CONFIRMED };
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockResolvedValue([
        [mockOrders[0]],
        1,
      ]);

      const result = await service.getAllOrdersWithFilters(filters);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order.status = :status',
        { status: BusOrderStatus.CONFIRMED },
      );
      expect(result).toEqual({ orders: [mockOrders[0]], total: 1 });
    });

    it('should apply order number filter', async () => {
      const filters: BusOrderFiltersDto = { order_number: 'BO202412300001' };
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockResolvedValue([
        [mockOrders[0]],
        1,
      ]);

      const result = await service.getAllOrdersWithFilters(filters);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order.order_number ILIKE :orderNumber',
        { orderNumber: '%BO202412300001%' },
      );
      expect(result).toEqual({ orders: [mockOrders[0]], total: 1 });
    });

    it('should apply customer name filter', async () => {
      const filters: BusOrderFiltersDto = { customer_name: 'John' };
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockResolvedValue([
        [mockOrders[0]],
        1,
      ]);

      const result = await service.getAllOrdersWithFilters(filters);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order.customer_name ILIKE :customerName',
        { customerName: '%John%' },
      );
      expect(result).toEqual({ orders: [mockOrders[0]], total: 1 });
    });

    it('should apply customer phone filter', async () => {
      const filters: BusOrderFiltersDto = { customer_phone: '+8490123456' };
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockResolvedValue([
        [mockOrders[0]],
        1,
      ]);

      const result = await service.getAllOrdersWithFilters(filters);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order.customer_phone ILIKE :customerPhone',
        { customerPhone: '%+8490123456%' },
      );
      expect(result).toEqual({ orders: [mockOrders[0]], total: 1 });
    });

    it('should apply custom pagination', async () => {
      const filters: BusOrderFiltersDto = { page: 2, limit: 10 };
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockResolvedValue([
        mockOrders,
        2,
      ]);

      const result = await service.getAllOrdersWithFilters(filters);

      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(10);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(10);
      expect(result).toEqual({ orders: mockOrders, total: 2 });
    });

    it('should apply multiple filters together', async () => {
      const filters: BusOrderFiltersDto = {
        ticket_number: 'TKT-20241230',
        status: BusOrderStatus.CONFIRMED,
        customer_name: 'John',
        page: 1,
        limit: 5,
      };
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockResolvedValue([
        [mockOrders[0]],
        1,
      ]);

      const result = await service.getAllOrdersWithFilters(filters);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ticket.ticket_number ILIKE :ticketNumber',
        { ticketNumber: '%TKT-20241230%' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order.status = :status',
        { status: BusOrderStatus.CONFIRMED },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order.customer_name ILIKE :customerName',
        { customerName: '%John%' },
      );
      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(0);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(5);
      expect(result).toEqual({ orders: [mockOrders[0]], total: 1 });
    });

    it('should handle empty results', async () => {
      const filters: BusOrderFiltersDto = { ticket_number: 'NONEXISTENT' };
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockResolvedValue([
        [],
        0,
      ]);

      const result = await service.getAllOrdersWithFilters(filters);

      expect(result).toEqual({ orders: [], total: 0 });
    });

    it('should skip filters with undefined values', async () => {
      const filters: BusOrderFiltersDto = {
        ticket_number: undefined,
        departure_date: undefined,
        status: undefined,
        order_number: 'BO202412300001',
      };
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockResolvedValue([
        [mockOrders[0]],
        1,
      ]);

      const result = await service.getAllOrdersWithFilters(filters);

      // Should only apply the order_number filter
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledTimes(1);
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'order.order_number ILIKE :orderNumber',
        { orderNumber: '%BO202412300001%' },
      );
      expect(result).toEqual({ orders: [mockOrders[0]], total: 1 });
    });

    it('should handle database errors gracefully', async () => {
      const filters: BusOrderFiltersDto = { ticket_number: 'TKT-20241230' };
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockRejectedValue(
        new Error('Database error'),
      );

      await expect(service.getAllOrdersWithFilters(filters)).rejects.toThrow(
        'Database error',
      );
    });
  });
});
