import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PaymentMethod } from '../src/order/entities/order.entity';

describe('External Order API (e2e)', () => {
  let app: INestApplication;
  let apiKey: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Get API key from environment variables
    apiKey = process.env.API_KEY || 'test-api-key';
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/v1/orders/external', () => {
    it('should create an external order with API key authentication', async () => {
      // Arrange
      const externalOrderData = {
        system_id: 'test-booking-platform',
        system_name: 'Test Travel Booking Platform',
        customer_name: 'John Doe',
        customer_phone: '+84901234567',
        customer_email: 'john.doe@example.com',
        payment_method: PaymentMethod.CASH,
        tickets: [
          {
            bus_schedule_id: 'test-schedule-id',
            dropoff_id: 'test-dropoff-id',
            departure_date: '2024-12-25',
            quantity: 2,
          },
        ],
      };

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/v1/orders/external')
        .set('x-api-key', apiKey)
        .send(externalOrderData)
        .expect(201);

      expect(response.body).toMatchObject({
        customer_name: 'John Doe',
        customer_phone: '+84901234567',
        customer_email: 'john.doe@example.com',
        payment_method: PaymentMethod.CASH,
        issued_by_system: 'test-booking-platform',
        external_system_name: 'Test Travel Booking Platform',
      });
      expect(response.body.id).toBeDefined();
      expect(response.body.created_at).toBeDefined();
    });

    it('should create an external order without system_name', async () => {
      // Arrange
      const externalOrderData = {
        system_id: 'api-client-minimal',
        customer_name: 'Jane Smith',
        customer_phone: '+84987654321',
        payment_method: PaymentMethod.QR_CODE,
        tickets: [
          {
            bus_schedule_id: 'test-schedule-id',
            dropoff_id: 'test-dropoff-id',
            departure_date: '2024-12-30',
            quantity: 1,
          },
        ],
      };

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/v1/orders/external')
        .set('x-api-key', apiKey)
        .send(externalOrderData)
        .expect(201);

      expect(response.body).toMatchObject({
        customer_name: 'Jane Smith',
        customer_phone: '+84987654321',
        payment_method: PaymentMethod.QR_CODE,
        issued_by_system: 'api-client-minimal',
      });
      expect(response.body.external_system_name).toBeUndefined();
    });

    it('should reject request without API key', async () => {
      // Arrange
      const externalOrderData = {
        system_id: 'test-system',
        customer_name: 'Test Customer',
        payment_method: PaymentMethod.CASH,
        tickets: [],
      };

      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/v1/orders/external')
        .send(externalOrderData)
        .expect(401);
    });

    it('should reject request with invalid API key', async () => {
      // Arrange
      const externalOrderData = {
        system_id: 'test-system',
        customer_name: 'Test Customer',
        payment_method: PaymentMethod.CASH,
        tickets: [],
      };

      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/v1/orders/external')
        .set('x-api-key', 'invalid-api-key')
        .send(externalOrderData)
        .expect(401);
    });

    it('should validate required fields', async () => {
      // Arrange
      const invalidOrderData = {
        // Missing system_id
        customer_name: 'Test Customer',
        // Missing payment_method
        tickets: [],
      };

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/v1/orders/external')
        .set('x-api-key', apiKey)
        .send(invalidOrderData)
        .expect(400);

      expect(response.body.message).toContain('system_id');
      expect(response.body.message).toContain('payment_method');
    });

    it('should validate phone number format', async () => {
      // Arrange
      const invalidOrderData = {
        system_id: 'test-system',
        customer_name: 'Test Customer',
        customer_phone: 'invalid-phone',
        payment_method: PaymentMethod.CASH,
        tickets: [],
      };

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/v1/orders/external')
        .set('x-api-key', apiKey)
        .send(invalidOrderData)
        .expect(400);

      expect(response.body.message).toContain('phone');
    });

    it('should validate email format', async () => {
      // Arrange
      const invalidOrderData = {
        system_id: 'test-system',
        customer_name: 'Test Customer',
        customer_email: 'invalid-email',
        payment_method: PaymentMethod.CASH,
        tickets: [],
      };

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/v1/orders/external')
        .set('x-api-key', apiKey)
        .send(invalidOrderData)
        .expect(400);

      expect(response.body.message).toContain('email');
    });

    it('should accept API key via query parameter', async () => {
      // Arrange
      const externalOrderData = {
        system_id: 'query-param-test',
        customer_name: 'Query Test Customer',
        payment_method: PaymentMethod.CASH,
        tickets: [],
      };

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post(`/api/v1/orders/external?apiKey=${apiKey}`)
        .send(externalOrderData)
        .expect(201);

      expect(response.body).toMatchObject({
        customer_name: 'Query Test Customer',
        issued_by_system: 'query-param-test',
      });
    });
  });

  describe('System tracking verification', () => {
    it('should track orders from different systems', async () => {
      // Arrange
      const systems = [
        {
          system_id: 'mobile-app-ios',
          system_name: 'iOS Mobile App',
          customer_name: 'iOS User',
        },
        {
          system_id: 'mobile-app-android',
          system_name: 'Android Mobile App',
          customer_name: 'Android User',
        },
        {
          system_id: 'web-portal',
          customer_name: 'Web User',
        },
      ];

      // Act - Create orders from different systems
      const orderIds: string[] = [];
      for (const system of systems) {
        const orderData = {
          ...system,
          payment_method: PaymentMethod.CASH,
          tickets: [],
        };

        const response = await request(app.getHttpServer())
          .post('/api/v1/orders/external')
          .set('x-api-key', apiKey)
          .send(orderData)
          .expect(201);

        orderIds.push(response.body.id);
      }

      // Assert - Each order should have correct system tracking
      for (let i = 0; i < orderIds.length; i++) {
        const response = await request(app.getHttpServer())
          .get(`/api/v1/orders/${orderIds[i]}`)
          .set('x-api-key', apiKey)
          .expect(200);

        expect(response.body.issued_by_system).toBe(systems[i].system_id);
        expect(response.body.external_system_name).toBe(
          systems[i].system_name || undefined,
        );
      }
    });
  });
});