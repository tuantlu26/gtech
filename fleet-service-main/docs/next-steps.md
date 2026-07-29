# Next Steps for Bus Schedule Migration

## Completed ✅

1. **Bus Schedule Entity**: Migrated and enhanced with new features
2. **Service Layer**: Complete business logic implementation
3. **Controller Layer**: Full REST API with Swagger documentation
4. **DTOs**: Validation and transformation objects
5. **Module Configuration**: Proper NestJS module setup
6. **BusDropOff Entity**: Updated to work with new structure
7. **Tests**: Basic unit tests for controller and service
8. **Documentation**: Migration guide and API documentation
9. **Bus Dropoff Migration**: Complete migration from monolith to fleet-service ✅
   - Entity with enhanced features (soft deletion, UUID support)
   - Full CRUD API with arrival time calculations
   - Comprehensive test coverage
   - Migration documentation

## Immediate Next Steps

### 1. Database Migration 🔄
```bash
# Create and run migrations for the new schema
npm run migration:generate -- -n BusScheduleAndDropoffMigration
npm run migration:run
```

### 2. Update Booking Service 🔄
- Remove bus-schedule and bus-dropoff modules from monolith
- Update booking service to call fleet-service for schedules and dropoffs
- Implement ticket availability calculation in booking service
- Update search endpoints to aggregate data from both services

### 3. Service Communication 🔄
- Set up HTTP client in booking service to call fleet-service
- Implement error handling for service-to-service communication
- Add retry logic and circuit breaker patterns
- Configure service discovery if using microservices architecture

### 4. Data Migration 📊
```sql
-- Example migration script (adjust based on your schema)
INSERT INTO fleet_service.bus_schedules
SELECT * FROM monolith.bus_schedules;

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

### 5. Integration Testing 🧪
- Test fleet-service endpoints independently
- Test booking service integration with fleet-service
- End-to-end testing of the complete booking flow
- Performance testing of service-to-service calls

## Configuration Updates

### Fleet Service Environment
```env
# Add to fleet-service .env
DATABASE_URL=postgresql://user:pass@localhost:5432/fleet_db
API_VERSION=v1
SERVICE_PORT=3001
```

### Booking Service Environment
```env
# Add to booking-service .env
FLEET_SERVICE_URL=http://localhost:3001
FLEET_SERVICE_TIMEOUT=5000
```

## Monitoring and Observability

### 1. Add Logging
```typescript
// Example logging in booking service
this.logger.log(`Calling fleet service: ${fleetServiceUrl}/bus-schedules/search`);
this.logger.log(`Calling fleet service: ${fleetServiceUrl}/buses/${busId}/schedules/${scheduleId}/dropoffs`);
```

### 2. Add Metrics
- Response times for fleet service calls
- Error rates for service communication
- Schedule search performance metrics
- Dropoff CRUD operation metrics

### 3. Health Checks
- Fleet service health endpoint
- Booking service dependency health checks
- Bus dropoff specific health checks

## Deployment Strategy

### 1. Blue-Green Deployment
1. Deploy fleet-service with bus-schedule and bus-dropoff functionality
2. Update booking service to use both monolith and fleet-service
3. Gradually shift traffic to fleet-service
4. Remove bus-schedule and bus-dropoff from monolith

### 2. Feature Flags
```typescript
// Example feature flag usage
if (this.configService.get('USE_FLEET_SERVICE_FOR_SCHEDULES')) {
  return this.fleetServiceClient.searchSchedules(searchDto);
} else {
  return this.busScheduleService.searchByPlaceIds(searchDto);
}

if (this.configService.get('USE_FLEET_SERVICE_FOR_DROPOFFS')) {
  return this.fleetServiceClient.getScheduleDropoffs(busId, scheduleId);
} else {
  return this.busDropOffService.findAllByScheduleId(busId, scheduleId);
}
```

## Validation Checklist

### Functional Testing
- [ ] Create bus schedule via fleet-service
- [ ] Search schedules via fleet-service
- [ ] Update schedule via fleet-service
- [ ] Delete schedule via fleet-service
- [x] Create bus dropoff via fleet-service
- [x] Get dropoffs via fleet-service
- [x] Update dropoff via fleet-service
- [x] Delete dropoff via fleet-service (soft delete)
- [x] Calculate arrival times for dropoffs
- [ ] Booking service can fetch schedules from fleet-service
- [ ] Booking service can fetch dropoffs from fleet-service
- [ ] End-to-end booking flow works
- [ ] Ticket availability calculation is accurate

### Performance Testing
- [ ] Fleet-service response times are acceptable
- [ ] Service-to-service communication is efficient
- [ ] Database queries are optimized
- [ ] Concurrent request handling

### Error Handling
- [ ] Fleet-service unavailable scenarios
- [ ] Network timeout handling
- [ ] Invalid data handling
- [ ] Graceful degradation

## Rollback Plan

### If Issues Arise
1. **Immediate**: Switch feature flag back to monolith
2. **Short-term**: Route traffic back to monolith endpoints
3. **Investigation**: Analyze logs and metrics
4. **Fix**: Address issues in fleet-service
5. **Re-deploy**: Gradual rollout with monitoring

### Rollback Commands
```bash
# Revert database migrations if needed
npm run migration:revert

# Redeploy previous version
kubectl rollout undo deployment/fleet-service
```

## Success Metrics

### Technical Metrics
- Fleet-service uptime > 99.9%
- Response time < 200ms for schedule searches
- Response time < 100ms for dropoff operations
- Error rate < 0.1%
- Zero data loss during migration

### Business Metrics
- Booking conversion rate maintained
- User experience not degraded
- Admin operations continue smoothly
- Reporting and analytics unaffected

## Communication Plan

### Stakeholders
- **Development Team**: Technical implementation details
- **QA Team**: Testing scenarios and validation
- **DevOps Team**: Deployment and monitoring
- **Product Team**: Feature availability and timeline
- **Support Team**: New service architecture and troubleshooting

### Timeline
- **Week 1**: Complete database migration and service deployment
- **Week 2**: Integration testing and performance validation
- **Week 3**: Gradual traffic migration with monitoring
- **Week 4**: Full migration and monolith cleanup

## Additional Documentation

- [Bus Dropoff Migration Guide](./bus-dropoff-migration-guide.md) - Detailed guide for the dropoff migration
- [Bus Schedule Migration Guide](./bus-schedule-migration-guide.md) - Original schedule migration guide
- [API Documentation](./api-documentation.md) - Complete API reference