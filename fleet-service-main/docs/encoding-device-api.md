# HIK Encoding Device CRUD API

## Overview

This module provides a complete CRUD API for managing HIKVision encoding devices with many-to-many relationships to device areas. The implementation follows NestJS best practices and includes proper validation, error handling, and Swagger documentation.

## Features

### Core CRUD Operations
- **Create** encoding devices with device configuration and area assignments
- **Read** encoding devices with filtering, pagination, and search capabilities
- **Update** encoding device configurations and area relationships
- **Delete** encoding devices

### Device Management Features
- **Connection Testing** - Test device connectivity using HIKVision private protocol
- **Area Management** - Assign/remove areas to/from devices with many-to-many relationships
- **Device Information** - Retrieve device details from the actual hardware
- **Filtering & Search** - Filter by brand, protocol, connection status, etc.

## API Endpoints

### Device CRUD
- `POST /encoding-devices` - Create new encoding device
- `GET /encoding-devices` - List devices with filtering
- `GET /encoding-devices/:id` - Get device by ID
- `PATCH /encoding-devices/:id` - Update device
- `DELETE /encoding-devices/:id` - Delete device

### Device Operations
- `POST /encoding-devices/:id/test-connection` - Test device connection
- `POST /encoding-devices/:id/areas/assign` - Assign areas to device
- `POST /encoding-devices/:id/areas/remove` - Remove areas from device
- `GET /encoding-devices/test/health` - Health check endpoint

## Device Configuration Fields

Based on the HIKVision interface, the following fields are supported:

### Basic Information
- `brand` - Device brand (defaults to hikvision)
- `access_protocol` - Access protocol (hikvision_private, onvif, gb28181, rtsp)

- `device_address` - Device IP address or domain name (required)
- `encrypted_add` - Whether encrypted connection is enabled
- `device_port` - Device port (default: 8000)
- `mapped_port` - Whether port mapping is enabled
- `verify_stream_encryption_key` - Whether to verify stream encryption key
- `device_name` - Device name (required)
- `user_name` - Username for authentication (required)
- `password` - Password for authentication (required)



### Area Relationships
- `area_ids` - Array of area UUIDs to associate with the device

## Database Schema

The encoding device entity includes all HIKVision configuration fields with proper indexing:

```typescript
@Entity('encoding_devices')
@Index(['device_address'])
@Index(['device_name'])
@Index(['brand'])
@Index(['is_active'])
export class EncodingDevice {
  // ... all fields with proper TypeORM decorators
}
```

### Many-to-Many Relationship
The device-area relationship is implemented using a join table:

```typescript
@ManyToMany(() => DeviceArea, { cascade: ['insert', 'update'] })
@JoinTable({
  name: 'encoding_device_areas',
  joinColumn: { name: 'encoding_device_id' },
  inverseJoinColumn: { name: 'device_area_id' },
})
areas: DeviceArea[];
```

## Validation

All DTOs include proper validation using class-validator:
- Required fields validation
- String length validation
- Enum validation for predefined values
- Port number range validation (1-65535)
- UUID validation for area IDs

## Error Handling

The API includes comprehensive error handling:
- `ConflictException` - For duplicate device addresses
- `NotFoundException` - For non-existent devices/areas
- `BadRequestException` - For invalid data/parameters

## Integration with HIKVision Connector

The service integrates with the existing HIKVision connector for:
- Testing device connections
- Retrieving device information
- Syncing device areas

## Usage Examples

### Create Device
```bash
POST /encoding-devices
{
  "device_name": "Entrance Camera",
  "device_address": "192.168.1.100",
  "user_name": "admin",
  "password": "password123",
  "area_ids": ["area-uuid-1", "area-uuid-2"]
}
```

### Get Devices with Filtering
```bash
GET /encoding-devices?search=entrance&brand=hikvision&is_connected=true&page=1&limit=10
```

### Test Connection
```bash
POST /encoding-devices/device-uuid/test-connection
```

### Assign Areas
```bash
POST /encoding-devices/device-uuid/areas/assign
{
  "area_ids": ["area-uuid-3", "area-uuid-4"]
}
```

## Module Structure

```
src/devices/encoding-device/
├── dto/
│   ├── create-encoding-device.dto.ts
│   ├── update-encoding-device.dto.ts
│   └── encoding-device-query.dto.ts
├── entities/
│   └── encoding-device.entity.ts
├── encoding-device.controller.ts
├── encoding-device.service.ts
├── encoding-device.service.spec.ts
└── encoding-device.module.ts
```

The module is properly integrated into the main devices module and follows NestJS architectural patterns.