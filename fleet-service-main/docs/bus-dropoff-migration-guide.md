# Bus Dropoff Migration Guide

## Overview

This guide documents the migration of bus dropoff functionality from the monolith (`sieu-booking-api`) to the fleet service. The bus dropoff module manages dropoff locations for bus schedules, including pricing, timing, and location information.

## What Was Migrated

### 1. Entity
- **Source**: `src/bus-dropoff/entities/bus-dropoff.entity.ts`
- **Destination**: `src/bus-dropoff/entities/bus-dropoff.entity.ts`
- **Changes**:
  - Updated `arrival_place_id` from `number` to `string` for UUID consistency
  - Added `is_active` field for soft deletion
  - Enhanced with `ApiPropertyOptional` decorators

### 2. DTOs
- **CreateBusDropOffDto**: Validation rules for creating dropoffs
- **UpdateBusDropOffDto**: Partial type for updates
- **Changes**: Updated `arrival_place_id` validation to use `@IsUUID()`

### 3. Service Layer
- **Source**: `src/bus-dropoff/bus-dropoff.service.ts`
- **Destination**: `src/bus-dropoff/bus-dropoff.service.ts`
- **Enhancements**:
  - Added soft deletion using `is_active` flag
  - Enhanced error handling
  - Improved type safety with Promise return types
  - Added filtering for active dropoffs only

### 4. Controller Layer
- **Source**: `src/bus-dropoff/bus-dropoff.controller.ts`
- **Destination**: `src/bus-dropoff/bus-dropoff.controller.ts`
- **Features**:
  - Full REST API with Swagger documentation
  - Nested routing: `/buses/:busId/schedules/:scheduleId/dropoffs`
  - Arrival time calculation endpoints
  - Proper UUID validation

### 5. Module Configuration
- **Source**: `src/bus-dropoff/bus-dropoff.module.ts`
- **Destination**: `src/bus-dropoff/bus-dropoff.module.ts`
- **Dependencies**: BusDropOff, BusSchedule, Bus entities

### 6. Tests
- **Controller Tests**: `src/bus-dropoff/bus-dropoff.controller.spec.ts`
- **Service Tests**: `src/bus-dropoff/bus-dropoff.service.spec.ts`
- **Coverage**: Basic unit tests for all major functionality

## Key Differences from Monolith

### 1. Data Type Changes
```typescript
// Monolith
arrival_place_id: number;

// Fleet Service
arrival_place_id: string; // UUID
```

### 2. Soft Deletion
```typescript
// Fleet Service - Enhanced with soft deletion
async removeByScheduleId(): Promise<BusDropOff> {
  const busDropOff = await this.findOneByScheduleId(busId, scheduleId, dropoffId);
  busDropOff.is_active = false;
  return this.busDropOffRepository.save(busDropOff);
}
```

### 3. Enhanced Filtering
```typescript
// Fleet Service - Only return active dropoffs
const dropoffs = await this.busDropOffRepository.find({
  where: { bus_schedule_id: scheduleId, is_active: true },
  order: { dropoff_order: 'ASC' },
});
```

## API Endpoints

### Base URL
```
/v1/buses/:busId/schedules/:scheduleId/dropoffs
```

### Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Create a new dropoff |
| GET | `/` | Get all dropoffs for a schedule |
| GET | `/:id` | Get a specific dropoff |
| PATCH | `/:id` | Update a dropoff |
| DELETE | `/:id` | Soft delete a dropoff |
| GET | `/:id/arrival-time/:departureDate` | Calculate arrival time |

### Query Parameters

- `departureDate` (optional): For arrival time calculations in YYYY-MM-DD format

## Database Schema

### Table: `bus_dropoffs`

```sql
CREATE TABLE bus_dropoffs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_schedule_id UUID NOT NULL REFERENCES bus_schedules(id),
  arrival_place_id UUID NOT NULL REFERENCES places(id),
  location_name VARCHAR NULL,
  duration_minutes INTEGER NULL,
  ticket_price DECIMAL(10,2) NOT NULL,
  dropoff_order INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Migration Steps

### 1. Database Migration
```bash
# In fleet-service directory
npm run migration:generate -- -n BusDropoffMigration
npm run migration:run
```

### 2. Data Migration
```sql
-- Migrate existing data from monolith
INSERT INTO fleet_service.bus_dropoffs (
  id, bus_schedule_id, arrival_place_id, location_name,
  duration_minutes, ticket_price, dropoff_order, is_active,
  created_at, updated_at
)
SELECT
  id, bus_schedule_id, arrival_place_id::text, location_name,
  duration_minutes, ticket_price, dropoff_order, true,
  created_at, updated_at
FROM monolith.bus_dropoffs;
```

### 3. Update Booking Service
The booking service will need to be updated to call the fleet service for dropoff information:

```typescript
// In booking service
async getScheduleDropoffs(busId: string, scheduleId: string) {
  const response = await this.httpService.get(
    `${this.fleetServiceUrl}/v1/buses/${busId}/schedules/${scheduleId}/dropoffs`
  );
  return response.data;
}
```

## Testing

### Unit Tests
```bash
# Run tests
npm run test -- bus-dropoff

# Run with coverage
npm run test:cov -- bus-dropoff
```

### Integration Tests
```bash
# Test the complete flow
curl -X POST http://localhost:3001/v1/buses/{busId}/schedules/{scheduleId}/dropoffs \
  -H "Content-Type: application/json" \
  -d '{
    "arrival_place_id": "123e4567-e89b-12d3-a456-426614174000",
    "location_name": "Ho Chi Minh City",
    "duration_minutes": 90,
    "ticket_price": 150000,
    "dropoff_order": 1
  }'
```

## Rollback Plan

### If Issues Arise
1. **Immediate**: Route traffic back to monolith endpoints
2. **Database**: Revert migrations if necessary
3. **Code**: Use feature flags to switch between services

```bash
# Revert database migration
npm run migration:revert
```

## Monitoring

### Key Metrics to Monitor
- Response times for dropoff endpoints
- Error rates for CRUD operations
- Database query performance
- Service-to-service communication health

### Health Checks
```typescript
// Add to fleet service health check
@Get('health/dropoffs')
async checkDropoffsHealth() {
  const count = await this.busDropOffRepository.count();
  return { status: 'ok', dropoffs_count: count };
}
```

## Next Steps

1. **Performance Optimization**: Add database indexes for common queries
2. **Caching**: Implement Redis caching for frequently accessed dropoffs
3. **Monitoring**: Set up alerts for service health and performance
4. **Documentation**: Update API documentation and client SDKs

## Dependencies

### Fleet Service Dependencies
- `@nestjs/common`
- `@nestjs/typeorm`
- `typeorm`
- `class-validator`
- `class-transformer`
- `@nestjs/swagger`

### Database Dependencies
- PostgreSQL 12+
- UUID extension enabled

## Configuration

### Environment Variables
```env
# Fleet Service
DATABASE_URL=postgresql://user:pass@localhost:5432/fleet_db
API_VERSION=v1
SERVICE_PORT=3001

# Booking Service (for integration)
FLEET_SERVICE_URL=http://localhost:3001
FLEET_SERVICE_TIMEOUT=5000
```

## Troubleshooting

### Common Issues

1. **UUID Type Mismatch**: Ensure all place IDs are properly converted to UUIDs
2. **Soft Deletion**: Remember to filter by `is_active = true` in queries
3. **Foreign Key Constraints**: Ensure referenced schedules and places exist

### Debug Commands
```bash
# Check service health
curl http://localhost:3001/health

# Verify dropoffs endpoint
curl http://localhost:3001/v1/buses/{busId}/schedules/{scheduleId}/dropoffs

# Check database connection
npm run migration:show
```