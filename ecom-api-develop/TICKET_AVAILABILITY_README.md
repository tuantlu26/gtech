# Ticket Availability Implementation

## Overview

This implementation adds high-performance ticket availability calculation to the bus booking system. It includes remaining ticket counts in the search API and validates availability before booking to prevent overbooking.

## Key Features

### 1. Remaining Ticket Calculation

The system calculates remaining tickets by:
- Getting the total bus capacity (seats)
- Counting sold tickets for the specific schedule, date, and dropoff
- Returning the difference (remaining = total - sold)

### 2. Performance Optimizations

#### Bulk Calculation
Instead of making individual database queries for each schedule/dropoff combination, the system uses a single bulk query to calculate remaining tickets for all combinations at once.

```typescript
// Single query for all schedule/dropoff combinations
const remainingTicketsMap = await this.bulkCalculateRemainingTickets(
  scheduleDataForTicketCalculation,
);
```

#### Efficient SQL Query
The bulk calculation uses a single SQL query with GROUP BY to count sold tickets:

```sql
SELECT
  ticket.bus_schedule_id as schedule_id,
  ticket.departure_date as departure_date,
  ticket.dropoff_id as dropoff_id,
  COUNT(*) as sold_count
FROM tickets ticket
WHERE (conditions for all schedules)
GROUP BY ticket.bus_schedule_id, ticket.departure_date, ticket.dropoff_id
```

### 3. Search API Enhancement

The search API now:
- Calculates remaining tickets for all matching schedules
- Filters out schedules that don't have enough available tickets
- Adds `remainingTickets` field to each dropoff in the response
- Only returns schedules with sufficient availability

### 4. Booking Validation

Before creating tickets, the system validates availability:
- Checks if enough tickets are available
- Throws an error if insufficient tickets remain
- Prevents overbooking scenarios

## API Changes

### Search Endpoint Response

The search endpoint now includes remaining ticket information:

```json
{
  "id": "schedule-1",
  "departure_time": "08:00:00",
  "dropoffs": [
    {
      "id": "dropoff-1",
      "ticket_price": 150000,
      "remainingTickets": 25,
      "arrival_time": "10:30:00",
      "arrival_date": "2024-12-25"
    }
  ]
}
```

### Booking Validation

When creating orders, the system now validates ticket availability:

```typescript
const availabilityCheck = await this.busScheduleService.validateTicketAvailability(
  ticketDto.bus_schedule_id,
  ticketDto.dropoff_id,
  ticketDto.departure_date,
  ticketDto.quantity,
);

if (!availabilityCheck.available) {
  throw new NotFoundException(
    `Not enough tickets available. Requested: ${ticketDto.quantity}, Available: ${availabilityCheck.remainingTickets}`,
  );
}
```

## Methods Added

### BusScheduleService

1. **calculateRemainingTickets()**
   - Calculates remaining tickets for a single schedule/date/dropoff
   - Used for individual availability checks

2. **bulkCalculateRemainingTickets()**
   - Efficiently calculates remaining tickets for multiple schedules
   - Used in search API for performance

3. **validateTicketAvailability()**
   - Validates if enough tickets are available for booking
   - Returns availability status and remaining count

### Updated Methods

1. **searchByPlaceIds()**
   - Now includes ticket availability calculation
   - Filters results based on required ticket quantity
   - Adds remainingTickets to response

## Performance Benefits

1. **Single Database Query**: Instead of N queries for N schedules, uses 1 bulk query
2. **Early Filtering**: Removes unavailable schedules before processing
3. **Efficient Grouping**: Uses SQL GROUP BY for optimal counting
4. **Memory Efficient**: Uses Map for O(1) lookup of calculated values

## Error Handling

- Returns 0 remaining tickets for non-existent schedules
- Validates input parameters
- Provides clear error messages for insufficient availability
- Gracefully handles edge cases (empty results, invalid dates)

## Testing

The implementation includes comprehensive tests that:
- Mock the ticket repository properly
- Test bulk calculation logic
- Verify search filtering works correctly
- Ensure error handling functions properly

## Usage Examples

### Search with Ticket Requirements
```
GET /v1/bus-schedules/search?fromPlaceId=1&toPlaceId=2&departureDate=2024-12-25&numTickets=3
```

### Response with Availability
```json
[
  {
    "id": "schedule-1",
    "dropoffs": [
      {
        "id": "dropoff-1",
        "remainingTickets": 25
      }
    ]
  }
]
```

Only schedules with at least 3 available tickets will be returned.