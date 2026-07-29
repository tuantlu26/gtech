# HIKVision Encoding Device Database Design Plan

## Overview
This document outlines the database design for managing HIKVision encoding devices (cameras) in the fleet service system. The design integrates with the existing fleet management structure and supports ISAPI protocol connectivity.

## Entity Relationship Overview

The system will manage encoding devices (cameras) with the following key relationships:
- Each encoding device belongs to a fleet
- Each encoding device can have multiple cameras
- Cameras can be organized into areas
- Each device has recording settings
- Fleet-based access control for device management

## 1. Core Entity: Encoding Device

### Database Fields Analysis (from form):

**Basic Information:**
- `device_name`: Name identifier for the device
- `device_address`: IP address or domain name
- `device_port`: Connection port (default 8000)
- `encrypted_add`: Boolean for encrypted communication
- `mapped_port`: Boolean for port mapping
- `mapped_port_number`: Actual mapped port if enabled
- `verify_stream_encryption_key`: Boolean for stream encryption verification
- `access_protocol`: HIKVision Private Protocol, ONVIF, etc.
- `adding_mode`: IP Address/Domain, IP Segment, Port Segment, Batch Import
- `username`: Device login username (default: admin)
- `password_hash`: Encrypted password

**Time Zone Settings:**
- `device_timezone`: Device's timezone setting
- `get_device_timezone`: Boolean to automatically get from device
- `manual_timezone`: Manual timezone override

**Status & Monitoring:**
- `status`: Online/Offline/Error/Connecting
- `last_error`: Last error message
- `last_connected_at`: Last successful connection timestamp
- `is_active`: Whether device should be monitored

**Relationships:**
- `fleet_id`: Belongs to a fleet
- `created_by_employee_id`: Employee who added the device

## 2. Supporting Entities

### Device Camera Entity
- Represents individual cameras on an encoding device
- Includes channel information and stream configuration
- Can be assigned to specific areas

### Device Area Entity
- Logical grouping of cameras (e.g., "Front Section", "Passenger Area")
- Fleet-specific areas for better organization

### Device Recording Setting Entity
- Recording schedules and retention policies
- Motion detection configuration
- Storage location settings

### Device Streaming Server Entity
- Streaming server configuration for live viewing
- Protocol and connection settings

## 3. Integration with Existing System

### Fleet Integration
- Extends existing fleet management with device capabilities
- Uses existing fleet-based permission system
- Maintains consistent entity patterns

### Employee Integration
- Tracks which employee added each device
- Uses existing role-based access control
- Supports fleet assignment restrictions

### Permission System
- Reuses existing `FleetPermissionGuard`
- ADMIN/MANAGER/OPERATOR: Access to all devices
- RETAILER: Access only to assigned fleet devices

## 4. ISAPI Protocol Considerations

The database design supports ISAPI connectivity:
- Connection status tracking
- Device capability storage
- Automatic camera discovery
- Real-time monitoring integration

## 5. Implementation Phases

1. **Phase 1**: Core encoding device entity
2. **Phase 2**: Camera and area management
3. **Phase 3**: Recording settings
4. **Phase 4**: ISAPI integration
5. **Phase 5**: Streaming and monitoring

## 6. Next Steps

1. Create TypeScript entity definitions
2. Generate database migrations
3. Implement service layer
4. Add API endpoints
5. Integrate with existing permission system

This design provides a solid foundation for managing HIKVision devices while maintaining consistency with your existing NestJS architecture patterns.