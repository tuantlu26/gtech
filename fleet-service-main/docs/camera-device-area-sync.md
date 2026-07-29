# Camera Device Area Synchronization

## Issue Description

When updating a camera's device area assignment, the device area's view of its associated cameras may not be immediately updated, causing inconsistencies in the system.

## Root Cause

The camera update process only modifies the camera record but doesn't trigger any refresh mechanism for device area relationships. This can lead to:

1. Stale data in device area queries
2. Inconsistent views between camera and device area services
3. Potential caching issues in frontend applications

## Solution Implementation

### 1. Enhanced Camera Service

The `CameraService.update()` method has been enhanced to:

- Track the old device area ID before updating
- Trigger background refresh of both old and new device areas when the area changes
- Ensure the latest camera data is returned with proper relationships

### 2. New API Endpoint

Added `PATCH /devices/cameras/:id/area` endpoint specifically for device area updates:

```typescript
{
  "device_area_id": "uuid-of-new-area"
}
```

This endpoint provides a dedicated way to update camera areas with guaranteed synchronization.

### 3. Module Dependencies

Updated `CameraStreamingModule` to include `DeviceAreaModule` dependency, ensuring proper service injection.

## API Usage

### Option 1: Use the dedicated area update endpoint (Recommended)

```bash
PATCH /devices/cameras/{camera-id}/area
Content-Type: application/json

{
  "device_area_id": "new-area-uuid"
}
```

### Option 2: Use the general update endpoint

```bash
PATCH /devices/cameras/{camera-id}
Content-Type: application/json

{
  "device_area_id": "new-area-uuid",
  "name": "Updated Camera Name" // other fields as needed
}
```

### Option 3: Use the legacy assign endpoint

```bash
POST /devices/cameras/{camera-id}/area/assign
Content-Type: application/json

{
  "area_id": "new-area-uuid"
}
```

## Best Practices

1. **Use the dedicated endpoint**: Prefer `PATCH /devices/cameras/:id/area` for area-only updates
2. **Refresh client data**: After updating camera areas, refresh device area data in your frontend
3. **Handle async updates**: The system triggers background refresh operations for performance
4. **Error handling**: Always handle potential validation errors for invalid area IDs

## Technical Details

### Background Refresh Process

When a camera's device area changes, the system:

1. Updates the camera record in the database
2. Triggers background refresh of the old device area (if exists)
3. Triggers background refresh of the new device area
4. Returns the updated camera with fresh relationship data

The background refresh operations are non-blocking to maintain API performance.

### Database Relationships

```
Camera.device_area_id -> DeviceArea.id (Many-to-One)
```

The relationship is maintained through foreign key constraints and TypeORM relationships.