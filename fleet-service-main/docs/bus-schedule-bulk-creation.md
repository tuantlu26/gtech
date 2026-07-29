# Bus Schedule Bulk Creation

This guide explains how to create bus schedules for multiple days or the entire week using the new bulk creation functionality.

## Overview

The bulk schedule creation feature allows you to create multiple bus schedules at once for different days of the week, making it easy to set up weekly recurring schedules.

## API Endpoints

### Create Bulk Schedules
```
POST /api/v1/bus-schedules/bulk
```

Creates multiple bus schedules for the same bus and route but different days of the week.

### Get Schedules by Multiple Days
```
GET /api/v1/bus-schedules/days?daysOfWeek=1,2,3,4,5
```

Retrieves schedules for multiple days of the week.

## Day of Week Values

- `0` = Sunday
- `1` = Monday
- `2` = Tuesday
- `3` = Wednesday
- `4` = Thursday
- `5` = Friday
- `6` = Saturday

## Common Schedule Patterns

The system provides helper constants for common scheduling patterns:

- **Whole Week**: `[0,1,2,3,4,5,6]` - All days
- **Weekdays**: `[1,2,3,4,5]` - Monday to Friday
- **Weekends**: `[0,6]` - Saturday and Sunday
- **Monday to Saturday**: `[1,2,3,4,5,6]` - Monday to Saturday

## Usage Examples

### Example 1: Create Weekly Schedule (Monday to Friday)

```json
POST /api/v1/bus-schedules/bulk
{
  "bus_id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "departure_place_id": 24,
  "departure_time": "08:00:00",
  "arrival_time": "12:00:00",
  "days_of_week": [1, 2, 3, 4, 5],
  "price": 150000,
  "available_seats": 45,
  "status": "active",
  "notes": "Weekly morning schedule"
}
```

This creates 5 schedules (Monday through Friday) with the same departure time and other details.

### Example 2: Create Whole Week Schedule

```json
POST /api/v1/bus-schedules/bulk
{
  "bus_id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "departure_place_id": 24,
  "departure_time": "15:30:00",
  "arrival_time": "19:30:00",
  "days_of_week": [0, 1, 2, 3, 4, 5, 6],
  "price": 200000,
  "available_seats": 40,
  "status": "active",
  "notes": "Daily afternoon schedule"
}
```

This creates 7 schedules (entire week) with the same departure time and other details.

### Example 3: Create Weekend Schedule

```json
POST /api/v1/bus-schedules/bulk
{
  "bus_id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "departure_place_id": 24,
  "departure_time": "10:00:00",
  "arrival_time": "14:00:00",
  "days_of_week": [0, 6],
  "price": 180000,
  "available_seats": 35,
  "status": "active",
  "notes": "Weekend schedule"
}
```

This creates 2 schedules (Saturday and Sunday) with the same departure time and other details.

## Response Format

The bulk creation endpoint returns an array of created schedules:

```json
[
  {
    "id": "schedule-id-1",
    "bus_id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "departure_place_id": 24,
    "departure_time": "08:00:00",
    "arrival_time": "12:00:00",
    "day_of_week": 1,
    "price": 150000,
    "available_seats": 45,
    "status": "active",
    "notes": "Weekly morning schedule",
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  },
  {
    "id": "schedule-id-2",
    "bus_id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "departure_place_id": 24,
    "departure_time": "08:00:00",
    "arrival_time": "12:00:00",
    "day_of_week": 2,
    "price": 150000,
    "available_seats": 45,
    "status": "active",
    "notes": "Weekly morning schedule",
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  }
  // ... more schedules for each day
]
```

## Querying Schedules by Multiple Days

You can retrieve schedules for multiple days using the `/days` endpoint:

```
GET /api/v1/bus-schedules/days?daysOfWeek=1,2,3,4,5
```

This returns all active schedules for weekdays (Monday to Friday).

## Frontend Integration

### TypeScript/JavaScript Example

```typescript
// Helper constants (copy from the DTO file)
const DAYS_OF_WEEK = {
  SUNDAY: 0,
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
} as const;

const COMMON_SCHEDULES = {
  WHOLE_WEEK: [0, 1, 2, 3, 4, 5, 6],
  WEEKDAYS: [1, 2, 3, 4, 5],
  WEEKENDS: [0, 6],
  MONDAY_TO_SATURDAY: [1, 2, 3, 4, 5, 6],
} as const;

// Create weekday schedule
const createWeekdaySchedule = async (busId: string, departureTime: string) => {
  const response = await fetch('/api/v1/bus-schedules/bulk', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer your-jwt-token'
    },
    body: JSON.stringify({
      bus_id: busId,
      departure_place_id: 24,
      departure_time: departureTime,
      arrival_time: "12:00:00",
      days_of_week: COMMON_SCHEDULES.WEEKDAYS,
      price: 150000,
      available_seats: 45,
      status: "active"
    })
  });

  return await response.json();
};

// Get weekday schedules
const getWeekdaySchedules = async () => {
  const response = await fetch('/api/v1/bus-schedules/days?daysOfWeek=1,2,3,4,5');
  return await response.json();
};
```

## Validation Rules

- `days_of_week`: Must be an array with 1-7 elements
- Each day must be a number between 0-6
- Duplicate days are automatically handled by the database
- All other fields follow the same validation as single schedule creation

## Benefits

1. **Efficiency**: Create multiple schedules with a single API call
2. **Consistency**: Ensures all schedules for the week have the same configuration
3. **Flexibility**: Choose any combination of days
4. **Easy Maintenance**: Bulk operations reduce management overhead

## Best Practices

1. Use the helper constants for common day patterns
2. Create different schedules for different times of day (morning, afternoon, evening)
3. Consider different pricing for weekdays vs weekends
4. Use meaningful notes to describe the schedule pattern
5. Test with a small number of days first before creating full weekly schedules

## Error Handling

The API will return appropriate error messages if:
- The specified bus doesn't exist
- Invalid day values are provided
- Required fields are missing
- Validation fails on any field

All schedules are created in a single transaction, so if any schedule fails, none will be created.