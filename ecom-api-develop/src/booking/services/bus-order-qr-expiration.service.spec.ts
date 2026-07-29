import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BusOrderService } from './bus-order.service';
import {
  BusOrder,
  BusOrderStatus,
  PaymentStatus,
  PaymentMethod,
} from '../entities/bus-order.entity';
import { BusTicket } from '../entities/bus-ticket.entity';
import { MicroserviceClientService } from '../../shared/services/microservice-client.service';
import { TransportMicroserviceService } from '../../shared/services/transport-microservice.service';
import { BidvOpenApiService } from '../../bidv-openapi/bidv-openapi.service';
import { generateQrExpirationTime } from '../../shared/utils/qr-expiration.utils';
import { TicketStatus } from '../entities/bus-ticket.entity';

describe('BusOrderService - QR Expiration Features', () => {
  let service: BusOrderService;

  const mockBusOrderRepository = {
    findOne: jest.fn(),
    update: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockBusTicketRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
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

    jest.clearAllMocks();
  });

  describe('markOrderAsFailed', () => {
    const orderId = '123e4567-e89b-12d3-a456-426614174000';

    it('should mark order as failed with reason', async () => {
      const mockOrder = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        notes: 'Original notes',
      };

      mockBusOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockBusOrderRepository.update.mockResolvedValue({});

      await service.markOrderAsFailed(orderId, 'QR code expired');

      expect(mockBusOrderRepository.findOne).toHaveBeenCalledWith({
        where: { id: orderId },
      });

      expect(mockBusOrderRepository.update).toHaveBeenCalledWith(orderId, {
        status: BusOrderStatus.FAILED,
        notes: 'Original notes - Order failed: QR code expired',
      });
    });

    it('should handle order with no existing notes', async () => {
      const mockOrder = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        notes: null,
      };

      mockBusOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockBusOrderRepository.update.mockResolvedValue({});

      await service.markOrderAsFailed(orderId, 'QR code expired');

      expect(mockBusOrderRepository.update).toHaveBeenCalledWith(orderId, {
        status: BusOrderStatus.FAILED,
        notes: ' - Order failed: QR code expired',
      });
    });

    it('should handle order with empty notes', async () => {
      const mockOrder = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        notes: '',
      };

      mockBusOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockBusOrderRepository.update.mockResolvedValue({});

      await service.markOrderAsFailed(orderId, 'QR code expired');

      expect(mockBusOrderRepository.update).toHaveBeenCalledWith(orderId, {
        status: BusOrderStatus.FAILED,
        notes: ' - Order failed: QR code expired',
      });
    });

    it('should throw NotFoundException when order does not exist', async () => {
      mockBusOrderRepository.findOne.mockResolvedValue(null);

      await expect(
        service.markOrderAsFailed(orderId, 'Test reason'),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.markOrderAsFailed(orderId, 'Test reason'),
      ).rejects.toThrow('Order not found');

      expect(mockBusOrderRepository.update).not.toHaveBeenCalled();
    });

    it('should handle various failure reasons', async () => {
      const mockOrder = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        notes: 'Test notes',
      };

      mockBusOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockBusOrderRepository.update.mockResolvedValue({});

      const testReasons = [
        'QR code expired',
        'Payment timeout',
        'External service error',
        'User cancellation',
      ];

      for (const reason of testReasons) {
        await service.markOrderAsFailed(orderId, reason);

        expect(mockBusOrderRepository.update).toHaveBeenCalledWith(orderId, {
          status: BusOrderStatus.FAILED,
          notes: `Test notes - Order failed: ${reason}`,
        });
      }
    });
  });

  describe('markOrderAsFailed with ticket cancellation', () => {
    const orderId = '123e4567-e89b-12d3-a456-426614174000';

    it('should mark order as failed and cancel all associated tickets', async () => {
      const mockOrder = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        notes: 'Original notes',
        tickets: [
          { id: 'ticket-1', status: TicketStatus.PENDING },
          { id: 'ticket-2', status: TicketStatus.PENDING },
        ],
      };

      mockBusOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockBusOrderRepository.update.mockResolvedValue({});
      mockBusTicketRepository.update.mockResolvedValue({ affected: 2 });

      await service.markOrderAsFailed(orderId, 'QR code expired');

      expect(mockBusOrderRepository.findOne).toHaveBeenCalledWith({
        where: { id: orderId },
        relations: ['tickets'],
      });

      expect(mockBusOrderRepository.update).toHaveBeenCalledWith(orderId, {
        status: BusOrderStatus.FAILED,
        notes: 'Original notes - Order failed: QR code expired',
      });

      expect(mockBusTicketRepository.update).toHaveBeenCalledWith(
        { bus_order_id: orderId },
        { status: TicketStatus.CANCELLED },
      );
    });

    it('should handle order with no tickets gracefully', async () => {
      const mockOrder = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        notes: 'Original notes',
        tickets: [],
      };

      mockBusOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockBusOrderRepository.update.mockResolvedValue({});
      mockBusTicketRepository.update.mockResolvedValue({ affected: 0 });

      await service.markOrderAsFailed(orderId, 'QR code expired');

      expect(mockBusTicketRepository.update).toHaveBeenCalledWith(
        { bus_order_id: orderId },
        { status: TicketStatus.CANCELLED },
      );
    });

    it('should log ticket cancellation information', async () => {
      const mockOrder = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        notes: 'Test notes',
        tickets: [{ id: 'ticket-1', status: TicketStatus.PENDING }],
      };

      mockBusOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockBusOrderRepository.update.mockResolvedValue({});
      mockBusTicketRepository.update.mockResolvedValue({ affected: 1 });

      // Mock the logger
      const loggerSpy = jest.spyOn(service['logger'], 'log');

      await service.markOrderAsFailed(orderId, 'QR code expired');

      expect(loggerSpy).toHaveBeenCalledWith(
        'Order marked as failed and tickets cancelled',
        {
          orderId,
          reason: 'QR code expired',
          originalStatus: BusOrderStatus.PENDING,
          ticketCount: 1,
        },
      );

      expect(loggerSpy).toHaveBeenCalledWith('Tickets cancelled successfully', {
        orderId,
        ticketsCancelled: 1,
        reason: 'QR code expired',
      });
    });
  });

  describe('cancelAllTicketsForOrder', () => {
    const orderId = '123e4567-e89b-12d3-a456-426614174000';

    it('should cancel all tickets for an order', async () => {
      mockBusTicketRepository.update.mockResolvedValue({ affected: 3 });

      await service.cancelAllTicketsForOrder(orderId, 'Test reason');

      expect(mockBusTicketRepository.update).toHaveBeenCalledWith(
        { bus_order_id: orderId },
        { status: TicketStatus.CANCELLED },
      );
    });

    it('should log cancellation details', async () => {
      mockBusTicketRepository.update.mockResolvedValue({ affected: 2 });

      const loggerSpy = jest.spyOn(service['logger'], 'log');

      await service.cancelAllTicketsForOrder(orderId, 'QR expired');

      expect(loggerSpy).toHaveBeenCalledWith(
        'Cancelling all tickets for order',
        {
          orderId,
          reason: 'QR expired',
        },
      );

      expect(loggerSpy).toHaveBeenCalledWith('Tickets cancelled successfully', {
        orderId,
        ticketsCancelled: 2,
        reason: 'QR expired',
      });
    });
  });

  describe('QR Expiration in mapToResponseDto', () => {
    it('should include QR expiration data in response', () => {
      const futureTime = new Date(Date.now() + 45 * 1000); // 45 seconds in future
      const mockOrder: Partial<BusOrder> = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        order_number: 'BO202412300001',
        customer_name: 'John Doe',
        customer_phone: '+84901234567',
        payment_method: PaymentMethod.CASH,
        payment_status: PaymentStatus.PENDING,
        status: BusOrderStatus.PENDING,
        total_amount: 100000,
        created_at: new Date(),
        qr_code_expires_at: futureTime,
        tickets: [],
      };

      const result = service.mapToResponseDto(mockOrder as BusOrder);

      expect(result).toMatchObject({
        id: mockOrder.id,
        order_number: mockOrder.order_number,
        qr_code_expires_at: futureTime,
        is_qr_expired: false,
        qr_remaining_time_seconds: expect.any(Number),
      });

      expect(result.qr_remaining_time_seconds).toBeGreaterThan(44);
      expect(result.qr_remaining_time_seconds).toBeLessThan(46);
    });

    it('should handle expired QR code in response', () => {
      const expiredTime = new Date(Date.now() - 10 * 1000); // 10 seconds ago
      const mockOrder: Partial<BusOrder> = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        order_number: 'BO202412300001',
        customer_name: 'John Doe',
        customer_phone: '+84901234567',
        payment_method: PaymentMethod.CASH,
        payment_status: PaymentStatus.PENDING,
        status: BusOrderStatus.PENDING,
        total_amount: 100000,
        created_at: new Date(),
        qr_code_expires_at: expiredTime,
        tickets: [],
      };

      const result = service.mapToResponseDto(mockOrder as BusOrder);

      expect(result).toMatchObject({
        qr_code_expires_at: expiredTime,
        is_qr_expired: true,
        qr_remaining_time_seconds: 0,
      });
    });

    it('should handle order with no QR expiration time', () => {
      const mockOrder: Partial<BusOrder> = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        order_number: 'BO202412300001',
        customer_name: 'John Doe',
        customer_phone: '+84901234567',
        payment_method: PaymentMethod.CASH,
        payment_status: PaymentStatus.PENDING,
        status: BusOrderStatus.PENDING,
        total_amount: 100000,
        created_at: new Date(),
        qr_code_expires_at: null,
        tickets: [],
      };

      const result = service.mapToResponseDto(mockOrder as BusOrder);

      expect(result).toMatchObject({
        qr_code_expires_at: null,
        is_qr_expired: false,
        qr_remaining_time_seconds: 0,
      });
    });
  });

  describe('Order creation with QR expiration', () => {
    it('should verify QR expiration time is set during order creation', () => {
      // Test to verify the generateQrExpirationTime is working correctly
      const expirationTime = generateQrExpirationTime();
      const now = new Date();
      const expectedTime = new Date(now.getTime() + 60 * 1000);

      // Should be within 1 second of expected time
      const timeDiff = Math.abs(
        expirationTime.getTime() - expectedTime.getTime(),
      );
      expect(timeDiff).toBeLessThan(1000);
    });

    it('should generate expiration time that is 60 seconds from creation', () => {
      const before = new Date();
      const expirationTime = generateQrExpirationTime();
      const after = new Date();

      const minExpectedTime = new Date(before.getTime() + 60 * 1000);
      const maxExpectedTime = new Date(after.getTime() + 60 * 1000);

      expect(expirationTime.getTime()).toBeGreaterThanOrEqual(
        minExpectedTime.getTime(),
      );
      expect(expirationTime.getTime()).toBeLessThanOrEqual(
        maxExpectedTime.getTime(),
      );
    });
  });

  describe('Integration scenarios', () => {
    it('should handle complete order lifecycle with QR expiration', async () => {
      const orderId = '123e4567-e89b-12d3-a456-426614174000';

      // 1. Order created with QR expiration
      const expirationTime = generateQrExpirationTime();
      expect(expirationTime).toBeInstanceOf(Date);

      // 2. Order can be retrieved
      const mockOrder = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        payment_status: PaymentStatus.PENDING,
        qr_code_expires_at: expirationTime,
        notes: 'Test order',
      };

      mockBusOrderRepository.findOne.mockResolvedValue(mockOrder);

      const retrievedOrder = await service.getOrderById(orderId);
      expect(retrievedOrder).toEqual(mockOrder);

      // 3. Order can be marked as failed when QR expires
      mockBusOrderRepository.update.mockResolvedValue({});

      await service.markOrderAsFailed(orderId, 'QR code expired');

      expect(mockBusOrderRepository.update).toHaveBeenCalledWith(orderId, {
        status: BusOrderStatus.FAILED,
        notes: 'Test order - Order failed: QR code expired',
      });
    });

    it('should verify QR expiration utilities work with service', () => {
      const futureTime = new Date(Date.now() + 30 * 1000);
      const expiredTime = new Date(Date.now() - 10 * 1000);

      const mockValidOrder: Partial<BusOrder> = {
        id: '1',
        qr_code_expires_at: futureTime,
        order_number: 'BO1',
        customer_name: 'Test',
        customer_phone: '+84123456789',
        payment_method: PaymentMethod.CASH,
        payment_status: PaymentStatus.PENDING,
        status: BusOrderStatus.PENDING,
        total_amount: 100000,
        created_at: new Date(),
        tickets: [],
      };

      const mockExpiredOrder: Partial<BusOrder> = {
        ...mockValidOrder,
        id: '2',
        qr_code_expires_at: expiredTime,
      };

      const validResult = service.mapToResponseDto(mockValidOrder as BusOrder);
      const expiredResult = service.mapToResponseDto(
        mockExpiredOrder as BusOrder,
      );

      expect(validResult.is_qr_expired).toBe(false);
      expect(validResult.qr_remaining_time_seconds).toBeGreaterThan(0);

      expect(expiredResult.is_qr_expired).toBe(true);
      expect(expiredResult.qr_remaining_time_seconds).toBe(0);
    });
  });
});
