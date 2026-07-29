# Bus Schedule Migration to Fleet Service

## Overview

The bus schedule functionality has been successfully migrated from the monolith to the fleet-service. This document outlines what was migrated, the changes made, and how the services should interact.

## What Was Migrated

### Core Components
- **BusSchedule Entity**: Complete schedule management with enhanced features
- **BusSchedule Service**: Business logic for schedule operations
- **BusSchedule Controller**: REST API endpoints for schedule management
- **BusSchedule Module**: NestJS module configuration
- **DTOs**: Create, Update, and Search DTOs with validation

### Key Features Migrated
1. **CRUD Operations**: Create, read, update, delete schedules
2. **Search Functionality**: Advanced search by places, dates, and filters
3. **Schedule Management**: Active/inactive status, day-of-week scheduling
4. **Bus Integration**: Full integration with bus and fleet entities
5. **Place Integration**: Departure and arrival place relationships
6. **Dropoff Integration**: Bus dropoff locations and pricing

## Entity Changes and Improvements

### BusSchedule Entity
- **Enhanced Structure**: Added optional arrival place and time fields
- **Status Management**: Added ScheduleStatus enum (ACTIVE, CANCELLED, COMPLETED)
- **Pricing Support**: Optional base price field
- **Seat Management**: Available seats tracking
- **API Documentation**: Complete Swagger/OpenAPI documentation

### BusDropOff Entity Updates
- **Aligned Structure**: Updated to match monolith naming conventions
- **Enhanced Fields**: Added ticket pricing and order management
- **Place Integration**: Proper relationship with Place entity
- **Calculation Methods**: Arrival time/date calculation utilities

## API Endpoints

### Available Endpoints
```
GET    /v1/bus-schedules                    # Get all schedules
GET    /v1/bus-schedules/search             # Search schedules
GET    /v1/bus-schedules/active             # Get active schedules
GET    /v1/bus-schedules/day/:dayOfWeek     # Get schedules by day
GET    /v1/bus-schedules/:id                # Get specific schedule
POST   /v1/bus-schedules                    # Create new schedule
PATCH  /v1/bus-schedules/:id                # Update schedule
DELETE /v1/bus-schedules/:id                # Delete schedule
GET    /v1/bus-schedules/admin/test         # Health check endpoint
```

### Search Parameters
- `fromPlaceId`: Departure place UUID
- `toPlaceId`: Arrival place UUID
- `numTickets`: Number of tickets required
- `departureDate`: Date in YYYY-MM-DD format
- `busTypes`: Array of bus types (bed, chair, limousine)
- `sortByDepartureTime`: Sort by time (asc/desc)
- `sortByPrice`: Sort by price (asc/desc)
- `departureTimeFrom/To`: Time range filters

## Service Interactions

### Fleet Service Responsibilities
- **Schedule Management**: CRUD operations for bus schedules
- **Schedule Search**: Finding available schedules by criteria
- **Bus Integration**: Managing schedule-bus relationships
- **Place Integration**: Managing departure/arrival locations
- **Dropoff Management**: Managing dropoff locations and pricing

### Booking Service Integration
- **Ticket Availability**: Booking service will query fleet service for schedules
- **Availability Calculation**: Booking service calculates remaining tickets
- **Reservation Management**: Booking service handles ticket reservations

### Communication Pattern
```
Booking Service -> Fleet Service: GET /v1/bus-schedules/search
Fleet Service -> Booking Service: Schedule data (without ticket counts)
Booking Service: Calculates availability using its ticket data
Booking Service -> Client: Schedules with availability information
```

## Database Schema

### Key Tables
- `bus_schedules`: Main schedule table
- `bus_dropoffs`: Dropoff locations with pricing
- `buses`: Bus information and capacity
- `places`: Departure and arrival locations

### Relationships
- BusSchedule -> Bus (Many-to-One)
- BusSchedule -> Place (Many-to-One for departure)
- BusSchedule -> Place (Many-to-One for arrival, optional)
- BusSchedule -> BusDropOff (One-to-Many)
- BusDropOff -> Place (Many-to-One for arrival)

## Migration Benefits

### Separation of Concerns
- **Fleet Service**: Manages fleet resources and schedules
- **Booking Service**: Handles reservations and ticket availability
- **Clear Boundaries**: Each service has distinct responsibilities

### Scalability
- **Independent Scaling**: Services can scale based on demand
- **Resource Optimization**: Fleet operations separate from booking load
- **Performance**: Dedicated resources for schedule management

### Maintainability
- **Focused Codebase**: Smaller, more focused service
- **Independent Deployment**: Fleet changes don't affect booking
- **Clear APIs**: Well-defined service interfaces

## Testing

### Test Coverage
- **Unit Tests**: Controller and service tests
- **Integration Tests**: Database and API tests
- **Health Checks**: Admin test endpoints

### Test Commands
```bash
# Run all bus-schedule tests
npm test -- --testPathPattern=bus-schedule

# Run specific test file
npm test src/bus-schedule/bus-schedule.service.spec.ts
```

## Future Considerations

### Ticket Availability Integration
- Consider implementing a messaging system for real-time availability updates
- Implement caching strategies for frequently accessed schedules
- Add event-driven updates when schedules change

### Performance Optimizations
- Add database indexes for search queries
- Implement caching for popular routes
- Consider read replicas for search-heavy operations

### Monitoring and Observability
- Add metrics for schedule search performance
- Implement logging for schedule operations
- Add health checks for database connectivity

## Deployment Notes

### Environment Variables
Ensure the following environment variables are configured:
- Database connection settings
- Service discovery configuration
- API versioning settings

### Database Migrations
Run database migrations to create the new schema:
```bash
npm run migration:run
```

### Service Registration
Register the fleet-service in your service discovery system with the bus-schedule endpoints.