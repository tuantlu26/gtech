# Devices Module

This module implements a generic device area management system with support for multiple surveillance device brands through an adapter pattern.

## Architecture

```
src/devices/
├── devices.module.ts                 # Main module coordinator
├── device-area/                      # Generic area management
│   ├── device-area.module.ts
│   ├── device-area.controller.ts
│   ├── entities/
│   │   ├── device-area.entity.ts     # Generic area storage
│   │   └── device-area-sync.entity.ts # Brand-specific sync tracking
│   ├── dto/
│   │   └── create-device-area.dto.ts
│   └── services/
│       ├── device-area.service.ts    # CRUD operations
│       └── area-sync.service.ts      # Sync coordination
├── connectors/                       # Brand-specific adapters
│   ├── base/
│   │   └── device-connector.interface.ts # Common interface
│   └── hikvision/
│       ├── hikvision.connector.ts    # HIKVision implementation
│       └── interfaces/
│           └── hikvision-area.interface.ts
└── shared/                          # Common utilities
    ├── enums/
    │   └── device-brand.enum.ts
    └── interfaces/
        └── sync-result.interface.ts
```

## Key Features

- **Multi-brand Support**: Generic system supporting HIKVision, Dahua, Axis, etc.
- **Adapter Pattern**: Clean separation between generic logic and brand-specific implementations
- **Hierarchical Areas**: Full support for parent-child area relationships
- **Sync Tracking**: Bidirectional sync with conflict resolution
- **Microservice Ready**: Designed for easy extraction to separate services

## API Endpoints

### Device Areas
- `GET /devices/areas` - List all areas (with filters)
- `POST /devices/areas` - Create area
- `GET /devices/areas/:id` - Get area details
- `GET /devices/areas/:id/hierarchy` - Get area hierarchy
- `GET /devices/areas/:id/children` - Get child areas
- `DELETE /devices/areas/:id` - Delete area

### Device-specific
- `GET /devices/areas/device/:deviceId` - Get areas for device
- `GET /devices/areas/device/:deviceId/sync-status` - Get sync status
- `POST /devices/areas/device/:deviceId/retry-sync` - Retry failed syncs

## Device Connectors

Each device brand implements the `DeviceConnector` interface:

```typescript
interface DeviceConnector {
  readonly brand: DeviceBrand;
  testConnection(config: DeviceConnectionConfig): Promise<boolean>;
  syncAreas(config: DeviceConnectionConfig): Promise<SyncResult>;
  getDeviceInfo(config: DeviceConnectionConfig): Promise<DeviceInfo>;
}
```

### Currently Implemented
- **HIKVision**: Basic connector with ISAPI integration (mock implementation)

### Planned
- **Dahua**: Similar to HIKVision
- **Axis**: VAPIX API integration
- **Uniview**: Custom API integration

## Database Schema

### device_areas
Generic area storage with fleet integration:
- Hierarchical structure with `hierarchy_path` array
- Brand-agnostic area information
- Fleet permissions through existing system

### device_area_syncs
Brand-specific sync tracking:
- External IDs and GUIDs from devices
- Sync status and error tracking
- Full external data storage for debugging

## Next Steps

1. Implement actual HTTP clients for device APIs
2. Add device connection management
3. Create scheduled sync jobs
4. Add conflict resolution strategies
5. Implement other device brand connectors