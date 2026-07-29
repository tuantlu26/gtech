import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BidvWebhookLogsService } from './bidv-webhook-logs.service';
import { BidvWebhookLog } from './entities/bidv-webhook-log.entity';
import {
  BusOrder,
  BusOrderStatus,
  PaymentStatus,
} from '../booking/entities/bus-order.entity';
import {
  FoodOrder,
  OrderStatus,
} from '../food-court/entities/food-order.entity';
import { BidvOpenApiService } from '../bidv-openapi/bidv-openapi.service';
import { MicroserviceClientService } from '../shared/services/microservice-client.service';
import { BIDV_WEBHOOK_RESPONSE } from './constants/bidv-webhook-logs.constant';
import { BidvWebhookPayBillDto } from './dto/bidv-webhook-logs.dto';

describe('BidvWebhookLogsService - QR Expiration', () => {
  let service: BidvWebhookLogsService;

  const mockBusOrderRepository = {
    findOne: jest.fn(),
    update: jest.fn(),
    save: jest.fn(),
  };

  const mockFoodOrderRepository = {
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    update: jest.fn(),
    save: jest.fn(),
  };

  const mockWebhookLogRepository = {
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockBidvOpenApiService = {
    isValidSignaturePayBill: jest.fn(),
    serviceId: 'test-service-id',
  };

  const mockMicroserviceClientService = {
    request: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BidvWebhookLogsService,
        {
          provide: getRepositoryToken(BidvWebhookLog),
          useValue: mockWebhookLogRepository,
        },
        {
          provide: getRepositoryToken(BusOrder),
          useValue: mockBusOrderRepository,
        },
        {
          provide: getRepositoryToken(FoodOrder),
          useValue: mockFoodOrderRepository,
        },
        {
          provide: BidvOpenApiService,
          useValue: mockBidvOpenApiService,
        },
        {
          provide: MicroserviceClientService,
          useValue: mockMicroserviceClientService,
        },
      ],
    }).compile();

    service = module.get<BidvWebhookLogsService>(BidvWebhookLogsService);

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('payBill - QR Expiration Validation', () => {
    const mockPayBillDto: BidvWebhookPayBillDto = {
      trans_id: 'TRANS123',
      trans_date: '2024-01-01',
      customer_id: 'CUST123',
      bill_id: 'BILL123',
      amount: '100000',
      checksum: 'valid-checksum',
    };

    beforeEach(() => {
      // Setup default mocks
      mockWebhookLogRepository.create.mockReturnValue({});
      mockWebhookLogRepository.save.mockResolvedValue({});
      mockBidvOpenApiService.isValidSignaturePayBill.mockReturnValue(true);
    });

    describe('Bus Order QR Expiration', () => {
      it('should mark bus order as failed when QR code has expired', async () => {
        const expiredTime = new Date(Date.now() - 10 * 1000); // 10 seconds ago
        const mockBusOrder = {
          id: 'bus-order-123',
          customer_id: 'CUST123',
          status: BusOrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: expiredTime,
          notes: 'Original notes',
          total_amount: 100000,
        };

        mockBusOrderRepository.findOne.mockResolvedValue(mockBusOrder);
        mockFoodOrderRepository.findOneBy.mockResolvedValue(null);

        const result = await service.payBill('test-url', {}, mockPayBillDto);

        expect(mockBusOrderRepository.update).toHaveBeenCalledWith(
          mockBusOrder.id,
          {
            status: BusOrderStatus.FAILED,
            notes: `Original notes - Payment failed: QR code expired at ${expiredTime.toISOString()}`,
          },
        );

        expect(result).toEqual(BIDV_WEBHOOK_RESPONSE.QR_CODE_EXPIRED);
      });

      it('should process bus order normally when QR code is still valid', async () => {
        const futureTime = new Date(Date.now() + 30 * 1000); // 30 seconds in future
        const mockBusOrder = {
          id: 'bus-order-123',
          customer_id: 'CUST123',
          status: BusOrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: futureTime,
          total_amount: 100000,
          tickets: [],
        };

        mockBusOrderRepository.findOne.mockResolvedValue(mockBusOrder);
        mockFoodOrderRepository.findOneBy.mockResolvedValue(null);
        mockBusOrderRepository.update.mockResolvedValue({});
        mockMicroserviceClientService.request.mockResolvedValue({
          id: 'external-123',
          status: 'confirmed',
        });

        const result = await service.payBill('test-url', {}, mockPayBillDto);

        expect(mockBusOrderRepository.update).not.toHaveBeenCalledWith(
          mockBusOrder.id,
          expect.objectContaining({
            status: BusOrderStatus.FAILED,
          }),
        );

        expect(result).toEqual(BIDV_WEBHOOK_RESPONSE.SUCCESS);
      });

      it('should handle bus order with no expiration time (backwards compatibility)', async () => {
        const mockBusOrder = {
          id: 'bus-order-123',
          customer_id: 'CUST123',
          status: BusOrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: null, // No expiration set
          total_amount: 100000,
          tickets: [],
        };

        mockBusOrderRepository.findOne.mockResolvedValue(mockBusOrder);
        mockFoodOrderRepository.findOneBy.mockResolvedValue(null);
        mockBusOrderRepository.update.mockResolvedValue({});
        mockMicroserviceClientService.request.mockResolvedValue({
          id: 'external-123',
          status: 'confirmed',
        });

        const result = await service.payBill('test-url', {}, mockPayBillDto);

        // Should not mark as failed since no expiration is set
        expect(mockBusOrderRepository.update).not.toHaveBeenCalledWith(
          mockBusOrder.id,
          expect.objectContaining({
            status: BusOrderStatus.FAILED,
          }),
        );

        expect(result).toEqual(BIDV_WEBHOOK_RESPONSE.SUCCESS);
      });

      it('should append to existing notes when marking order as failed', async () => {
        const expiredTime = new Date(Date.now() - 10 * 1000);
        const mockBusOrder = {
          id: 'bus-order-123',
          customer_id: 'CUST123',
          status: BusOrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: expiredTime,
          notes: 'Customer requested express delivery',
          total_amount: 100000,
        };

        mockBusOrderRepository.findOne.mockResolvedValue(mockBusOrder);
        mockFoodOrderRepository.findOneBy.mockResolvedValue(null);

        await service.payBill('test-url', {}, mockPayBillDto);

        expect(mockBusOrderRepository.update).toHaveBeenCalledWith(
          mockBusOrder.id,
          {
            status: BusOrderStatus.FAILED,
            notes: `Customer requested express delivery - Payment failed: QR code expired at ${expiredTime.toISOString()}`,
          },
        );
      });
    });

    describe('Food Order QR Expiration', () => {
      it('should mark food order as cancelled when QR code has expired', async () => {
        const expiredTime = new Date(Date.now() - 10 * 1000); // 10 seconds ago
        const mockFoodOrder = {
          id: 'food-order-123',
          customer_id: 'CUST123',
          status: OrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: expiredTime,
          special_instructions: 'No onions please',
          total_amount: 100000,
        };

        mockBusOrderRepository.findOne.mockResolvedValue(null);
        mockFoodOrderRepository.findOneBy.mockResolvedValue(mockFoodOrder);

        const result = await service.payBill('test-url', {}, mockPayBillDto);

        expect(mockFoodOrderRepository.update).toHaveBeenCalledWith(
          mockFoodOrder.id,
          {
            status: OrderStatus.CANCELLED,
            special_instructions: `No onions please - Payment failed: QR code expired at ${expiredTime.toISOString()}`,
          },
        );

        expect(result).toEqual(BIDV_WEBHOOK_RESPONSE.QR_CODE_EXPIRED);
      });

      it('should process food order normally when QR code is still valid', async () => {
        const futureTime = new Date(Date.now() + 30 * 1000); // 30 seconds in future
        const mockFoodOrder = {
          id: 'food-order-123',
          customer_id: 'CUST123',
          status: OrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: futureTime,
          total_amount: 100000,
        };

        mockBusOrderRepository.findOne.mockResolvedValue(null);
        mockFoodOrderRepository.findOneBy.mockResolvedValue(mockFoodOrder);
        mockFoodOrderRepository.update.mockResolvedValue({});

        const result = await service.payBill('test-url', {}, mockPayBillDto);

        expect(mockFoodOrderRepository.update).not.toHaveBeenCalledWith(
          mockFoodOrder.id,
          expect.objectContaining({
            status: OrderStatus.CANCELLED,
          }),
        );

        expect(result).toEqual(BIDV_WEBHOOK_RESPONSE.SUCCESS);
      });

      it('should handle food order with empty special instructions', async () => {
        const expiredTime = new Date(Date.now() - 10 * 1000);
        const mockFoodOrder = {
          id: 'food-order-123',
          customer_id: 'CUST123',
          status: OrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: expiredTime,
          special_instructions: '', // Empty instructions
          total_amount: 100000,
        };

        mockBusOrderRepository.findOne.mockResolvedValue(null);
        mockFoodOrderRepository.findOneBy.mockResolvedValue(mockFoodOrder);

        await service.payBill('test-url', {}, mockPayBillDto);

        expect(mockFoodOrderRepository.update).toHaveBeenCalledWith(
          mockFoodOrder.id,
          {
            status: OrderStatus.CANCELLED,
            special_instructions: ` - Payment failed: QR code expired at ${expiredTime.toISOString()}`,
          },
        );
      });

      it('should handle food order with null special instructions', async () => {
        const expiredTime = new Date(Date.now() - 10 * 1000);
        const mockFoodOrder = {
          id: 'food-order-123',
          customer_id: 'CUST123',
          status: OrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: expiredTime,
          special_instructions: null, // Null instructions
          total_amount: 100000,
        };

        mockBusOrderRepository.findOne.mockResolvedValue(null);
        mockFoodOrderRepository.findOneBy.mockResolvedValue(mockFoodOrder);

        await service.payBill('test-url', {}, mockPayBillDto);

        expect(mockFoodOrderRepository.update).toHaveBeenCalledWith(
          mockFoodOrder.id,
          {
            status: OrderStatus.CANCELLED,
            special_instructions: ` - Payment failed: QR code expired at ${expiredTime.toISOString()}`,
          },
        );
      });
    });

    describe('Edge Cases and Error Scenarios', () => {
      it('should prioritize order already paid over QR expiration', async () => {
        const expiredTime = new Date(Date.now() - 10 * 1000);
        const mockBusOrder = {
          id: 'bus-order-123',
          customer_id: 'CUST123',
          status: BusOrderStatus.PENDING,
          payment_status: PaymentStatus.PAID, // Already paid
          qr_code_expires_at: expiredTime,
          total_amount: 100000,
        };

        mockBusOrderRepository.findOne.mockResolvedValue(mockBusOrder);
        mockFoodOrderRepository.findOneBy.mockResolvedValue(null);

        const result = await service.payBill('test-url', {}, mockPayBillDto);

        // Should return order paid, not QR expired
        expect(result).toEqual(BIDV_WEBHOOK_RESPONSE.ORDER_PAID);

        // Should not update the order
        expect(mockBusOrderRepository.update).not.toHaveBeenCalled();
      });

      it('should handle exactly expired QR code (edge case)', async () => {
        const exactlyExpiredTime = new Date(); // Current time
        const mockBusOrder = {
          id: 'bus-order-123',
          customer_id: 'CUST123',
          status: BusOrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: exactlyExpiredTime,
          notes: 'Test order',
          total_amount: 100000,
        };

        mockBusOrderRepository.findOne.mockResolvedValue(mockBusOrder);
        mockFoodOrderRepository.findOneBy.mockResolvedValue(null);

        // Add small delay to ensure the time has passed
        await new Promise((resolve) => setTimeout(resolve, 10));

        const result = await service.payBill('test-url', {}, mockPayBillDto);

        expect(result).toEqual(BIDV_WEBHOOK_RESPONSE.QR_CODE_EXPIRED);
        expect(mockBusOrderRepository.update).toHaveBeenCalledWith(
          mockBusOrder.id,
          expect.objectContaining({
            status: BusOrderStatus.FAILED,
          }),
        );
      });

      it('should handle webhook validation with invalid signature', async () => {
        mockBidvOpenApiService.isValidSignaturePayBill.mockReturnValue(false);

        const result = await service.payBill('test-url', {}, mockPayBillDto);

        expect(result).toEqual(BIDV_WEBHOOK_RESPONSE.INVALID_SIGNATURE);
        expect(mockBusOrderRepository.findOne).not.toHaveBeenCalled();
        expect(mockFoodOrderRepository.findOneBy).not.toHaveBeenCalled();
      });
    });
  });
});
