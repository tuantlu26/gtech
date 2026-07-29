import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { BusType } from '../src/bus/entities/bus.entity';

describe('BusScheduleController (e2e) - Bus Type Filtering', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('/bus-schedules/search (GET) - Bus Type Filtering', () => {
    const baseQuery = {
      fromPlaceId: 1,
      toPlaceId: 2,
      departureDate: '2024-12-25',
      numTickets: 1,
    };

    it('should accept single bus type filter - CHAIR', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/bus-schedules/search')
        .query({
          ...baseQuery,
          busTypes: [BusType.CHAIR],
        })
        .set('X-API-Key', 'test-api-key')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      // If there are results, they should all be CHAIR type
      if (response.body.length > 0) {
        expect(response.body.every(schedule => schedule.bus.bus_type === BusType.CHAIR)).toBe(true);
      }
    });

    it('should accept single bus type filter - LIMOUSINE', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/bus-schedules/search')
        .query({
          ...baseQuery,
          busTypes: [BusType.LIMOUSINE],
        })
        .set('X-API-Key', 'test-api-key')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      // If there are results, they should all be LIMOUSINE type
      if (response.body.length > 0) {
        expect(response.body.every(schedule => schedule.bus.bus_type === BusType.LIMOUSINE)).toBe(true);
      }
    });

    it('should accept single bus type filter - BED', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/bus-schedules/search')
        .query({
          ...baseQuery,
          busTypes: [BusType.BED],
        })
        .set('X-API-Key', 'test-api-key')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      // If there are results, they should all be BED type
      if (response.body.length > 0) {
        expect(response.body.every(schedule => schedule.bus.bus_type === BusType.BED)).toBe(true);
      }
    });

    it('should accept multiple bus type filters', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/bus-schedules/search')
        .query({
          ...baseQuery,
          busTypes: [BusType.CHAIR, BusType.LIMOUSINE],
        })
        .set('X-API-Key', 'test-api-key')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      // If there are results, they should be either CHAIR or LIMOUSINE type
      if (response.body.length > 0) {
        expect(response.body.every(schedule =>
          schedule.bus.bus_type === BusType.CHAIR ||
          schedule.bus.bus_type === BusType.LIMOUSINE
        )).toBe(true);
      }
    });

    it('should accept all bus type filters', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/bus-schedules/search')
        .query({
          ...baseQuery,
          busTypes: [BusType.CHAIR, BusType.LIMOUSINE, BusType.BED],
        })
        .set('X-API-Key', 'test-api-key')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      // If there are results, they can be any valid bus type
      if (response.body.length > 0) {
        expect(response.body.every(schedule =>
          Object.values(BusType).includes(schedule.bus.bus_type)
        )).toBe(true);
      }
    });

    it('should work without bus type filter', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/bus-schedules/search')
        .query(baseQuery)
        .set('X-API-Key', 'test-api-key')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      // Results can be any valid bus type
      if (response.body.length > 0) {
        expect(response.body.every(schedule =>
          Object.values(BusType).includes(schedule.bus.bus_type)
        )).toBe(true);
      }
    });

    it('should handle comma-separated bus types in query string', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/bus-schedules/search')
        .query({
          ...baseQuery,
          busTypes: 'chair,limousine',
        })
        .set('X-API-Key', 'test-api-key')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      // If there are results, they should be either CHAIR or LIMOUSINE type
      if (response.body.length > 0) {
        expect(response.body.every(schedule =>
          schedule.bus.bus_type === BusType.CHAIR ||
          schedule.bus.bus_type === BusType.LIMOUSINE
        )).toBe(true);
      }
    });

    it('should combine bus type filter with other filters', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/bus-schedules/search')
        .query({
          ...baseQuery,
          busTypes: [BusType.CHAIR],
          departureTimeFrom: '08:00',
          departureTimeTo: '18:00',
          sortByDepartureTime: 'asc',
        })
        .set('X-API-Key', 'test-api-key')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      // If there are results, they should all be CHAIR type
      if (response.body.length > 0) {
        expect(response.body.every(schedule => schedule.bus.bus_type === BusType.CHAIR)).toBe(true);
        // Results should be sorted by departure time in ascending order
        const departureTimes = response.body.map(schedule => schedule.departure_time);
        const sortedTimes = [...departureTimes].sort();
        expect(departureTimes).toEqual(sortedTimes);
      }
    });

    it('should return proper response structure', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/bus-schedules/search')
        .query({
          ...baseQuery,
          busTypes: [BusType.CHAIR],
        })
        .set('X-API-Key', 'test-api-key')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);

      // Check structure if we have results
      if (response.body.length > 0) {
        const schedule = response.body[0];
        expect(schedule).toHaveProperty('id');
        expect(schedule).toHaveProperty('departure_time');
        expect(schedule).toHaveProperty('bus');
        expect(schedule.bus).toHaveProperty('bus_type');
        expect(schedule).toHaveProperty('remainingTickets');
        expect(schedule).toHaveProperty('dropoffs');
        expect(Array.isArray(schedule.dropoffs)).toBe(true);
      }
    });
  });

  describe('Error Handling', () => {
    it('should return 400 for invalid bus type', async () => {
      await request(app.getHttpServer())
        .get('/v1/bus-schedules/search')
        .query({
          fromPlaceId: 1,
          toPlaceId: 2,
          departureDate: '2024-12-25',
          numTickets: 1,
          busTypes: ['invalid-type'],
        })
        .set('X-API-Key', 'test-api-key')
        .expect(400);
    });

    it('should return 400 for missing required parameters', async () => {
      await request(app.getHttpServer())
        .get('/v1/bus-schedules/search')
        .query({
          busTypes: [BusType.CHAIR],
        })
        .set('X-API-Key', 'test-api-key')
        .expect(400);
    });

    it('should return 401 for missing authentication', async () => {
      await request(app.getHttpServer())
        .get('/v1/bus-schedules/search')
        .query({
          fromPlaceId: 1,
          toPlaceId: 2,
          departureDate: '2024-12-25',
          numTickets: 1,
          busTypes: [BusType.CHAIR],
        })
        .expect(401);
    });
  });
});