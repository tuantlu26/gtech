# Device Relationships & API Documentation

## Overview

The fleet service implements a flexible device management system that supports encoding devices (like HIKVision NVRs) and cameras with logical grouping through device areas. This document explains the relationships, available APIs, and usage patterns.

## Architecture & Relationships

### Entity Relationship Diagram

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Encoding       │     │  Device Area    │◀────│     Camera      │
│  Device         │     │                 │     │                 │
│                 │     │  - Hierarchical │     │                 │
│ - Manages cams  │     │  - Generic      │     │ - Single area   │
│ - Records video │     │  - Logical      │     │ - Single NVR    │
│ - HIKVision NVR │     │    grouping     │     │   assignment    │
│ - ISAPI         │     │                 │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        ▲                         │                         │
        │                         │                         │
        │              ┌──────────▼─────────────────────────┘
        │              │          OneToOne (required)
        │              │          Each camera has exactly
        │              │          one device area
        │              │
        └──────────────┼──────────────────────────────────────┐
                       │                                      │
                       ▼                                      ▼
                  ManyToOne                              OneToMany
                  (optional)                           (manages multiple)

    ManyToOne relationship:
    Camera ────► belongs to ────► Encoding Device

    Benefits:
    • Cameras have single point of management
    • Simplified recording and storage organization
    • Clear ownership and responsibility model
    • Efficient resource allocation per NVR
```

### Key Relationships

1. **Camera ↔ Encoding Device** (Many-to-One)
   - **Type**: ManyToOne (optional)
   - **Purpose**: Single point of management for recording and storage
   - **Constraint**: Each camera can belong to only one encoding device
   - **Business Logic**: One NVR manages multiple cameras
   - **Use Cases**: Organized recording, efficient storage management, clear device ownership

2. **Camera ↔ Device Area** (One-to-One, Optional)
   - **Type**: OneToOne (optional)
   - **Purpose**: Physical/logical location assignment for organization
   - **Constraint**: Each camera can optionally be assigned to one device area
   - **Business Logic**: Cameras can exist without area assignment for flexible deployment

3. **Encoding Device ↔ Device Area**
   - **Type**: ManyToOne (optional)
   - **Purpose**: Logical grouping of encoding devices by location/function
   - **Constraint**: Can exist without area assignment

4. **Device Area Hierarchy**
   - **Type**: Self-referencing (parent-child)
   - **Purpose**: Hierarchical organization (Building → Floor → Section)
   - **Features**: Supports unlimited nesting levels

## Core Concepts

### Device Area
- **Central Hub**: Acts as the primary relationship coordinator
- **Hierarchical**: Supports parent-child relationships with `hierarchy_path` array
- **Generic**: Not tied to specific device types or brands
- **Flexible**: Allows logical grouping based on business needs

### Encoding Device
- **Purpose**: Manages multiple cameras (NVR/DVR functionality)
- **Protocols**: HIKVision Private, ONVIF, GB28181, RTSP
- **Area Assignment**: Optional - can exist independently
- **Connection**: Supports connection testing and device information retrieval
- **Camera Management**: Can manage multiple cameras in many-to-many relationship

### Camera
- **Purpose**: Individual video capture devices
- **Area Assignment**: Optional - can be assigned to a device area for organization
- **Encoding Device Assignment**: Optional - can belong to one encoding device
- **Streaming**: RTSP to HLS conversion support
- **Proxy Support**: Configurable proxy URL for network traversal
- **Recording**: Video stored by assigned encoding device

## API Reference

### Base URLs
- **Device Areas**: `/devices/areas`
- **Encoding Devices**: `/devices/encoding-devices`
- **Cameras**: `/devices/cameras`

---

## Device Area APIs

### Core CRUD Operations

#### Create Device Area
```http
POST /devices/areas
Content-Type: application/json

{
  "area_name": "Driver Section",
  "description": "Camera area covering the driver seat",
  "parent_area_id": "parent-uuid", // Optional
  "sequence_index": 1 // Optional, default: 0
}
```

#### List Device Areas
```http
GET /devices/areas
```

#### Get Device Area
```http
GET /devices/areas/{id}
```

#### Delete Device Area (Cascade)
```http
DELETE /devices/areas/{id}
```
> **Note**: Automatically deletes all child areas in the hierarchy

### Hierarchical Operations

#### Get Area Hierarchy
```http
GET /devices/areas/{id}/hierarchy
```
**Response**: Array of areas from root to current area

#### Get Child Areas
```http
GET /devices/areas/{id}/children
```
**Response**: Direct child areas only

### 🆕 **New Relationship APIs**

#### Get All Devices in Area
```http
GET /devices/areas/{id}/devices
```
**Response**:
```json
{
  "encoding_devices": [
    {
      "id": "enc-device-uuid",
      "device_name": "Entrance NVR",
      "device_address": "192.168.1.100",
      "is_connected": true,
      "device_area": { "id": "area-uuid", "area_name": "Entrance" }
    }
  ],
  "cameras": [
    {
      "id": "camera-uuid",
      "name": "Camera 213",
      "ip": "192.168.1.213",
      "is_streaming": false,
      "device_area": { "id": "area-uuid", "area_name": "Entrance" }
    }
  ]
}
```

#### Bulk Assign Devices to Area
```http
POST /devices/areas/{id}/assign-devices
Content-Type: application/json

{
  "encoding_device_ids": ["device-uuid-1", "device-uuid-2"], // Optional
  "camera_ids": ["camera-uuid-1", "camera-uuid-2"] // Optional
}
```
**Response**: Updated area with all assigned devices

### Sync Operations

#### Get Sync Status
```http
GET /devices/areas/sync/device/{deviceId}
```

#### Retry Failed Syncs
```http
POST /devices/areas/sync/device/{deviceId}/retry
```

---

## Encoding Device APIs

### Core CRUD Operations

#### Create Encoding Device
```http
POST /devices/encoding-devices
Content-Type: application/json

{
  "device_name": "Entrance Camera Device",
  "device_address": "192.168.1.100",
  "device_port": 8000,
  "user_name": "admin",
  "password": "password123",
  "brand": "hikvision", // Optional, default: hikvision
  "access_protocol": "hikvision_private", // Optional
  "device_area_id": "area-uuid", // Optional
  "create_area_with_device_name": false // Optional
}
```

#### List Encoding Devices
```http
GET /devices/encoding-devices?search=entrance&brand=hikvision&is_connected=true&page=1&limit=10
```

**Query Parameters**:
- `search`: Device name or address
- `brand`: hikvision, dahua, axis
- `access_protocol`: hikvision_private, onvif, gb28181, rtsp
- `is_connected`: true/false
- `is_active`: true/false
- `page`, `limit`: Pagination
- `sort_by`, `sort_order`: Sorting

#### Get Encoding Device
```http
GET /devices/encoding-devices/{id}
```

#### Update Encoding Device
```http
PATCH /devices/encoding-devices/{id}
Content-Type: application/json

{
  "device_name": "Updated Device Name",
  "device_area_id": "new-area-uuid"
}
```

#### Delete Encoding Device
```http
DELETE /devices/encoding-devices/{id}
```

### Device Management

#### Test Device Connection
```http
POST /devices/encoding-devices/{id}/test-connection
```
**Response**:
```json
{
  "connected": true,
  "message": "Connection successful"
}
```

### Area Assignment

#### Assign Area to Device
```http
POST /devices/encoding-devices/{id}/area/assign
Content-Type: application/json

{
  "area_id": "area-uuid"
}
```

#### Remove Area from Device
```http
POST /devices/encoding-devices/{id}/area/remove
```

### 🆕 **New Relationship APIs**

#### Get Related Cameras (Same Area)
```http
GET /devices/encoding-devices/{id}/related-cameras
```
**Purpose**: Get all cameras in the same device area as the encoding device
**Response**: Array of cameras in the same area

#### Get Encoding Device with All Cameras
```http
GET /devices/encoding-devices/{id}/with-cameras
```
**Purpose**: Get encoding device with all cameras it manages
**Response**: Encoding device object with populated cameras array

---

## Camera APIs

### Core CRUD Operations

#### Create Camera
```http
POST /devices/cameras
Content-Type: application/json

{
  "name": "Camera 213",
  "ip": "192.168.1.213",
  "port": 554,
  "username": "admin",
  "password": "password123",
  "path": "/stream",
  "brand": "hikvision", // Optional, default: hikvision
  "encoding_device_id": "enc-device-uuid", // Optional - single encoding device
  "device_area_id": "area-uuid", // Optional - camera location
  "model": "DS-2CD2086G2-I", // Optional
  "resolution": "1920x1080", // Optional
  "frame_rate": 30 // Optional
}
```

**Note**: Cameras can be created with minimal information and have optional assignments to device areas and encoding devices.

### **Encoding Device Assignment Management**

#### Assign Encoding Device to Camera
```http
POST /devices/cameras/{id}/encoding-devices/assign
Content-Type: application/json

{
  "encoding_device_ids": ["enc-device-uuid"]
}
```
**Purpose**: Assign one encoding device to manage a camera
**Constraint**: Only one encoding device can be assigned per camera

#### Remove Encoding Device from Camera
```http
POST /devices/cameras/{id}/encoding-devices/remove
```
**Purpose**: Remove the encoding device assignment from camera

#### Get Encoding Device for Camera
```http
GET /devices/cameras/{id}/encoding-devices
```
**Purpose**: Get the encoding device currently managing this camera
**Response**: Array with single encoding device or empty array

#### List Cameras
```http
GET /devices/cameras?search=camera&device_area_id=area-uuid&is_active=true&page=1&limit=20
```

**Query Parameters**:
- `search`: Camera name
- `brand`: hikvision, dahua, axis
- `device_area_id`: Filter by device area
- `is_active`: true/false
- `is_streaming`: true/false
- `page`, `limit`: Pagination

#### Get Camera
```http
GET /devices/cameras/{id}
```

#### Update Camera
```http
PATCH /devices/cameras/{id}
Content-Type: application/json

{
  "name": "Updated Camera Name",
  "device_area_id": "new-area-uuid"
}
```

#### Delete Camera
```http
DELETE /devices/cameras/{id}
```

### Area Management

#### Get Cameras by Device Area
```http
GET /devices/cameras/device-area/{deviceAreaId}
```

#### 🆕 **Get Cameras by Encoding Device**
```http
GET /devices/cameras/encoding-device/{encodingDeviceId}
```
**Purpose**: Get all cameras managed by a specific encoding device
**Response**: Array of cameras with device area and encoding device details

#### Assign Area to Camera
```http
POST /devices/cameras/{id}/area/assign
Content-Type: application/json

{
  "area_id": "area-uuid"
}
```

#### Remove Area from Camera (Not Allowed)
```http
POST /devices/cameras/{id}/area/remove
```
**Response**: Always returns `400 Bad Request` - device area is required for cameras

### Connection Testing

#### Test Camera Connection
```http
POST /devices/cameras/{id}/test-connection
```

### 🆕 **New Relationship API**

#### Get Related Encoding Devices
```http
GET /devices/cameras/{id}/related-encoding-devices
```
**Purpose**: Get all encoding devices in the same device area as the camera
**Response**: Array of encoding devices in the same area

### Streaming Operations

#### Start Stream
```http
POST /devices/cameras/{id}/stream/start
```

#### Stop Stream
```http
DELETE /devices/cameras/{id}/stream/stop
```

#### Get Stream Status
```http
GET /devices/cameras/{id}/stream/status
```

#### Stop All Streams
```http
DELETE /devices/cameras/streams/stop-all
```

---

## Common Usage Patterns

### 1. Complete Device Setup Workflow

```bash
# Step 1: Create a device area
POST /devices/areas
{
  "area_name": "Entrance Area",
  "description": "Main entrance monitoring"
}
# Response: { "id": "area-uuid-1", ... }

# Step 2: Create encoding devices
POST /devices/encoding-devices
{
  "device_name": "Primary NVR",
  "device_address": "192.168.1.100",
  "user_name": "admin",
  "password": "password123",
  "device_area_id": "area-uuid-1"
}
# Response: { "id": "enc-device-uuid-1", ... }

POST /devices/encoding-devices
{
  "device_name": "Backup NVR",
  "device_address": "192.168.1.101",
  "user_name": "admin",
  "password": "password123",
  "device_area_id": "area-uuid-1"
}
# Response: { "id": "enc-device-uuid-2", ... }

# Step 3: Create cameras (can be independent or with assignments)
POST /devices/cameras
{
  "name": "Entrance Camera 1",
  "ip": "192.168.1.201",
  "username": "admin",
  "password": "password123",
  "path": "/stream",
  "encoding_device_id": "enc-device-uuid-1", // Optional: assign to primary NVR
  "device_area_id": "area-uuid-1" // Optional: can be derived from encoding devices
}

# Alternative: Create camera independently and assign later
POST /devices/cameras
{
  "name": "Entrance Camera 2",
  "ip": "192.168.1.202",
  "username": "admin",
  "password": "password123",
  "path": "/stream",
  "device_area_id": "area-uuid-1"
}
# Response: { "id": "camera-uuid-2", ... }

# Step 4: Assign encoding device later
POST /devices/cameras/camera-uuid-2/encoding-devices/assign
{
  "encoding_device_ids": ["enc-device-uuid-1"]
}

# Step 5: Test connections
POST /devices/encoding-devices/enc-device-uuid-1/test-connection
POST /devices/cameras/camera-uuid-1/test-connection
```

### 2. Camera Management

```bash
# Create camera without encoding device assignment
POST /devices/cameras
{
  "name": "Flexible Camera",
  "ip": "192.168.1.203",
  "username": "admin",
  "password": "password123",
  "path": "/stream",
  "device_area_id": "area-uuid-1"
}

# Later assign to primary NVR
POST /devices/cameras/camera-uuid/encoding-devices/assign
{
  "encoding_device_ids": ["primary-nvr-uuid"]
}

# Change to different NVR
POST /devices/cameras/camera-uuid/encoding-devices/assign
{
  "encoding_device_ids": ["backup-nvr-uuid"]
}

# Remove NVR assignment
POST /devices/cameras/camera-uuid/encoding-devices/remove

# Check current assignment
GET /devices/cameras/camera-uuid/encoding-devices
```

### 3. Load Distribution

```bash
# Distribute cameras across multiple NVRs for load balancing
POST /devices/cameras/camera-1/encoding-devices/assign
{
  "encoding_device_ids": ["nvr-1"]
}

POST /devices/cameras/camera-2/encoding-devices/assign
{
  "encoding_device_ids": ["nvr-2"]
}

POST /devices/cameras/camera-3/encoding-devices/assign
{
  "encoding_device_ids": ["nvr-1"]
}

# Get cameras managed by specific NVR
GET /devices/cameras/encoding-device/nvr-1

# Get NVR with all its cameras
GET /devices/encoding-devices/nvr-1/with-cameras
```

### Business Rules

1. **Single Encoding Device**: Each camera can only be assigned to one encoding device at a time
2. **Optional Area Assignment**: Cameras can exist without device area assignment
3. **Unique Device Addresses**: Encoding devices must have unique IP addresses
4. **Cascade Deletion**: Deleting a device area removes all child areas
5. **Area Validation**: Device area must exist before assignment (if provided)
6. **Connection Testing**: Non-blocking - devices can be created even if connection fails
7. **Single Point Recording**: Each camera records to only one encoding device
8. **Load Distribution**: Cameras can be distributed across multiple NVRs to balance storage load

---

## Best Practices

### 1. Area Organization
- Use hierarchical areas to match physical layout
- Group devices by logical function (entrance, parking, loading dock)
- Consider future scalability when designing area structure

### 2. Device Management
- Test connections after creating devices
- Use descriptive names that include location/purpose
- Regularly monitor connection status

### 3. API Usage
- Use bulk operations for efficiency when managing multiple devices
- Implement proper error handling for network operations
- Cache device lists and refresh periodically

### 4. Security
- Store device passwords securely
- Use HTTPS for all API communications
- Implement proper authentication and authorization

### 5. Recording Management
- Group cameras by their recording device (encoding device)
- Use encoding device APIs to manage recording settings for all cameras
- Monitor storage capacity and health at the encoding device level
- Implement backup strategies per encoding device

---

## Migration Guide

### From Legacy Systems

If migrating from systems without device areas:

1. **Create default areas** for existing devices
2. **Bulk assign** devices to appropriate areas using the new API
3. **Update frontend** to use relationship APIs
4. **Test thoroughly** before removing legacy endpoints

### API Changes

The new relationship APIs are **additive** - all existing APIs remain functional:
- No breaking changes to existing endpoints
- New APIs provide enhanced functionality
- Gradual migration is supported

---

## Troubleshooting

### Common Issues

1. **Device Area Required Error**
   - **Cause**: Trying to create a camera without `device_area_id`
   - **Solution**: Ensure device area exists and provide valid UUID

2. **Connection Test Failures**
   - **Cause**: Network connectivity, wrong credentials, or device offline
   - **Solution**: Verify network access, check credentials, confirm device status

3. **Bulk Assignment Partial Failures**
   - **Cause**: Some device IDs don't exist or are invalid
   - **Solution**: Validate all device IDs before bulk operations

4. **Hierarchy Path Issues**
   - **Cause**: Circular references or invalid parent areas
   - **Solution**: Verify parent-child relationships before creating areas

### Debugging

- Use the health check endpoints: `/devices/encoding-devices/test/health`
- Check connection status with test endpoints
- Review sync status for device areas
- Use relationship APIs to verify device assignments

---

## Future Enhancements

### Planned Features
- **Device Groups**: Additional grouping beyond areas
- **Automated Discovery**: Network scanning for devices
- **Health Monitoring**: Real-time device status monitoring
- **Streaming Analytics**: Performance metrics for cameras
- **Bulk Configuration**: Mass device configuration updates

### API Evolution
- **GraphQL Support**: For complex relationship queries
- **WebSocket Updates**: Real-time device status updates
- **Batch Operations**: More efficient bulk operations
- **Advanced Filtering**: Enhanced query capabilities

This documentation provides a comprehensive guide to the device relationship system and APIs. For specific implementation details, refer to the OpenAPI/Swagger documentation available at `/api` when the service is running.