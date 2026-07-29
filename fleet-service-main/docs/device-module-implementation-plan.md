# Device Module Implementation Plan

## Overview
This plan outlines the implementation of a generic device management system with device-specific adapters, starting with HIKVision areas, designed for future microservice extraction and multi-brand support.

## Module Architecture

```
src/devices/
├── devices.module.ts                    # Parent module
├── device-area/                         # Phase 1: Generic area management
│   ├── entities/
│   │   ├── device-area.entity.ts        # Generic area entity
│   │   └── device-area-sync.entity.ts   # Sync tracking
│   ├── dto/
│   │   ├── create-device-area.dto.ts
│   │   ├── update-device-area.dto.ts
│   │   ├── device-area-query.dto.ts
│   │   └── device-area-response.dto.ts
│   ├── services/
│   │   ├── device-area.service.ts       # Generic area operations
│   │   └── area-sync.service.ts         # Coordinates with adapters
│   ├── device-area.controller.ts
│   └── device-area.module.ts
├── connectors/                          # Device-specific adapters
│   ├── hikvision/
│   │   ├── hikvision-connector.service.ts
│   │   ├── hikvision-api.service.ts
│   │   ├── dto/
│   │   │   └── hikvision-area-api.dto.ts
│   │   └── interfaces/
│   │       └── hikvision-area-response.interface.ts
│   ├── dahua/                           # Future connector
│   ├── axis/                            # Future connector
│   └── base/
│       ├── device-connector.interface.ts
│       └── area-adapter.interface.ts
├── encoding-device/                     # Phase 2: Future
├── device-camera/                       # Phase 3: Future
├── device-streaming-server/             # Phase 4: Future
└── shared/                              # Device-wide shared utilities
    ├── interfaces/
    │   ├── device-response.interface.ts
    │   └── sync-result.interface.ts
    ├── guards/
    │   └── device-permission.guard.ts
    ├── enums/
    │   └── device-brand.enum.ts
    └── utils/
        └── area-hierarchy.util.ts
```

## Phase 1: Generic Device Area Implementation with HIKVision Adapter

### 1.1 Core Entities
- **DeviceArea Entity**: Generic area entity with common fields
- **DeviceAreaSync Entity**: Tracks sync status with external devices
- **Database Migration**: Create `device_areas` and `device_area_syncs` tables
- **TypeORM Integration**: Entity registration and relationships

### 1.2 Data Transfer Objects
- **CreateDeviceAreaDto**: Form validation for adding areas
- **UpdateDeviceAreaDto**: Partial updates
- **DeviceAreaQueryDto**: Search and filtering
- **DeviceAreaResponseDto**: API response formatting

### 1.3 Generic Services Layer
- **DeviceAreaService**: CRUD operations and business logic
- **AreaSyncService**: Coordinates synchronization with device connectors
- **Area hierarchy management**: Parent-child relationships
- **Validation logic**: Name constraints, hierarchy validation

### 1.4 HIKVision Connector (Adapter Pattern)
- **HikvisionConnectorService**: Implements device connector interface
- **HikvisionApiService**: External API communication with HIKVision devices
- **Data mapping**: HIKVision API response → Generic area format
- **Sync coordination**: Two-way synchronization logic

### 1.5 Controller Layer
- **DeviceAreaController**: REST API endpoints for generic area operations
- **API Documentation**: Swagger/OpenAPI integration
- **Permission Integration**: Fleet-based access control
- **Error Handling**: Standardized error responses

### 1.6 API Endpoints Design

```typescript
// Core area management (brand-agnostic)
GET    /devices/areas                     # List areas with filtering
GET    /devices/areas/:id                 # Get specific area
POST   /devices/areas                     # Create new area
PUT    /devices/areas/:id                 # Update area
DELETE /devices/areas/:id                 # Delete area

// Hierarchy operations
GET    /devices/areas/:id/children        # Get child areas
GET    /devices/areas/:id/hierarchy       # Get full hierarchy path
POST   /devices/areas/:id/move            # Move area to new parent

// Device integration (multi-brand)
GET    /devices/areas/device/:deviceId               # Areas for specific device
POST   /devices/areas/sync/:deviceId                 # Sync areas from device
GET    /devices/areas/sync-status/:deviceId          # Get sync status
POST   /devices/areas/sync/:deviceId/force           # Force full resync

// Brand-specific endpoints (if needed)
GET    /devices/areas/hikvision/:deviceId/raw        # Get raw HIKVision data
POST   /devices/areas/hikvision/:deviceId/test       # Test HIKVision connection
```

## Database Design (Phase 1 Only)

### Generic Device Areas Table
```sql
CREATE TABLE device_areas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_name VARCHAR(64) NOT NULL CHECK (area_name !~ '[/\\."?*<>|]'),
    description TEXT,
    parent_area_id UUID REFERENCES device_areas(id),
    hierarchy_path VARCHAR[], -- Array for efficient hierarchy queries
    sequence_index INTEGER DEFAULT 0,
    device_id VARCHAR NOT NULL, -- Temporary string until encoding_device table exists
    device_brand VARCHAR NOT NULL, -- 'hikvision', 'dahua', 'axis', etc.
    streaming_server_id UUID, -- Future reference
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(area_name, device_id, parent_area_id)
);

-- Device-specific sync tracking
CREATE TABLE device_area_syncs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_area_id UUID NOT NULL REFERENCES device_areas(id) ON DELETE CASCADE,
    external_id VARCHAR NOT NULL, -- Device-specific ID (e.g., HIKVision ID)
    external_guid VARCHAR, -- Device-specific GUID (e.g., HIKVision GUID)
    external_data JSONB, -- Store full external response for debugging
    sync_status VARCHAR DEFAULT 'pending', -- 'pending', 'synced', 'error', 'conflict'
    last_sync_at TIMESTAMP DEFAULT NOW(),
    sync_error TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(external_id, device_id) -- Ensure external ID is unique per device
);

-- Indexes for performance
CREATE INDEX idx_device_areas_device ON device_areas(device_id);
CREATE INDEX idx_device_areas_brand ON device_areas(device_brand);
CREATE INDEX idx_device_areas_parent ON device_areas(parent_area_id);
CREATE INDEX idx_device_areas_hierarchy ON device_areas USING GIN(hierarchy_path);
CREATE INDEX idx_device_area_syncs_area ON device_area_syncs(device_area_id);
CREATE INDEX idx_device_area_syncs_external ON device_area_syncs(external_id);
CREATE INDEX idx_device_area_syncs_status ON device_area_syncs(sync_status);
```

## Implementation Steps

### Step 1: Setup Module Structure
1. Create `src/devices/` directory structure
2. Create `devices.module.ts` parent module
3. Create `hikvision-area.module.ts` sub-module
4. Update `app.module.ts` to import devices module

### Step 2: Generic Entity Implementation
1. Create `DeviceArea` and `DeviceAreaSync` entities
2. Create database migrations
3. Register entities in TypeORM

### Step 3: Base Interfaces & DTOs
1. Create device connector interfaces
2. Create validation DTOs for generic operations
3. Add Swagger documentation
4. Implement proper validation rules

### Step 4: Generic Services Implementation
1. Create `DeviceAreaService` with CRUD operations
2. Create `AreaSyncService` for coordinating with connectors
3. Implement hierarchy management logic
4. Add business validation

### Step 5: HIKVision Connector Implementation
1. Create `HikvisionConnectorService` implementing connector interface
2. Create `HikvisionApiService` for external API calls
3. Implement data mapping logic (HIKVision → Generic)
4. Add sync coordination and error handling

### Step 6: Controller Implementation
1. Create REST endpoints for generic area operations
2. Add permission guards
3. Implement error handling
4. Add API documentation

### Step 7: Integration & Testing
1. Write unit tests for generic services and HIKVision connector
2. Write integration tests for controllers
3. Test with actual HIKVision device API
4. Performance testing with large area hierarchies

## Future Phases (Post-Area Implementation)

### Phase 2: Encoding Device Module
- Device management and connection
- ISAPI integration
- Device status monitoring

### Phase 3: Camera Module
- Camera discovery and management
- Stream configuration
- Camera-area assignment

### Phase 4: Streaming Server Module
- Streaming server management
- Server-area relationships
- Stream routing

### Phase 5: Microservice Extraction
- Extract entire `devices` module
- API Gateway integration
- Inter-service communication
- Database separation

## Microservice Preparation Considerations

### 1. Database Independence
- All device-related tables in separate schema
- No foreign keys to main application tables (use IDs as strings initially)
- Separate migration path

### 2. API Design
- RESTful endpoints with consistent patterns
- Standardized error responses
- Versioned APIs for compatibility

### 3. Authentication/Authorization
- JWT token validation
- Role-based access control
- Fleet permission context passing

### 4. Configuration
- Environment-based configuration
- External service discovery
- Health checks and monitoring

## Adapter Pattern Benefits

### 1. Multi-Brand Support
```typescript
// Generic interface that all device brands implement
interface DeviceConnector {
  syncAreas(deviceId: string): Promise<SyncResult>;
  createArea(deviceId: string, areaData: GenericAreaData): Promise<Area>;
  updateArea(deviceId: string, areaId: string, areaData: GenericAreaData): Promise<Area>;
  deleteArea(deviceId: string, areaId: string): Promise<void>;
}

// HIKVision implementation
class HikvisionConnector implements DeviceConnector {
  // Maps HIKVision API to generic format
}

// Future Dahua implementation
class DahuaConnector implements DeviceConnector {
  // Maps Dahua API to generic format
}
```

### 2. Data Mapping Strategy
- **Generic Storage**: Common area fields stored in `device_areas`
- **Brand-Specific Storage**: External IDs and raw data in `device_area_syncs`
- **Bidirectional Sync**: Changes flow both ways (UI → Device, Device → UI)
- **Conflict Resolution**: Track sync status and handle conflicts gracefully

### 3. Future Extensibility
- **Easy Brand Addition**: Just implement the connector interface
- **Protocol Flexibility**: Support different communication protocols per brand
- **Feature Isolation**: Brand-specific features don't affect core logic
- **Testing**: Mock connectors for testing without real devices

## Benefits of This Approach

1. **Multi-Brand Ready**: Support any surveillance device brand
2. **Modular Design**: Clear separation between generic logic and brand adapters
3. **Microservice Ready**: Easy extraction when needed
4. **Incremental Development**: Focus on areas first, add features later
5. **Maintainable**: Consistent patterns across all device modules
6. **Testable**: Isolated modules with clear interfaces
7. **Scalable**: Each module can be scaled independently
8. **Extensible**: Add new device brands without changing core logic

## Next Steps

1. ✅ Create the directory structure
2. ✅ Implement HIKVision area entity
3. ✅ Create database migration
4. ✅ Build area service and controller
5. ✅ Add API documentation and testing
6. 🔄 Future: Add other device modules

This plan ensures we build a solid foundation for the area management system while keeping the architecture flexible for future microservice extraction.