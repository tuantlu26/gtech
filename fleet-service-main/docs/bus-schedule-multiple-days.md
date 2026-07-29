# Bus Schedule Multiple Days Feature

## Overview

The bus schedule system has been enhanced to support multiple days of the week in a single schedule record, reducing data entry effort and improving efficiency.

## Changes Made

### 1. Database Schema Changes

- **Old**: `day_of_week` column (integer, single day)
- **New**: `days_of_week` column (JSON array, multiple days)

### 2. Entity Updates

```typescript
// Old
@Column({ name: 'day_of_week', type: 'int', nullable: true })
day_of_week?: number;

// New
@Column({ name: 'days_of_week', type: 'json', nullable: true })
days_of_week?: number[];
```

### 3. DTO Updates

The `CreateBusScheduleDto` now accepts an array of days:

```typescript
@ApiPropertyOptional({
  description: 'Days of week (array of numbers: 0-6, where 0 is Sunday)',
  example: [1, 2, 3, 4, 5], // Monday to Friday
  type: [Number],
  isArray: true,
})
@IsOptional()
@IsArray()
@ArrayMinSize(1, { message: 'At least one day must be specified' })
@ArrayMaxSize(7, { message: 'Maximum 7 days can be specified' })
@IsInt({ each: true })
@Min(0, { each: true })
@Max(6, { each: true })
days_of_week?: number[];
```

## Usage Examples

### Creating a Schedule for Multiple Days

**Before** (required multiple API calls):
```json
// POST /api/v1/bus-schedules (5 separate calls)
{
  "bus_id": "bus-123",
  "departure_place_id": 24,
  "departure_time": "08:00:00",
  "day_of_week": 1 // Monday only
}
```

**After** (single API call):
```json
// POST /api/v1/bus-schedules
{
  "bus_id": "bus-123",
  "departure_place_id": 24,
  "departure_time": "08:00:00",
  "days_of_week": [1, 2, 3, 4, 5] // Monday to Friday
}
```

### Common Day Combinations

You can use the utility constants for common patterns:

```typescript
import { COMMON_DAY_COMBINATIONS } from '../utils/days-of-week.util';

// Weekdays only
days_of_week: COMMON_DAY_COMBINATIONS.WEEKDAYS // [1, 2, 3, 4, 5]

// Weekends only
days_of_week: COMMON_DAY_COMBINATIONS.WEEKENDS // [0, 6]

// Whole week
days_of_week: COMMON_DAY_COMBINATIONS.WHOLE_WEEK // [0, 1, 2, 3, 4, 5, 6]
```

## Migration

### Database Migration

Run the provided SQL migration to update existing data:

```sql
-- Convert existing single day_of_week to JSON array (PostgreSQL)
ALTER TABLE bus_schedules ADD COLUMN days_of_week_temp JSONB;
UPDATE bus_schedules
SET days_of_week_temp = jsonb_build_array(day_of_week)
WHERE day_of_week IS NOT NULL;
ALTER TABLE bus_schedules DROP COLUMN day_of_week;
ALTER TABLE bus_schedules RENAME COLUMN days_of_week_temp TO days_of_week;
```

### API Migration

- **Breaking Change**: The entity field has changed from `day_of_week` to `days_of_week`
- **Backward Compatibility**: The bulk creation endpoint (`POST /api/v1/bus-schedules/bulk`) is maintained for backward compatibility
- **Recommended**: Use the main endpoint with `days_of_week` array for new implementations

## Query Performance

The new structure uses JSON queries for filtering:

```sql
-- Find schedules that run on Monday (day 1)
-- PostgreSQL syntax
SELECT * FROM bus_schedules
WHERE days_of_week::jsonb @> '[1]';

-- Find schedules that run on any of multiple days
-- PostgreSQL syntax
SELECT * FROM bus_schedules
WHERE days_of_week::jsonb @> '[1]'
   OR days_of_week::jsonb @> '[2]';
```

An index has been added to optimize these queries:
```sql
-- PostgreSQL GIN index for JSONB queries
CREATE INDEX idx_bus_schedules_days_of_week
ON bus_schedules USING GIN (days_of_week);
```

## Benefits

1. **Reduced Data Entry**: Create one schedule record for multiple days instead of separate records
2. **Better Data Consistency**: Single record reduces chances of inconsistent data across days
3. **Improved Maintenance**: Update times, prices, or other attributes for all days at once
4. **Cleaner API**: Fewer API calls needed for common use cases

## Utility Functions

The `days-of-week.util.ts` file provides helpful utilities:

- `validateDaysOfWeek()`: Validate day array
- `normalizeDaysOfWeek()`: Sort and deduplicate days
- `formatDaysOfWeek()`: Human-readable day names
- `includesDay()`: Check if specific day is included
- `getNextOccurrence()`: Find next occurrence date

## Example Implementation

```typescript
// Service usage
async createWeekdaySchedule(scheduleData: Partial<CreateBusScheduleDto>) {
  return await this.busScheduleService.create({
    ...scheduleData,
    days_of_week: COMMON_DAY_COMBINATIONS.WEEKDAYS
  });
}

// Query schedules for a specific day
async findSchedulesForToday() {
  const today = new Date().getDay(); // 0-6
  return await this.busScheduleService.findByDayOfWeek(today);
}
```

## Testing

Update your tests to use the new `days_of_week` field:

```typescript
const mockSchedule = {
  id: '1',
  days_of_week: [1, 2, 3, 4, 5], // Instead of day_of_week: 1
  ...otherFields
};
```