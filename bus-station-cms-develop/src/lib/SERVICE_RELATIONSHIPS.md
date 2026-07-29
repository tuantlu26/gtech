# Mối quan hệ giữa các Service

File này mô tả cách các service trong hệ thống Bus Station CMS liên kết và tương tác với nhau.

## Sơ đồ kiến trúc tổng quan

```
┌─────────────────────────────────────────────────────────────────┐
│                        Presentation Layer                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │   Components    │  │     Hooks       │  │     Pages       │  │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                         Service Layer                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │  Auth Service   │  │  Fleet Service  │  │ Places Service  │  │
│  │                 │  │                 │  │                 │  │
│  │  ┌─────────────┐│  │  ┌─────────────┐│  │  ┌─────────────┐│  │
│  │  │    JWT      ││  │  │   Images    ││  │  │   Search    ││  │
│  │  │    User     ││  │  │   Policy    ││  │  │   Filter    ││  │
│  │  └─────────────┘│  │  └─────────────┘│  │  └─────────────┘│  │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  │
│                                 │                                │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │   Bus Service   │  │ Schedule Service│  │ Dropoff Service │  │
│  │                 │  │                 │  │                 │  │
│  │  ┌─────────────┐│  │  ┌─────────────┐│  │  ┌─────────────┐│  │
│  │  │   Search    ││  │  │   Search    ││  │  │   Pricing   ││  │
│  │  │   Images    ││  │  │   Bulk      ││  │  │   Timing    ││  │
│  │  └─────────────┘│  │  └─────────────┘│  │  └─────────────┘│  │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  │
│                                 │                                │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │Employee Service │  │  Area Service   │  │ Device Service  │  │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  │
│                                 │                                │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                    Base Service                             │  │
│  │           (HTTP Client, Error Handling, Logging)           │  │
│  └─────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                        External APIs                             │
│                      (Backend Services)                          │
└─────────────────────────────────────────────────────────────────┘
```

## Mối quan hệ chính

### 1. 🏗 Base Service (Cơ sở)

**Vai trò**: Service cơ sở cho tất cả các service khác

**Mối quan hệ**:

- **Được kế thừa bởi**: Tất cả các service khác
- **Cung cấp**: HTTP client, error handling, logging, authentication headers

```typescript
// Tất cả service khác extends BaseService
class FleetService extends BaseService {
  // Kế thừa các method từ BaseService
  // - get(), post(), put(), delete()
  // - handleError()
  // - getAuthHeaders()
}
```

### 2. 🔐 Auth Service (Xác thực)

**Vai trò**: Quản lý xác thực và phân quyền

**Mối quan hệ**:

- **Được sử dụng bởi**: Tất cả các service khác (thông qua BaseService)
- **Cung cấp**: JWT token, user info, permission checking

```typescript
// BaseService sử dụng AuthService để lấy token
protected getAuthHeaders() {
  const token = AuthService.getToken();
  return { Authorization: `Bearer ${token}` };
}
```

### 3. 🚌 Fleet Service (Đội xe)

**Vai trò**: Quản lý thông tin đội xe

**Mối quan hệ**:

- **Kế thừa từ**: BaseService
- **Có quan hệ với**: Fleet Buses Service (1-to-many)
- **Cung cấp cho**: Fleet Buses Service (fleet information)

```typescript
// Fleet có nhiều Bus
Fleet (1) ──────── (n) Bus
```

### 4. 🚍 Fleet Buses Service (Xe buýt)

**Vai trò**: Quản lý xe buýt trong đội xe

**Mối quan hệ**:

- **Kế thừa từ**: BaseService
- **Phụ thuộc vào**: Fleet Service (fleet info)
- **Có quan hệ với**: Bus Schedules Service (1-to-many)

```typescript
// Bus có nhiều Schedule
Bus (1) ──────── (n) Schedule
```

### 5. 📅 Bus Schedules Service (Lịch trình)

**Vai trò**: Quản lý lịch trình chạy xe

**Mối quan hệ**:

- **Kế thừa từ**: BaseService
- **Phụ thuộc vào**: Fleet Buses Service (bus info), Places Service (locations)
- **Có quan hệ với**: Bus Dropoffs Service (1-to-many)

```typescript
// Schedule có nhiều Dropoff
Schedule (1) ──────── (n) Dropoff

// Schedule sử dụng Places cho departure/arrival
Schedule ──────── Places (departure_place_id)
Schedule ──────── Places (arrival_place_id)
```

### 6. 📍 Bus Dropoffs Service (Điểm trả khách)

**Vai trò**: Quản lý điểm trả khách và giá vé

**Mối quan hệ**:

- **Kế thừa từ**: BaseService
- **Phụ thuộc vào**: Bus Schedules Service (schedule info), Places Service (locations)

```typescript
// Dropoff thuộc về Schedule và Place
Dropoff ──────── Schedule (bus_schedule_id)
Dropoff ──────── Places (arrival_place_id)
```

### 7. 🌍 Places Service (Địa điểm)

**Vai trò**: Quản lý địa điểm (tỉnh, thành phố, quận, huyện)

**Mối quan hệ**:

- **Kế thừa từ**: BaseService
- **Được sử dụng bởi**: Bus Schedules Service, Bus Dropoffs Service
- **Quan hệ tự tham chiếu**: Parent-Child relationship

```typescript
// Places có cấu trúc cây
Place (parent) ──────── (children) Places
```

### 8. 👥 Employee Service (Nhân viên)

**Vai trò**: Quản lý nhân viên trạm xe

**Mối quan hệ**:

- **Kế thừa từ**: BaseService
- **Có quan hệ với**: Auth Service (user accounts)

### 9. 🗺 Area Service (Khu vực)

**Vai trò**: Quản lý khu vực và phân cấp địa lý

**Mối quan hệ**:

- **Kế thừa từ**: BaseService
- **Có quan hệ với**: Device Service (area-device mapping)

### 10. 📱 Device Service (Thiết bị)

**Vai trò**: Quản lý thiết bị trong hệ thống

**Mối quan hệ**:

- **Kế thừa từ**: BaseService
- **Có quan hệ với**: Area Service (device location)

## Luồng dữ liệu chính

### 1. Luồng tìm kiếm lịch trình xe

```
PlacesService → BusSchedulesService → BusDropoffsService
     ↓                    ↓                    ↓
  Địa điểm           Lịch trình          Điểm trả khách
```

### 2. Luồng quản lý đội xe

```
FleetService → FleetBusesService → BusSchedulesService → BusDropoffsService
     ↓               ↓                    ↓                    ↓
   Đội xe          Xe buýt           Lịch trình          Điểm trả khách
```

### 3. Luồng xác thực

```
AuthService → BaseService → All Other Services
     ↓             ↓              ↓
  JWT Token   Auth Headers   Authenticated API Calls
```

## Patterns được sử dụng

### 1. Repository Pattern

Mỗi service hoạt động như một repository cho domain của nó.

### 2. Service Layer Pattern

Các service cung cấp business logic và data access layer.

### 3. Factory Pattern

BaseService hoạt động như factory cho HTTP clients.

### 4. Observer Pattern

Các service sử dụng React Query để observe data changes.

## Dependency Graph

```
BaseService (Core)
├── AuthService
├── FleetService
│   └── FleetBusesService
│       └── BusSchedulesService
│           └── BusDropoffsService
├── PlacesService
├── EmployeeService
├── AreaService
│   └── DeviceService
```

## Lưu ý về Performance

### 1. Caching Strategy

- **Places Service**: Cache long-term (địa điểm ít thay đổi)
- **Fleet Service**: Cache medium-term (thông tin đội xe)
- **Schedule Service**: Cache short-term (lịch trình thay đổi thường xuyên)

### 2. Lazy Loading

- Chỉ load data khi cần thiết
- Sử dụng pagination cho large datasets

### 3. Batch Operations

- **BusSchedulesService**: Hỗ trợ bulk create schedules
- **BusDropoffsService**: Batch update prices

## Error Handling Strategy

Tất cả các service sử dụng centralized error handling thông qua BaseService:

```typescript
try {
  const result = await this.get('/api/endpoint')
  return result
} catch (error) {
  return this.handleError(error)
}
```

## Monitoring & Logging

Mỗi service có built-in monitoring để track:

- API response times
- Error rates
- Usage patterns
- Performance metrics
