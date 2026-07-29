import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { BusOrderController } from './bus-order.controller';
import { BusOrderService } from '../services/bus-order.service';
import {
  BusOrder,
  BusOrderStatus,
  PaymentStatus,
} from '../entities/bus-order.entity';

describe('BusOrderController - QR Status Endpoint', () => {
  let controller: BusOrderController;

  const mockBusOrderService = {
    getOrderById: jest.fn(),
    markOrderAsFailed: jest.fn(),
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

    jest.clearAllMocks();
  });

  describe('getQrStatus', () => {
    const orderId = '123e4567-e89b-12d3-a456-426614174000';

    it('should return QR status for valid order with unexpired QR code', async () => {
      const futureTime = new Date(Date.now() + 45 * 1000); // 45 seconds in future
      const mockOrder: Partial<BusOrder> = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        payment_status: PaymentStatus.PENDING,
        qr_code_expires_at: futureTime,
      };

      mockBusOrderService.getOrderById.mockResolvedValue(mockOrder);

      const result = await controller.getQrStatus(orderId);

      expect(result).toEqual({
        orderId,
        isExpired: false,
        remainingTimeSeconds: expect.any(Number),
        expiresAt: futureTime,
        orderStatus: 'pending',
      });

      expect(result.remainingTimeSeconds).toBeGreaterThan(44);
      expect(result.remainingTimeSeconds).toBeLessThan(46);
      expect(mockBusOrderService.markOrderAsFailed).not.toHaveBeenCalled();
    });

    it('should return expired status and mark order as failed for expired QR code', async () => {
      const expiredTime = new Date(Date.now() - 10 * 1000); // 10 seconds ago
      const mockOrder: Partial<BusOrder> = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        payment_status: PaymentStatus.PENDING,
        qr_code_expires_at: expiredTime,
      };

      mockBusOrderService.getOrderById.mockResolvedValue(mockOrder);

      const result = await controller.getQrStatus(orderId);

      expect(result).toEqual({
        orderId,
        isExpired: true,
        remainingTimeSeconds: 0,
        expiresAt: expiredTime,
        orderStatus: 'pending',
        message:
          'QR code has expired. Order has been marked as failed. Please create a new order.',
      });

      expect(mockBusOrderService.markOrderAsFailed).toHaveBeenCalledWith(
        orderId,
        'QR code expired',
      );
    });

    it('should not mark order as failed if already paid', async () => {
      const expiredTime = new Date(Date.now() - 10 * 1000);
      const mockOrder: Partial<BusOrder> = {
        id: orderId,
        status: BusOrderStatus.CONFIRMED,
        payment_status: PaymentStatus.PAID, // Already paid
        qr_code_expires_at: expiredTime,
      };

      mockBusOrderService.getOrderById.mockResolvedValue(mockOrder);

      const result = await controller.getQrStatus(orderId);

      expect(result).toEqual({
        orderId,
        isExpired: true,
        remainingTimeSeconds: 0,
        expiresAt: expiredTime,
        orderStatus: 'confirmed',
        message:
          'QR code has expired. Order has been marked as failed. Please create a new order.',
      });

      // Should not mark as failed since it's already paid
      expect(mockBusOrderService.markOrderAsFailed).not.toHaveBeenCalled();
    });

    it('should not mark order as failed if status is not pending', async () => {
      const expiredTime = new Date(Date.now() - 10 * 1000);
      const mockOrder: Partial<BusOrder> = {
        id: orderId,
        status: BusOrderStatus.CONFIRMED, // Not pending
        payment_status: PaymentStatus.PENDING,
        qr_code_expires_at: expiredTime,
      };

      mockBusOrderService.getOrderById.mockResolvedValue(mockOrder);

      const result = await controller.getQrStatus(orderId);

      expect(result.isExpired).toBe(true);
      expect(mockBusOrderService.markOrderAsFailed).not.toHaveBeenCalled();
    });

    it('should handle order with no QR expiration time (backwards compatibility)', async () => {
      const mockOrder: Partial<BusOrder> = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        payment_status: PaymentStatus.PENDING,
        qr_code_expires_at: null, // No expiration set
      };

      mockBusOrderService.getOrderById.mockResolvedValue(mockOrder);

      const result = await controller.getQrStatus(orderId);

      expect(result).toEqual({
        orderId,
        isExpired: false,
        remainingTimeSeconds: 0,
        expiresAt: null,
        orderStatus: 'pending',
      });

      expect(mockBusOrderService.markOrderAsFailed).not.toHaveBeenCalled();
    });

    it('should handle order with undefined QR expiration time', async () => {
      const mockOrder: Partial<BusOrder> = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        payment_status: PaymentStatus.PENDING,
        qr_code_expires_at: undefined,
      };

      mockBusOrderService.getOrderById.mockResolvedValue(mockOrder);

      const result = await controller.getQrStatus(orderId);

      expect(result).toEqual({
        orderId,
        isExpired: false,
        remainingTimeSeconds: 0,
        expiresAt: undefined,
        orderStatus: 'pending',
      });
    });

    it('should throw NotFoundException when order does not exist', async () => {
      mockBusOrderService.getOrderById.mockResolvedValue(null);

      await expect(controller.getQrStatus(orderId)).rejects.toThrow(
        NotFoundException,
      );
      await expect(controller.getQrStatus(orderId)).rejects.toThrow(
        'Order not found',
      );

      expect(mockBusOrderService.markOrderAsFailed).not.toHaveBeenCalled();
    });

    it('should handle edge case - QR code expiring exactly now', async () => {
      const nowTime = new Date(); // Current time
      const mockOrder: Partial<BusOrder> = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        payment_status: PaymentStatus.PENDING,
        qr_code_expires_at: nowTime,
      };

      mockBusOrderService.getOrderById.mockResolvedValue(mockOrder);

      // Add small delay to ensure we're past the expiration time
      await new Promise((resolve) => setTimeout(resolve, 10));

      const result = await controller.getQrStatus(orderId);

      expect(result.isExpired).toBe(true);
      expect(result.remainingTimeSeconds).toBe(0);
      expect(mockBusOrderService.markOrderAsFailed).toHaveBeenCalled();
    });

    it('should handle various order statuses correctly', async () => {
      const futureTime = new Date(Date.now() + 30 * 1000);

      const testCases = [
        { status: BusOrderStatus.PENDING, expected: 'pending' },
        { status: BusOrderStatus.CONFIRMED, expected: 'confirmed' },
        { status: BusOrderStatus.COMPLETED, expected: 'completed' },
        { status: BusOrderStatus.CANCELLED, expected: 'cancelled' },
        { status: BusOrderStatus.FAILED, expected: 'failed' },
      ];

      for (const testCase of testCases) {
        const mockOrder: Partial<BusOrder> = {
          id: orderId,
          status: testCase.status,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: futureTime,
        };

        mockBusOrderService.getOrderById.mockResolvedValue(mockOrder);

        const result = await controller.getQrStatus(orderId);

        expect(result.orderStatus).toBe(testCase.expected);
      }
    });

    it('should handle very small remaining time correctly', async () => {
      const almostExpiredTime = new Date(Date.now() + 0.9 * 1000); // 0.9 seconds
      const mockOrder: Partial<BusOrder> = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        payment_status: PaymentStatus.PENDING,
        qr_code_expires_at: almostExpiredTime,
      };

      mockBusOrderService.getOrderById.mockResolvedValue(mockOrder);

      const result = await controller.getQrStatus(orderId);

      expect(result.isExpired).toBe(false);
      expect(result.remainingTimeSeconds).toBe(0); // Should floor to 0
    });

    it('should include message only when QR code is expired', async () => {
      // Test with valid QR code
      const futureTime = new Date(Date.now() + 30 * 1000);
      const validOrder: Partial<BusOrder> = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        payment_status: PaymentStatus.PENDING,
        qr_code_expires_at: futureTime,
      };

      mockBusOrderService.getOrderById.mockResolvedValue(validOrder);

      const validResult = await controller.getQrStatus(orderId);
      expect(validResult).not.toHaveProperty('message');

      // Test with expired QR code
      const expiredTime = new Date(Date.now() - 10 * 1000);
      const expiredOrder: Partial<BusOrder> = {
        id: orderId,
        status: BusOrderStatus.PENDING,
        payment_status: PaymentStatus.PENDING,
        qr_code_expires_at: expiredTime,
      };

      mockBusOrderService.getOrderById.mockResolvedValue(expiredOrder);

      const expiredResult = await controller.getQrStatus(orderId);
      expect(expiredResult).toHaveProperty('message');
      expect(expiredResult.message).toBe(
        'QR code has expired. Order has been marked as failed. Please create a new order.',
      );
    });
  });
});
