# HIKVision Encoding Device Database Design Plan

## Overview
This document outlines the database design for managing HIKVision encoding devices (cameras) in the fleet service system. The design integrates with the existing fleet management structure and supports ISAPI protocol connectivity.

## Database Schema Design

### 1. Core Entity: Encoding Device (`encoding_devices`)

```sql
CREATE TABLE encoding_devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_name VARCHAR NOT NULL,
    device_address VARCHAR NOT NULL,
    device_port INTEGER DEFAULT 8000,
    encrypted_add BOOLEAN DEFAULT false,
    mapped_port BOOLEAN DEFAULT false,
    mapped_port_number INTEGER,
    verify_stream_encryption_key BOOLEAN DEFAULT false,
    access_protocol VARCHAR DEFAULT 'Hikvision Private Protocol',
    adding_mode VARCHAR DEFAULT 'IP Address/Domain',
    username VARCHAR DEFAULT 'admin',
    password_hash VARCHAR NOT NULL,
    device_timezone VARCHAR,
    get_device_timezone BOOLEAN DEFAULT true,
    manual_timezone VARCHAR,
    status VARCHAR DEFAULT 'offline',
    last_error TEXT,
    last_connected_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    fleet_id UUID NOT NULL REFERENCES fleets(id) ON DELETE CASCADE,
    created_by_employee_id UUID NOT NULL REFERENCES bus_station_employees(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(device_address, device_port)
);
```

### 2. HIKVision Areas (`hikvision_areas`)

```sql
CREATE TABLE hikvision_areas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hikvision_id INTEGER NOT NULL,
    hikvision_guid VARCHAR NOT NULL,
    area_name VARCHAR(64) NOT NULL CHECK (area_name !~ '[/\\."?*<>|]'),
    site_id INTEGER DEFAULT 0,
    sms_id INTEGER DEFAULT -1,
    sms_by_tv_wall INTEGER DEFAULT 0,
    parent_area_id INTEGER,
    parent_area_guid VARCHAR,
    sequence_index INTEGER DEFAULT 0,
    area_type INTEGER DEFAULT 0,
    is_top INTEGER DEFAULT 0,
    sub_area_available INTEGER DEFAULT 0,
    is_link_emap INTEGER DEFAULT 0,
    hierarchy_path JSONB,
    custom_fields JSONB,
    method_type INTEGER DEFAULT 0,
    streaming_server_id UUID REFERENCES device_streaming_servers(id),
    is_active BOOLEAN DEFAULT true,
    encoding_device_id UUID NOT NULL REFERENCES encoding_devices(id) ON DELETE CASCADE,
    synced_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(hikvision_id, encoding_device_id),
    UNIQUE(hikvision_guid, encoding_device_id)
);
```

### 3. Device Areas (Internal Areas) (`device_areas`)

```sql
CREATE TABLE device_areas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_name VARCHAR NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    fleet_id UUID NOT NULL REFERENCES fleets(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### 4. Device Cameras (`device_cameras`)

```sql
CREATE TABLE device_cameras (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    camera_name VARCHAR NOT NULL,
    camera_type VARCHAR DEFAULT 'fixed',
    channel_number INTEGER NOT NULL,
    is_enabled BOOLEAN DEFAULT true,
    stream_config JSONB,
    encoding_device_id UUID NOT NULL REFERENCES encoding_devices(id) ON DELETE CASCADE,
    device_area_id UUID REFERENCES device_areas(id),
    hikvision_area_id UUID REFERENCES hikvision_areas(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### 5. Device Recording Settings (`device_recording_settings`)

```sql
CREATE TABLE device_recording_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recording_enabled BOOLEAN DEFAULT true,
    schedule_type VARCHAR DEFAULT 'continuous',
    recording_schedule JSONB,
    retention_days INTEGER DEFAULT 30,
    storage_location VARCHAR DEFAULT 'Encoding Device',
    motion_detection BOOLEAN DEFAULT false,
    motion_detection_config JSONB,
    video_storage BOOLEAN DEFAULT true,
    encoding_device_id UUID NOT NULL REFERENCES encoding_devices(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### 6. Device Streaming Servers (`device_streaming_servers`)

```sql
CREATE TABLE device_streaming_servers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    server_name VARCHAR NOT NULL,
    server_address VARCHAR NOT NULL,
    server_port INTEGER NOT NULL,
    protocol VARCHAR DEFAULT 'rtsp',
    is_active BOOLEAN DEFAULT true,
    fleet_id UUID NOT NULL REFERENCES fleets(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

## HIKVision Area Structure Analysis

Based on the actual HIKVision API response, areas have a hierarchical structure with the following characteristics:

### HIKVision Area Fields:
- **ID**: Numeric identifier (e.g., 48, 10311, 36)
- **GUID**: String GUID for unique identification
- **Name**: Display name (e.g., "Branch 3", "Pure Impact", "111")
- **ParentAreaID**: ID of parent area (-1 for root level)
- **ParentAreaGuid**: GUID of parent area
- **SequenceIndex**: Display order within parent
- **SubAreaAvailable**: Whether area has sub-areas (0/1)
- **Area**: Hierarchy path array showing parent-child relationships
- **CustomField**: Additional metadata fields

### Hierarchical Examples:
```json
// Root level area
{
  "ID": 36,
  "Name": "Branch 3",
  "ParentAreaID": -1,
  "SubAreaAvailable": 0
}

// Child area with parent
{
  "ID": 48,
  "Name": "111",
  "ParentAreaID": 40,
  "ParentAreaGuid": "AD11D5B55C3147979BBC9B966B16BF15",
  "Area": [
    {"ID": 40, "Name": "Pure Impact"},
    {"ID": 48, "Name": "111"}
  ]
}
```

### Area Management Strategy:
1. **Device-Centric**: Areas belong to specific encoding devices, not fleets
2. **Hierarchy Preservation**: Maintain parent-child relationships in database
3. **Fleet Derivation**: Fleet relationship derived through encoding device
4. **Camera Assignment**: Assign cameras to both HIKVision areas and internal areas
5. **Streaming Server Integration**: Areas can be linked to specific streaming servers

## Field Mapping from Form

Based on the HIKVision form interface, here's how form fields map to database fields:

### Basic Information Section
- **Device Name** → `device_name`
- **Device Address** → `device_address`
- **Device Port** → `device_port` (default: 8000)
- **Encrypted Add** (checkbox) → `encrypted_add`
- **Mapped Port** (toggle) → `mapped_port`
- **Device Port** (when mapped) → `mapped_port_number`
- **Verify Stream Encryption Key** → `verify_stream_encryption_key`
- **Access Protocol** dropdown → `access_protocol`
- **Adding Mode** radio buttons → `adding_mode`
- **User Name** → `username`
- **Password** → `password_hash` (encrypted)

### Time Zone Section
- **Device Time Zone** radio → `get_device_timezone` (true)
- **Get Device's Time Zone** radio → `get_device_timezone` (true)
- **Manually Set Time Zone** radio → `get_device_timezone` (false)
- **Time zone setting** → `manual_timezone`

### Resource Information Section
- **Add Resource to Area** toggle → determines if camera gets assigned to area
- **Resource**: All Resources vs Specified Camera → affects camera discovery
- **Area**: Create Area by Device Name vs Existing Area → `device_areas` table
- **Streaming Server** dropdown → references `device_streaming_servers`
- **Video Storage** toggle → `video_storage` in recording settings
- **Storage Location** → `storage_location`

### Add Area Form Fields
- **Parent Area** selection → `parent_area_id` and `parent_area_guid`
- **Area Name** (1-64 chars, no special chars /\."?*<>|) → `area_name`
- **Streaming Server** dropdown → `streaming_server_id`

### Device Recording Settings
- **Get Device's Recording Settings** → triggers automatic sync of `device_recording_settings`

## TypeScript Entity Definition

```typescript
// src/encoding-device/entities/encoding-device.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Fleet } from '../../fleet/entities/fleet.entity';
import { BusStationEmployee } from '../../employees/entities/bus-station-employee.entity';

export enum AccessProtocol {
  HIKVISION_PRIVATE = 'Hikvision Private Protocol',
  ONVIF = 'ONVIF Protocol',
  RTSP = 'RTSP Protocol',
}

export enum AddingMode {
  IP_ADDRESS_DOMAIN = 'IP Address/Domain',
  IP_SEGMENT = 'IP Segment',
  PORT_SEGMENT = 'Port Segment',
  BATCH_IMPORT = 'Batch Import',
}

export enum DeviceStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  ERROR = 'error',
  CONNECTING = 'connecting',
}

@Entity('encoding_devices')
@Index(['device_address', 'device_port'], { unique: true })
@Index(['fleet_id'])
export class EncodingDevice {
  @ApiProperty({ description: 'Unique identifier of the encoding device' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Name of the device' })
  @Column({ name: 'device_name' })
  device_name: string;

  @ApiProperty({ description: 'IP address or domain of the device' })
  @Column({ name: 'device_address' })
  device_address: string;

  @ApiProperty({ description: 'Port number for device connection' })
  @Column({ name: 'device_port', default: 8000 })
  device_port: number;

  @ApiProperty({ description: 'Whether encryption is enabled' })
  @Column({ name: 'encrypted_add', default: false })
  encrypted_add: boolean;

  @ApiProperty({ description: 'Whether port mapping is enabled' })
  @Column({ name: 'mapped_port', default: false })
  mapped_port: boolean;

  @ApiPropertyOptional({ description: 'Mapped port number' })
  @Column({ name: 'mapped_port_number', nullable: true })
  mapped_port_number?: number;

  @ApiProperty({ description: 'Whether to verify stream encryption key' })
  @Column({ name: 'verify_stream_encryption_key', default: false })
  verify_stream_encryption_key: boolean;

  @ApiProperty({ description: 'Access protocol', enum: AccessProtocol })
  @Column({
    name: 'access_protocol',
    type: 'enum',
    enum: AccessProtocol,
    default: AccessProtocol.HIKVISION_PRIVATE,
  })
  access_protocol: AccessProtocol;

  @ApiProperty({ description: 'Adding mode', enum: AddingMode })
  @Column({
    name: 'adding_mode',
    type: 'enum',
    enum: AddingMode,
    default: AddingMode.IP_ADDRESS_DOMAIN,
  })
  adding_mode: AddingMode;

  @ApiProperty({ description: 'Username for device authentication' })
  @Column({ default: 'admin' })
  username: string;

  @ApiProperty({ description: 'Encrypted password' })
  @Column({ name: 'password_hash' })
  password_hash: string;

  @ApiPropertyOptional({ description: 'Device timezone' })
  @Column({ name: 'device_timezone', nullable: true })
  device_timezone?: string;

  @ApiProperty({ description: 'Get timezone from device automatically' })
  @Column({ name: 'get_device_timezone', default: true })
  get_device_timezone: boolean;

  @ApiPropertyOptional({ description: 'Manual timezone setting' })
  @Column({ name: 'manual_timezone', nullable: true })
  manual_timezone?: string;

  @ApiProperty({ description: 'Device connection status', enum: DeviceStatus })
  @Column({
    type: 'enum',
    enum: DeviceStatus,
    default: DeviceStatus.OFFLINE,
  })
  status: DeviceStatus;

  @ApiPropertyOptional({ description: 'Last error message' })
  @Column({ name: 'last_error', nullable: true, type: 'text' })
  last_error?: string;

  @ApiPropertyOptional({ description: 'Last successful connection' })
  @Column({ name: 'last_connected_at', nullable: true })
  last_connected_at?: Date;

  @ApiProperty({ description: 'Whether device is active' })
  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @Column({ name: 'fleet_id' })
  fleet_id: string;

  @Column({ name: 'created_by_employee_id' })
  created_by_employee_id: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  // Relationships
  @ManyToOne(() => Fleet, (fleet) => fleet.encoding_devices)
  @JoinColumn({ name: 'fleet_id' })
  fleet: Fleet;

  @ManyToOne(() => BusStationEmployee)
  @JoinColumn({ name: 'created_by_employee_id' })
  created_by: BusStationEmployee;
}
```

### HIKVision Area Entity

```typescript
// src/encoding-device/entities/hikvision-area.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EncodingDevice } from './encoding-device.entity';
import { Fleet } from '../../fleet/entities/fleet.entity';
import { DeviceCamera } from './device-camera.entity';

export interface HierarchyPathItem {
  ID: number;
  Name: string;
}

export interface CustomField {
  ID: number;
  Type: number;
  Name: string;
  Value: string;
}

@Entity('hikvision_areas')
@Index(['hikvision_id', 'encoding_device_id'], { unique: true })
@Index(['hikvision_guid', 'encoding_device_id'], { unique: true })
@Index(['encoding_device_id'])
@Index(['streaming_server_id'])
export class HikvisionArea {
  @ApiProperty({ description: 'Unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'HIKVision numeric ID' })
  @Column({ name: 'hikvision_id' })
  hikvision_id: number;

  @ApiProperty({ description: 'HIKVision GUID' })
  @Column({ name: 'hikvision_guid' })
  hikvision_guid: string;

  @ApiProperty({ description: 'Area name from HIKVision' })
  @Column({ name: 'area_name' })
  area_name: string;

  @ApiProperty({ description: 'Site ID' })
  @Column({ name: 'site_id', default: 0 })
  site_id: number;

  @ApiProperty({ description: 'SMS ID' })
  @Column({ name: 'sms_id', default: -1 })
  sms_id: number;

  @ApiProperty({ description: 'SMS by TV Wall setting' })
  @Column({ name: 'sms_by_tv_wall', default: 0 })
  sms_by_tv_wall: number;

  @ApiPropertyOptional({ description: 'Parent area HIKVision ID' })
  @Column({ name: 'parent_area_id', nullable: true })
  parent_area_id?: number;

  @ApiPropertyOptional({ description: 'Parent area GUID' })
  @Column({ name: 'parent_area_guid', nullable: true })
  parent_area_guid?: string;

  @ApiProperty({ description: 'Sequence index for ordering' })
  @Column({ name: 'sequence_index', default: 0 })
  sequence_index: number;

  @ApiProperty({ description: 'Area type' })
  @Column({ name: 'area_type', default: 0 })
  area_type: number;

  @ApiProperty({ description: 'Is top level area' })
  @Column({ name: 'is_top', default: 0 })
  is_top: number;

  @ApiProperty({ description: 'Has sub-areas available' })
  @Column({ name: 'sub_area_available', default: 0 })
  sub_area_available: number;

  @ApiProperty({ description: 'Is linked to e-map' })
  @Column({ name: 'is_link_emap', default: 0 })
  is_link_emap: number;

  @ApiPropertyOptional({ description: 'Hierarchy path from HIKVision' })
  @Column({ name: 'hierarchy_path', type: 'jsonb', nullable: true })
  hierarchy_path?: HierarchyPathItem[];

  @ApiPropertyOptional({ description: 'Custom fields from HIKVision' })
  @Column({ name: 'custom_fields', type: 'jsonb', nullable: true })
  custom_fields?: CustomField[];

  @ApiProperty({ description: 'Method type' })
  @Column({ name: 'method_type', default: 0 })
  method_type: number;

  @ApiProperty({ description: 'Whether area is active in our system' })
  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @Column({ name: 'encoding_device_id' })
  encoding_device_id: string;

  @ApiPropertyOptional({ description: 'Streaming server for this area' })
  @Column({ name: 'streaming_server_id', nullable: true })
  streaming_server_id?: string;

  @ApiProperty({ description: 'Last sync timestamp from HIKVision' })
  @Column({ name: 'synced_at', default: () => 'NOW()' })
  synced_at: Date;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  // Relationships
  @ManyToOne(() => EncodingDevice, (device) => device.hikvision_areas)
  @JoinColumn({ name: 'encoding_device_id' })
  encoding_device: EncodingDevice;

  @ManyToOne(() => DeviceStreamingServer, (server) => server.hikvision_areas)
  @JoinColumn({ name: 'streaming_server_id' })
  streaming_server?: DeviceStreamingServer;

  @OneToMany(() => DeviceCamera, (camera) => camera.hikvision_area)
  cameras: DeviceCamera[];
}
```

## Data Transfer Objects

### Create Encoding Device DTO

```typescript
// src/encoding-device/dto/create-encoding-device.dto.ts
import { IsString, IsNumber, IsBoolean, IsEnum, IsOptional, IsUUID, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AccessProtocol, AddingMode } from '../entities/encoding-device.entity';

export class CreateEncodingDeviceDto {
  @ApiProperty({ description: 'Name of the device', example: 'Bus Camera 01' })
  @IsString()
  device_name: string;

  @ApiProperty({ description: 'IP address or domain', example: '192.168.1.100' })
  @IsString()
  device_address: string;

  @ApiProperty({ description: 'Port number', default: 8000 })
  @IsNumber()
  @Min(1)
  @Max(65535)
  device_port: number;

  @ApiPropertyOptional({ description: 'Enable encryption' })
  @IsBoolean()
  @IsOptional()
  encrypted_add?: boolean;

  @ApiPropertyOptional({ description: 'Enable port mapping' })
  @IsBoolean()
  @IsOptional()
  mapped_port?: boolean;

  @ApiPropertyOptional({ description: 'Mapped port number' })
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(65535)
  mapped_port_number?: number;

  @ApiPropertyOptional({ description: 'Verify stream encryption key' })
  @IsBoolean()
  @IsOptional()
  verify_stream_encryption_key?: boolean;

  @ApiProperty({ description: 'Access protocol', enum: AccessProtocol })
  @IsEnum(AccessProtocol)
  access_protocol: AccessProtocol;

  @ApiProperty({ description: 'Adding mode', enum: AddingMode })
  @IsEnum(AddingMode)
  adding_mode: AddingMode;

  @ApiProperty({ description: 'Username for authentication', example: 'admin' })
  @IsString()
  username: string;

  @ApiProperty({ description: 'Password for authentication' })
  @IsString()
  password: string;

  @ApiPropertyOptional({ description: 'Device timezone' })
  @IsString()
  @IsOptional()
  device_timezone?: string;

  @ApiPropertyOptional({ description: 'Get timezone from device' })
  @IsBoolean()
  @IsOptional()
  get_device_timezone?: boolean;

  @ApiPropertyOptional({ description: 'Manual timezone setting' })
  @IsString()
  @IsOptional()
  manual_timezone?: string;

  @ApiProperty({ description: 'Fleet ID' })
  @IsUUID()
  fleet_id: string;
}
```

### Add HIKVision Area DTO

```typescript
// src/encoding-device/dto/create-hikvision-area.dto.ts
import { IsString, IsNumber, IsOptional, IsUUID, Length, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateHikvisionAreaDto {
  @ApiProperty({
    description: 'Area name (1-64 characters, no special chars /\\."?*<>|)',
    example: 'Driver Section'
  })
  @IsString()
  @Length(1, 64)
  @Matches(/^[^/\\."?*<>|]*$/, {
    message: 'Area name cannot contain special characters: /\\."?*<>|'
  })
  area_name: string;

  @ApiPropertyOptional({ description: 'Parent area HIKVision ID (-1 for root level)' })
  @IsNumber()
  @IsOptional()
  parent_area_id?: number;

  @ApiPropertyOptional({ description: 'Parent area GUID' })
  @IsString()
  @IsOptional()
  parent_area_guid?: string;

  @ApiPropertyOptional({ description: 'Streaming server ID' })
  @IsUUID()
  @IsOptional()
  streaming_server_id?: string;

  @ApiProperty({ description: 'Encoding device this area belongs to' })
  @IsUUID()
  encoding_device_id: string;
}
```

## Database Indexes

```sql
-- Performance indexes
CREATE INDEX idx_encoding_devices_fleet_id ON encoding_devices(fleet_id);
CREATE INDEX idx_encoding_devices_status ON encoding_devices(status);
CREATE INDEX idx_encoding_devices_active ON encoding_devices(is_active);
CREATE INDEX idx_device_cameras_encoding_device ON device_cameras(encoding_device_id);
CREATE INDEX idx_device_cameras_hikvision_area ON device_cameras(hikvision_area_id);
CREATE INDEX idx_device_areas_fleet_id ON device_areas(fleet_id);
CREATE INDEX idx_device_streaming_servers_fleet_id ON device_streaming_servers(fleet_id);

-- HIKVision areas indexes
CREATE INDEX idx_hikvision_areas_encoding_device ON hikvision_areas(encoding_device_id);
CREATE INDEX idx_hikvision_areas_streaming_server ON hikvision_areas(streaming_server_id);
CREATE INDEX idx_hikvision_areas_parent ON hikvision_areas(parent_area_id);
CREATE INDEX idx_hikvision_areas_sequence ON hikvision_areas(sequence_index);
CREATE INDEX idx_hikvision_areas_synced ON hikvision_areas(synced_at);
```

## Integration with Existing System

### 1. Fleet Entity Update

```typescript
// Add to src/fleet/entities/fleet.entity.ts
import { EncodingDevice } from '../../encoding-device/entities/encoding-device.entity';

@OneToMany(() => EncodingDevice, (device) => device.fleet)
encoding_devices: EncodingDevice[];
```

### 2. Device Streaming Server Entity Update

```typescript
// Add to src/encoding-device/entities/device-streaming-server.entity.ts
import { HikvisionArea } from './hikvision-area.entity';

@OneToMany(() => HikvisionArea, (area) => area.streaming_server)
hikvision_areas: HikvisionArea[];
```

### 3. Permission Integration

The system will reuse existing fleet-based permissions:
- `FleetPermissionGuard` for access control (via encoding device → fleet relationship)
- Role-based access (ADMIN/MANAGER/OPERATOR vs RETAILER)
- Service-layer filtering based on encoding device's fleet assignments
- Areas inherit fleet permissions from their parent encoding device

### 4. Module Structure

```
src/encoding-device/
├── dto/
│   ├── create-encoding-device.dto.ts
│   ├── update-encoding-device.dto.ts
│   ├── encoding-device-query.dto.ts
│   ├── sync-areas.dto.ts
│   └── hikvision-area-response.dto.ts
├── entities/
│   ├── encoding-device.entity.ts
│   ├── hikvision-area.entity.ts
│   ├── device-camera.entity.ts
│   ├── device-area.entity.ts
│   ├── device-recording-setting.entity.ts
│   └── device-streaming-server.entity.ts
├── services/
│   ├── encoding-device.service.ts
│   ├── hikvision-api.service.ts
│   └── area-sync.service.ts
├── controllers/
│   ├── encoding-device.controller.ts
│   └── hikvision-area.controller.ts
└── encoding-device.module.ts
```

## Implementation Phases

1. **Phase 1**: Core encoding device entity and basic CRUD operations
2. **Phase 2**: Camera management and area organization
3. **Phase 3**: Recording settings and streaming servers
4. **Phase 4**: ISAPI protocol integration
5. **Phase 5**: Real-time monitoring and alerts

## ISAPI Integration Considerations

### Connection Management
- Store connection status and last error in `encoding_devices` table
- Implement device health monitoring service
- Support for device discovery and automatic configuration retrieval

### Area Synchronization
Based on the HIKVision API response structure, implement area sync:

```typescript
// HIKVision API Response Structure
interface HikvisionAreaListResponse {
  ResponseStatus: {
    ErrorModule: number;
    ErrorCode: number;
    Data: {
      AreaList: {
        Area: HikvisionAreaItem[];
        TotalNum: number;
        PageIndex: number;
        PageSize: number;
      };
    };
  };
}

interface HikvisionAreaItem {
  ID: number;
  GUID: string;
  Name: string;
  SiteID: number;
  SMSID: number;
  SMSbyTVWall: number;
  ParentAreaID: number; // -1 for root level
  SequenceIndex: number;
  AreaType: number;
  IsTop: number;
  ParentAreaGuid?: string;
  SubAreaAvailable: number;
  IsLinkEmap: number;
  Area: { ID: number; Name: string }[]; // Hierarchy path
  CustomField: {
    ID: number;
    Type: number;
    Name: string;
    Value: string;
  }[];
  Method: number;
}
```

### Area Sync Strategy:
1. **Periodic Sync**: Sync areas every 30 minutes or on-demand
2. **Incremental Updates**: Compare `synced_at` timestamp to detect changes
3. **Hierarchy Maintenance**: Preserve parent-child relationships using `parent_area_id` and `parent_area_guid`
4. **Conflict Resolution**: HIKVision data takes precedence over local changes
5. **Device Isolation**: Each device's areas are isolated per encoding device
6. **Fleet Derivation**: Fleet access is derived through encoding_device → fleet relationship
7. **Streaming Server Assignment**: Areas can be optionally linked to streaming servers for live viewing

### Camera Configuration Sync
- Automatically discover cameras from HIKVision devices
- Sync camera configurations with `device_cameras` table
- Support for real-time status updates
- Map cameras to appropriate HIKVision areas automatically

This database design provides a comprehensive foundation for managing HIKVision encoding devices while maintaining consistency with your existing fleet management system architecture.