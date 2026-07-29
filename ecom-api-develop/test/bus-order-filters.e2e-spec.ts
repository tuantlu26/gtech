import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Bus Order Filters (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('/api/v1/orders (GET)', () => {
    it('should return orders with default pagination', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('orders');
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('page');
          expect(res.body).toHaveProperty('limit');
          expect(res.body).toHaveProperty('totalPages');
          expect(Array.isArray(res.body.orders)).toBe(true);
        });
    });

    it('should accept ticket number filter', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?ticket_number=TKT-20241230-0001')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('orders');
          expect(res.body).toHaveProperty('total');
        });
    });

    it('should accept departure date filter', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?departure_date=2024-12-30')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('orders');
          expect(res.body).toHaveProperty('total');
        });
    });

    it('should accept status filter', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?status=confirmed')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('orders');
          expect(res.body).toHaveProperty('total');
        });
    });

    it('should accept payment_status filter', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?payment_status=paid')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('orders');
          expect(res.body).toHaveProperty('total');
        });
    });

    it('should accept multiple filters', () => {
      return request(app.getHttpServer())
        .get(
          '/api/v1/orders?ticket_number=TKT-20241230&status=confirmed&page=1&limit=10',
        )
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('orders');
          expect(res.body).toHaveProperty('total');
          expect(res.body.page).toBe(1);
          expect(res.body.limit).toBe(10);
        });
    });

    it('should accept multiple filters including payment_status', () => {
      return request(app.getHttpServer())
        .get(
          '/api/v1/orders?status=confirmed&payment_status=paid&page=1&limit=10',
        )
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('orders');
          expect(res.body).toHaveProperty('total');
          expect(res.body.page).toBe(1);
          expect(res.body.limit).toBe(10);
        });
    });

    it('should transform string page to number', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?page=2&limit=5')
        .expect(200)
        .expect((res) => {
          expect(res.body.page).toBe(2);
          expect(res.body.limit).toBe(5);
          expect(typeof res.body.page).toBe('number');
          expect(typeof res.body.limit).toBe('number');
        });
    });

    it('should reject invalid status enum', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?status=invalid_status')
        .expect(400);
    });

    it('should reject invalid payment_status enum', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?payment_status=invalid_payment_status')
        .expect(400);
    });

    it('should reject invalid date format', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?departure_date=invalid-date')
        .expect(400);
    });

    it('should reject invalid page number', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?page=0')
        .expect(400);
    });

    it('should reject invalid limit number', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?limit=0')
        .expect(400);
    });

    it('should accept order number filter', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?order_number=BO202412300001')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('orders');
          expect(res.body).toHaveProperty('total');
        });
    });

    it('should accept customer name filter', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?customer_name=John%20Doe')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('orders');
          expect(res.body).toHaveProperty('total');
        });
    });

    it('should accept customer phone filter', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?customer_phone=%2B84901234567')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('orders');
          expect(res.body).toHaveProperty('total');
        });
    });

    it('should handle empty filters gracefully', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?ticket_number=&departure_date=&status=')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('orders');
          expect(res.body).toHaveProperty('total');
        });
    });

    it('should calculate totalPages correctly', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders?limit=1')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('totalPages');
          if (res.body.total > 0) {
            expect(res.body.totalPages).toBe(Math.ceil(res.body.total / 1));
          }
        });
    });
  });
});
