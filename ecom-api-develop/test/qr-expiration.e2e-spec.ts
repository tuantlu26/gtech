import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  BusOrder,
  BusOrderStatus,
  PaymentStatus,
} from '../src/booking/entities/bus-order.entity';
import {
  FoodOrder,
  OrderStatus,
} from '../src/food-court/entities/food-order.entity';
import { BidvWebhookPayBillDto } from '../src/bidv-webhook-logs/dto/bidv-webhook-logs.dto';
import { BIDV_WEBHOOK_RESPONSE } from '../src/bidv-webhook-logs/constants/bidv-webhook-logs.constant';

describe('QR Code Expiration - End to End Tests', () => {
  let app: INestApplication;
  let busOrderRepository: any;
  let foodOrderRepository: any;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    busOrderRepository = app.get(getRepositoryToken(BusOrder));
    foodOrderRepository = app.get(getRepositoryToken(FoodOrder));
  });

  afterEach(async () => {
    await app.close();
  });

  describe('Bus Order QR Expiration Flow', () => {
    let testOrderId: string;

    beforeEach(async () => {
      // Create a test order with expired QR code
      const expiredTime = new Date(Date.now() - 10 * 1000); // 10 seconds ago

      const testOrder = busOrderRepository.create({
        order_number: 'BO202412300001',
        customer_name: 'Test User',
        customer_phone: '+84901234567',
        payment_method: 'cash',
        payment_status: PaymentStatus.PENDING,
        status: BusOrderStatus.PENDING,
        total_amount: 100000,
        qr_code_expires_at: expiredTime,
        customer_id: 'TEST_CUSTOMER_123',
        notes: 'E2E test order',
      });

      const savedOrder = await busOrderRepository.save(testOrder);
      testOrderId = savedOrder.id;
    });

    afterEach(async () => {
      // Clean up test data
      if (testOrderId) {
        await busOrderRepository.delete({ id: testOrderId });
      }
    });

    it('should return expired QR status for expired order', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/orders/${testOrderId}/qr-status`)
        .expect(200);

      expect(response.body).toMatchObject({
        orderId: testOrderId,
        isExpired: true,
        remainingTimeSeconds: 0,
        orderStatus: 'failed', // Should be marked as failed automatically
        message:
          'QR code has expired. Order has been marked as failed. Please create a new order.',
      });

      // Verify the order was marked as failed in the database
      const updatedOrder = await busOrderRepository.findOne({
        where: { id: testOrderId },
      });
      expect(updatedOrder.status).toBe(BusOrderStatus.FAILED);
      expect(updatedOrder.notes).toContain('Order failed: QR code expired');
    });

    it('should reject payment webhook for expired QR code', async () => {
      const webhookPayload: BidvWebhookPayBillDto = {
        trans_id: 'TRANS123',
        trans_date: '2024-01-01',
        customer_id: 'TEST_CUSTOMER_123',
        bill_id: 'BO202412300001',
        amount: '100000',
        checksum: 'mock-valid-checksum',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/bidv-gtech/paybill')
        .send(webhookPayload)
        .expect(200);

      expect(response.body).toEqual(BIDV_WEBHOOK_RESPONSE.QR_CODE_EXPIRED);

      // Verify the order was marked as failed in the database
      const updatedOrder = await busOrderRepository.findOne({
        where: { id: testOrderId },
      });
      expect(updatedOrder.status).toBe(BusOrderStatus.FAILED);
      expect(updatedOrder.notes).toContain('Payment failed: QR code expired');
    });

    it('should handle valid QR code correctly', async () => {
      // Update order with future expiration time
      const futureTime = new Date(Date.now() + 45 * 1000); // 45 seconds in future
      await busOrderRepository.update(testOrderId, {
        qr_code_expires_at: futureTime,
        status: BusOrderStatus.PENDING,
        notes: 'Updated test order',
      });

      const response = await request(app.getHttpServer())
        .get(`/api/v1/orders/${testOrderId}/qr-status`)
        .expect(200);

      expect(response.body).toMatchObject({
        orderId: testOrderId,
        isExpired: false,
        remainingTimeSeconds: expect.any(Number),
        orderStatus: 'pending',
      });

      expect(response.body.remainingTimeSeconds).toBeGreaterThan(40);
      expect(response.body).not.toHaveProperty('message');
    });
  });

  describe('Food Order QR Expiration Flow', () => {
    let testFoodOrderId: string;

    beforeEach(async () => {
      // Create a test food order with expired QR code
      const expiredTime = new Date(Date.now() - 10 * 1000); // 10 seconds ago

      const testFoodOrder = foodOrderRepository.create({
        order_number: 'FC202412300001',
        delivery_type: 'self_pickup',
        total_amount: 150000,
        status: OrderStatus.PENDING,
        payment_status: PaymentStatus.PENDING,
        ordered_at: new Date(),
        qr_code_expires_at: expiredTime,
        customer_id: 'TEST_FOOD_CUSTOMER_123',
        special_instructions: 'E2E test food order',
      });

      const savedFoodOrder = await foodOrderRepository.save(testFoodOrder);
      testFoodOrderId = savedFoodOrder.id;
    });

    afterEach(async () => {
      // Clean up test data
      if (testFoodOrderId) {
        await foodOrderRepository.delete({ id: testFoodOrderId });
      }
    });

    it('should return expired QR status for expired food order', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/food-court/orders/${testFoodOrderId}/qr-status`)
        .expect(200);

      expect(response.body).toMatchObject({
        orderId: testFoodOrderId,
        isExpired: true,
        remainingTimeSeconds: 0,
        orderStatus: 'cancelled', // Should be marked as cancelled automatically
        message:
          'QR code has expired. Order has been marked as cancelled. Please create a new order.',
      });

      // Verify the order was marked as cancelled in the database
      const updatedFoodOrder = await foodOrderRepository.findOne({
        where: { id: testFoodOrderId },
      });
      expect(updatedFoodOrder.status).toBe(OrderStatus.CANCELLED);
      expect(updatedFoodOrder.special_instructions).toContain(
        'Order cancelled: QR code expired',
      );
    });

    it('should reject payment webhook for expired food order QR code', async () => {
      const webhookPayload: BidvWebhookPayBillDto = {
        trans_id: 'TRANS456',
        trans_date: '2024-01-01',
        customer_id: 'TEST_FOOD_CUSTOMER_123',
        bill_id: 'FC202412300001',
        amount: '150000',
        checksum: 'mock-valid-checksum',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/bidv-gtech/paybill')
        .send(webhookPayload)
        .expect(200);

      expect(response.body).toEqual(BIDV_WEBHOOK_RESPONSE.QR_CODE_EXPIRED);

      // Verify the order was marked as cancelled in the database
      const updatedFoodOrder = await foodOrderRepository.findOne({
        where: { id: testFoodOrderId },
      });
      expect(updatedFoodOrder.status).toBe(OrderStatus.CANCELLED);
      expect(updatedFoodOrder.special_instructions).toContain(
        'Payment failed: QR code expired',
      );
    });
  });

  describe('Error Scenarios', () => {
    it('should return 404 for non-existent bus order QR status', async () => {
      const fakeOrderId = '123e4567-e89b-12d3-a456-426614174000';

      await request(app.getHttpServer())
        .get(`/api/v1/orders/${fakeOrderId}/qr-status`)
        .expect(404)
        .expect({
          statusCode: 404,
          message: 'Order not found',
          error: 'Not Found',
        });
    });

    it('should return 404 for non-existent food order QR status', async () => {
      const fakeOrderId = '123e4567-e89b-12d3-a456-426614174000';

      await request(app.getHttpServer())
        .get(`/api/v1/food-court/orders/${fakeOrderId}/qr-status`)
        .expect(404)
        .expect({
          statusCode: 404,
          message: 'Order not found',
          error: 'Not Found',
        });
    });

    it('should handle webhook with invalid customer ID', async () => {
      const webhookPayload: BidvWebhookPayBillDto = {
        trans_id: 'TRANS999',
        trans_date: '2024-01-01',
        customer_id: 'NON_EXISTENT_CUSTOMER',
        bill_id: 'FAKE_BILL',
        amount: '100000',
        checksum: 'mock-valid-checksum',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/bidv-gtech/paybill')
        .send(webhookPayload)
        .expect(200);

      expect(response.body).toEqual(BIDV_WEBHOOK_RESPONSE.CUSTOMER_NOT_FOUND);
    });
  });

  describe('Backwards Compatibility', () => {
    let testLegacyOrderId: string;

    beforeEach(async () => {
      // Create a test order without QR expiration time (legacy order)
      const testLegacyOrder = busOrderRepository.create({
        order_number: 'BO202412300002',
        customer_name: 'Legacy User',
        customer_phone: '+84901234568',
        payment_method: 'cash',
        payment_status: PaymentStatus.PENDING,
        status: BusOrderStatus.PENDING,
        total_amount: 200000,
        qr_code_expires_at: null, // No expiration set
        customer_id: 'LEGACY_CUSTOMER_123',
        notes: 'Legacy order without expiration',
      });

      const savedLegacyOrder = await busOrderRepository.save(testLegacyOrder);
      testLegacyOrderId = savedLegacyOrder.id;
    });

    afterEach(async () => {
      // Clean up test data
      if (testLegacyOrderId) {
        await busOrderRepository.delete({ id: testLegacyOrderId });
      }
    });

    it('should handle legacy orders without QR expiration gracefully', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/orders/${testLegacyOrderId}/qr-status`)
        .expect(200);

      expect(response.body).toMatchObject({
        orderId: testLegacyOrderId,
        isExpired: false,
        remainingTimeSeconds: 0,
        expiresAt: null,
        orderStatus: 'pending',
      });

      expect(response.body).not.toHaveProperty('message');
    });

    it('should process payment webhooks for legacy orders normally', async () => {
      const webhookPayload: BidvWebhookPayBillDto = {
        trans_id: 'TRANS789',
        trans_date: '2024-01-01',
        customer_id: 'LEGACY_CUSTOMER_123',
        bill_id: 'BO202412300002',
        amount: '200000',
        checksum: 'mock-valid-checksum',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/bidv-gtech/paybill')
        .send(webhookPayload)
        .expect(200);

      // Should process normally since no expiration is set
      expect(response.body).toEqual(BIDV_WEBHOOK_RESPONSE.SUCCESS);

      // Verify the order payment status was updated
      const updatedOrder = await busOrderRepository.findOne({
        where: { id: testLegacyOrderId },
      });
      expect(updatedOrder.payment_status).toBe(PaymentStatus.PAID);
    });
  });
});
