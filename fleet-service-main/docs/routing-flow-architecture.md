# Bus Routing Flow Architecture

## Overview

The Bus Fleet Management System implements a **departure-schedule + drop-off model** for flexible bus route management. This architecture allows buses to have one departure point but multiple destination stops along their route, mirroring real-world bus operations.

## Architecture Components

### 1. Core Entities

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Bus           │    │  BusSchedule    │    │  BusDropOff     │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ id              │◄──┤│ id              │◄──┤│ id              │
│ license_plate   │   ││ bus_id          │   ││ bus_schedule_id │
│ brand           │   ││ departure_place │   ││ arrival_place   │
│ model           │   ││ departure_time  │   ││ ticket_price    │
│ bus_type        │   ││ day_of_week     │   ││ duration_mins   │
│ seats           │   ││ status          │   ││ dropoff_order   │
│ ...             │   │└─────────────────┘   │└─────────────────┘
└─────────────────┘   │                      │
                      │  ┌─────────────────┐ │
                      └─►│     Place       │◄┘
                         ├─────────────────┤
                         │ id              │
                         │ name            │
                         │ type            │
                         │ code            │
                         └─────────────────┘
```

### 2. Relationship Model

- **Bus → BusSchedule**: One-to-Many (one bus can have multiple schedules)
- **BusSchedule → Place**: Many-to-One (departure place)
- **BusSchedule → BusDropOff**: One-to-Many (multiple destinations per schedule)
- **BusDropOff → Place**: Many-to-One (arrival place)

## Routing Logic

### Traditional Model (❌ Old Approach)
```sql
-- Limited: One schedule = One route
BusSchedule {
  departure_place_id: 24,  -- HCMC
  arrival_place_id: 27     -- Da Lat only
}
```

### Current Model (✅ New Approach)
```sql
-- Flexible: One schedule = Multiple destinations
BusSchedule {
  departure_place_id: 24   -- HCMC departure
}

BusDropOff[] {
  { arrival_place_id: 27, price: 180000 },  -- Da Lat
  { arrival_place_id: 31, price: 250000 },  -- Nha Trang
  { arrival_place_id: 45, price: 150000 }   -- Vung Tau
}
```

## Search Flow Implementation

### 1. Search Parameters

```typescript
interface SearchBusDto {
  fromPlaceId?: number;     // Filters by schedule.departure_place_id
  toPlaceId?: number;       // Filters by dropoffs.arrival_place_id
  departureDate?: string;   // Converted to day_of_week (0-6)
  numTickets?: number;      // Ensures bus.seats >= numTickets
  // ... other filters
}
```

### 2. Database Query Logic

```typescript
// Base query with joins
let queryBuilder = this.busRepository
  .createQueryBuilder('bus')
  .leftJoinAndSelect('bus.fleet', 'fleet')
  .where('bus.fleet_id = :fleetId', { fleetId });

// Add route-based joins when route search is needed
if (fromPlaceId || toPlaceId || departureDate) {
  queryBuilder = queryBuilder
    .leftJoin('bus.schedules', 'schedule')
    .leftJoin('schedule.dropoffs', 'dropoffs')
    .leftJoin('schedule.departure_place', 'departure_place')
    .leftJoin('dropoffs.arrival_place', 'arrival_place')
    .andWhere('schedule.status = :scheduleStatus', {
      scheduleStatus: 'active'
    });
}

// Apply departure place filter
if (fromPlaceId) {
  queryBuilder.andWhere('departure_place.id = :fromPlaceId', {
    fromPlaceId,
  });
}

// Apply arrival place filter
if (toPlaceId) {
  queryBuilder.andWhere('arrival_place.id = :toPlaceId', {
    toPlaceId
  });
}

// Apply departure date (day of week) filter
if (departureDate) {
  const date = new Date(departureDate);
  const dayOfWeek = date.getDay(); // 0=Sunday, 1=Monday, etc.
  queryBuilder.andWhere('schedule.day_of_week = :dayOfWeek', {
    dayOfWeek,
  });
}
```

### 3. Generated SQL Query

For a search like `fromPlaceId=24&toPlaceId=27&departureDate=2025-06-16`:

```sql
SELECT DISTINCT bus.*
FROM buses bus
LEFT JOIN bus_schedules schedule ON bus.id = schedule.bus_id
LEFT JOIN bus_dropoffs dropoffs ON schedule.id = dropoffs.bus_schedule_id
LEFT JOIN places departure_place ON schedule.departure_place_id = departure_place.id
LEFT JOIN places arrival_place ON dropoffs.arrival_place_id = arrival_place.id
WHERE bus.fleet_id = $1
  AND schedule.status = 'active'
  AND departure_place.id = 24        -- HCMC departure
  AND arrival_place.id = 27          -- Da Lat arrival
  AND schedule.day_of_week = 1       -- Monday (2025-06-16)
GROUP BY bus.id
ORDER BY bus.created_at DESC;
```

## Real-World Examples

### Example 1: Multi-Destination Route

**Bus Schedule**:
```json
{
  "id": "sched-001",
  "bus_id": "bus-hyundai-001",
  "departure_place_id": 24,    // HCMC
  "departure_time": "06:00:00",
  "day_of_week": 1             // Monday
}
```

**Drop-offs**:
```json
[
  {
    "bus_schedule_id": "sched-001",
    "arrival_place_id": 45,    // Vung Tau (2 hours)
    "ticket_price": 150000,
    "duration_minutes": 120,
    "dropoff_order": 1
  },
  {
    "bus_schedule_id": "sched-001",
    "arrival_place_id": 27,    // Da Lat (6 hours)
    "ticket_price": 180000,
    "duration_minutes": 360,
    "dropoff_order": 2
  },
  {
    "bus_schedule_id": "sched-001",
    "arrival_place_id": 31,    // Nha Trang (8 hours)
    "ticket_price": 250000,
    "duration_minutes": 480,
    "dropoff_order": 3
  }
]
```

**Route Visualization**:
```
HCMC (06:00) → Vung Tau (08:00) → Da Lat (12:00) → Nha Trang (14:00)
   Departure    150k VND         180k VND         250k VND
```

### Example 2: Search Scenarios

#### Scenario A: Find all buses from HCMC
```
GET /buses/search?fromPlaceId=24
Result: All buses departing from HCMC (regardless of destination)
```

#### Scenario B: Find all buses to Da Lat
```
GET /buses/search?toPlaceId=27
Result: All buses with Da Lat as a destination (regardless of departure)
```

#### Scenario C: Specific route on specific day
```
GET /buses/search?fromPlaceId=24&toPlaceId=27&departureDate=2025-06-16
Result: Buses departing HCMC on Mondays with Da Lat as destination
```

## Benefits of This Architecture

### ✅ Advantages

1. **Realistic Route Modeling**
   - Matches real-world bus operations
   - Buses naturally serve multiple stops along a route

2. **Flexible Pricing**
   - Different prices for different destinations
   - Distance-based pricing naturally supported

3. **Efficient Queries**
   - Single query can find complex route combinations
   - Proper indexing on key fields ensures performance

4. **Scalable Design**
   - Easy to add new destinations to existing routes
   - Support for intermediate stops and timing

### ✅ Use Cases Supported

- **Point-to-point travel**: HCMC → Da Lat direct
- **Multi-stop routes**: HCMC → Vung Tau → Da Lat → Nha Trang
- **Hub-and-spoke**: Major city as departure hub
- **Return journeys**: Separate schedules for each direction
- **Seasonal routes**: Different schedules for different times of year

## Performance Considerations

### Database Indexes

```sql
-- Critical indexes for search performance
CREATE INDEX idx_bus_schedules_departure_place_day
ON bus_schedules (departure_place_id, day_of_week, status);

CREATE INDEX idx_bus_dropoffs_arrival_place
ON bus_dropoffs (arrival_place_id, is_active);

CREATE INDEX idx_buses_fleet_active
ON buses (fleet_id, is_active);
```

### Query Optimization

1. **Always filter by fleet_id first** - reduces result set significantly
2. **Use active status filters** - excludes cancelled/inactive schedules
3. **Group by bus.id** - prevents duplicates from multiple dropoffs
4. **Limit pagination** - use reasonable page sizes (≤100 items)

## Migration Notes

### From Single-Route to Multi-Destination

If migrating from a system where `bus_schedules` had `arrival_place_id`:

```sql
-- Step 1: Create dropoffs from existing schedules
INSERT INTO bus_dropoffs (bus_schedule_id, arrival_place_id, ticket_price, dropoff_order)
SELECT id, arrival_place_id, price, 1
FROM bus_schedules
WHERE arrival_place_id IS NOT NULL;

-- Step 2: Remove arrival_place_id from schedules
ALTER TABLE bus_schedules DROP COLUMN arrival_place_id;
```

## Testing Strategy

### Unit Tests
- Test search service with various parameter combinations
- Verify SQL query generation
- Test edge cases (no results, invalid parameters)

### Integration Tests
- End-to-end API testing with real database
- Performance testing with large datasets
- Test complex multi-filter scenarios

### Test Data Coverage
- Multiple fleets with different route patterns
- Various day-of-week combinations
- Different bus types and price ranges
- Both active and inactive schedules/dropoffs

## API Examples

### Basic Route Search
```bash
curl -X GET "http://localhost:3000/v1/fleets/{fleetId}/buses/search?fromPlaceId=24&toPlaceId=27&departureDate=2025-06-16&numTickets=2"
```

### Complex Multi-Filter Search
```bash
curl -X GET "http://localhost:3000/v1/fleets/{fleetId}/buses/search?fromPlaceId=24&toPlaceId=27&departureDate=2025-06-16&busTypes=limousine&minPrice=200000&maxPrice=400000&sortBy=ticket_price&sortOrder=asc"
```

## Future Enhancements

### Possible Extensions
1. **Dynamic Pricing**: Time-based and demand-based pricing
2. **Real-time Availability**: Integration with booking system
3. **Route Optimization**: Suggest alternative routes/times
4. **Geographic Search**: Search by proximity/radius
5. **Multi-modal Transit**: Integration with other transport types

---

*This architecture provides a solid foundation for a flexible, scalable bus routing system that can handle complex real-world transportation scenarios while maintaining good performance and developer experience.*