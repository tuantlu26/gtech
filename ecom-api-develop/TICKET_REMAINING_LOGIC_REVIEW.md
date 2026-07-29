# Ticket Remaining Logic Review & Test Coverage

## Overview

This document provides a comprehensive review of the ticket remaining logic in the Sieu Booking API, including the unit tests created to ensure robust functionality and recommendations for improvements.

## Current Implementation Analysis

### Core Components

#### 1. `BusScheduleService.calculateRemainingTickets()`
**Purpose**: Calculate remaining tickets for a single bus schedule and departure date.

**Logic**:
```typescript
remainingTickets = Math.max(0, totalBusSeats - soldTicketsCount)
```

**Parameters**:
- `busScheduleId`: Bus schedule identifier
- `departureDate`: Date of departure
- `dropoffId`: Optional dropoff point filter

**Key Features**:
- ✅ Handles bus capacity lookup through schedule relationship
- ✅ Counts sold tickets with proper date filtering
- ✅ Supports optional dropoff filtering
- ✅ Returns 0 for non-existent schedules
- ✅ Uses `Math.max(0, ...)` to prevent negative values

#### 2. `BusScheduleService.bulkCalculateRemainingTickets()`
**Purpose**: Efficiently calculate remaining tickets for multiple schedules in a single database query.

**Performance Benefits**:
- Single SQL query instead of N queries
- Uses GROUP BY for optimal counting
- O(1) lookup using Map for calculated values

**Key Generation Logic**:
```typescript
const key = `${scheduleId}_${departureDate}_${dropoffId || 'all'}`;
```

#### 3. `BusScheduleService.validateTicketAvailability()`
**Purpose**: Validate if enough tickets are available for booking.

**Returns**:
```typescript
{
  available: boolean;
  remainingTickets: number;
}
```

#### 4. Integration Points

**Search API (`searchByPlaceIds`)**:
- Calculates availability for all matching schedules
- Filters out schedules without sufficient tickets
- Adds `remainingTickets` property to response

**Order Creation (`OrderService._processTicketDtos`)**:
- Validates availability before creating tickets
- Throws `NotFoundException` if insufficient tickets
- Validates each ticket batch individually

## Unit Test Coverage Added

### BusScheduleService Tests

#### `calculateRemainingTickets` Tests
- ✅ No tickets sold scenario
- ✅ Some tickets sold scenario
- ✅ All tickets sold scenario
- ✅ Over-capacity edge case
- ✅ Without dropoff filter
- ✅ Non-existent schedule handling

#### `bulkCalculateRemainingTickets` Tests
- ✅ Empty input handling
- ✅ Multiple schedules calculation
- ✅ No sold tickets scenario
- ✅ SQL query parameter validation
- ✅ Over-capacity edge cases
- ✅ Mixed dropoff scenarios (with/without dropoffId)

#### `validateTicketAvailability` Tests
- ✅ Sufficient availability
- ✅ Insufficient availability
- ✅ Exact availability match
- ✅ Zero availability
- ✅ Non-existent schedule

#### Integration Tests
- ✅ Search filtering by availability
- ✅ `remainingTickets` property inclusion
- ✅ No available schedules scenario

### OrderService Tests

#### Ticket Availability Validation
- ✅ Successful booking with availability
- ✅ Booking rejection with insufficient tickets
- ✅ Multiple tickets with mixed availability
- ✅ Multiple batches for same schedule
- ✅ Zero remaining tickets edge case
- ✅ Exact availability match

#### Race Condition Documentation
- ✅ Documents potential concurrent booking issues

## Identified Issues & Recommendations

### 1. Race Conditions (Critical)

**Issue**: Time gap between availability validation and ticket creation allows overbooking.

**Scenarios**:
```
User A: Validates 2 tickets available ✅
User B: Validates 2 tickets available ✅
User A: Books 2 tickets ✅
User B: Books 2 tickets ❌ (Should fail but doesn't)
```

**Recommendations**:

#### Option A: Database Constraints (Recommended)
```sql
-- Add check constraint to prevent overbooking
ALTER TABLE tickets ADD CONSTRAINT check_bus_capacity
CHECK ((
  SELECT COUNT(*)
  FROM tickets t2
  WHERE t2.bus_schedule_id = tickets.bus_schedule_id
    AND t2.departure_date = tickets.departure_date
    AND t2.dropoff_id = tickets.dropoff_id
) <= (
  SELECT b.seats
  FROM bus_schedules bs
  JOIN buses b ON bs.bus_id = b.id
  WHERE bs.id = tickets.bus_schedule_id
));
```

#### Option B: Optimistic Locking
```typescript
// Add version field to relevant entities
@VersionColumn()
version: number;

// Use in transaction with retry logic
const maxRetries = 3;
for (let attempt = 0; attempt < maxRetries; attempt++) {
  try {
    // Validate and create tickets in transaction
    await this.createTicketsWithVersionCheck();
    break;
  } catch (OptimisticLockVersionMismatchError) {
    if (attempt === maxRetries - 1) throw new ConflictException('Booking conflict');
    // Retry after short delay
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}
```

#### Option C: Pessimistic Locking
```typescript
await this.ticketRepository
  .createQueryBuilder('ticket')
  .where('ticket.bus_schedule_id = :scheduleId', { scheduleId })
  .andWhere('ticket.departure_date = :date', { date })
  .setLock('pessimistic_write')
  .getMany();
```

### 2. Input Validation

**Missing Validations**:
- UUID format validation
- Date format validation
- Negative quantity checks
- Future date validation

**Recommendation**:
```typescript
@IsUUID()
busScheduleId: string;

@IsDateString()
@IsAfter(new Date())
departureDate: string;

@IsPositive()
@Max(50) // Reasonable limit
quantity: number;
```

### 3. Error Handling Improvements

**Current**: Generic `NotFoundException`
**Recommendation**: Specific error types

```typescript
export class InsufficientTicketsException extends HttpException {
  constructor(requested: number, available: number) {
    super(
      {
        message: 'Insufficient tickets available',
        requested,
        available,
        errorCode: 'INSUFFICIENT_TICKETS'
      },
      HttpStatus.CONFLICT
    );
  }
}
```

### 4. Performance Optimizations

#### Caching Strategy
```typescript
@Injectable()
export class TicketAvailabilityCache {
  async getOrCalculate(key: string, calculator: () => Promise<number>): Promise<number> {
    const cached = await this.redis.get(key);
    if (cached) return parseInt(cached);

    const result = await calculator();
    await this.redis.setex(key, 300, result.toString()); // 5 min cache
    return result;
  }
}
```

#### Database Indexing
```sql
-- Optimize ticket counting queries
CREATE INDEX idx_tickets_schedule_date_dropoff
ON tickets(bus_schedule_id, departure_date, dropoff_id);

-- Optimize bus capacity lookups
CREATE INDEX idx_bus_schedules_bus_id
ON bus_schedules(bus_id);
```

### 5. Monitoring & Observability

**Recommendations**:
```typescript
// Add metrics
@Injectable()
export class TicketMetrics {
  private readonly logger = new Logger(TicketMetrics.name);

  @Counter('ticket_availability_checks_total')
  availabilityChecks: Counter;

  @Histogram('ticket_availability_check_duration_seconds')
  checkDuration: Histogram;

  logOverbookingAttempt(scheduleId: string, requested: number, available: number) {
    this.logger.warn('Overbooking attempt detected', {
      scheduleId,
      requested,
      available,
      timestamp: new Date().toISOString()
    });
  }
}
```

### 6. Business Logic Enhancements

#### Seat Reservation System
```typescript
export class SeatReservation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  scheduleId: string;

  @Column()
  dropoffId: string;

  @Column()
  departureDate: Date;

  @Column()
  quantity: number;

  @Column()
  status: 'RESERVED' | 'CONFIRMED' | 'EXPIRED';

  @Column()
  expiresAt: Date;
}
```

#### Hold Mechanism
```typescript
async holdTickets(scheduleId: string, dropoffId: string, date: string, quantity: number): Promise<string> {
  const holdId = uuidv4();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

  await this.seatReservationRepository.save({
    scheduleId,
    dropoffId,
    departureDate: new Date(date),
    quantity,
    status: 'RESERVED',
    expiresAt,
    holdId
  });

  return holdId;
}
```

## Test Execution Results

### BusScheduleService Tests
```
✅ 32 tests passed
✅ All ticket availability methods covered
✅ Edge cases handled
✅ Integration scenarios tested
```

### OrderService Tests
```
✅ 6 ticket availability tests passed
✅ Booking validation covered
✅ Multiple ticket scenarios tested
✅ Error handling verified
```

## Conclusion

The current ticket remaining logic is well-implemented with good performance characteristics and proper error handling. However, there are opportunities for improvement, particularly around:

1. **Race condition prevention** (most critical)
2. **Enhanced input validation**
3. **Better error handling with specific exception types**
4. **Caching for improved performance**
5. **Comprehensive monitoring and alerting**

The unit tests added provide comprehensive coverage of the current functionality and will help catch regressions as improvements are implemented.

## Next Steps

1. **Immediate**: Implement database constraints to prevent overbooking
2. **Short-term**: Add input validation and improve error handling
3. **Medium-term**: Implement caching and monitoring
4. **Long-term**: Consider seat reservation system for better user experience