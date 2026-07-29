# Fleet Service API Documentation

## Tóm tắt các thay đổi

### 1. Cập nhật interfaces theo API spec

#### Fleet interface

```typescript
export interface Fleet {
  id: string
  name: string
  description?: string
  policy?: string
  is_active: boolean
  created_at: string // Đổi từ createdAt
  updated_at: string // Đổi từ updatedAt
  images?: Array<FleetImage>
  buses?: Array<Bus> // Mới thêm
  busCount?: number // Mới thêm khi includeBusCount=true
}
```

#### Bus interface

```typescript
export interface Bus {
  id: string
  license_plate: string
  brand: string
  model: string
  bus_type: BusType
  seats: number
  description?: string
  is_active: boolean
  fleet_id: string // Mới thêm
  fleet?: Fleet // Đổi từ fleet: Fleet
  images?: Array<BusImage>
  schedules?: Array<BusSchedule> // Mới thêm
  created_at: string // Đổi từ createdAt
  updated_at: string // Đổi từ updatedAt
}
```

#### BusType enum

```typescript
export enum BusType {
  CHAIR = 'chair', // Đổi từ 'CHAIR'
  BED = 'bed', // Đổi từ 'BED'
  LIMOUSINE = 'limousine', // Đổi từ 'LIMOUSINE'
}
```

### 2. FleetQueryParams mới

```typescript
export interface FleetQueryParams {
  // Text search
  search?: string

  // Content filters
  hasImages?: boolean
  hasPolicy?: boolean

  // Date range filters
  createdAfter?: string // YYYY-MM-DD format
  createdBefore?: string // YYYY-MM-DD format
  updatedAfter?: string // YYYY-MM-DD format
  updatedBefore?: string // YYYY-MM-DD format

  // Bus count filters
  minBusCount?: number
  maxBusCount?: number

  // Response control
  includeBusCount?: boolean
  includeBuses?: boolean
  includeInactive?: boolean

  // Pagination
  page?: number
  limit?: number

  // Sorting
  sortBy?: 'name' | 'created_at' | 'updated_at' | 'bus_count'
  sortOrder?: 'ASC' | 'DESC'
}
```

### 3. Các phương thức mới

#### getFleets với filtering nâng cao

```typescript
// Có thể trả về array hoặc paginated response tùy vào params
async getFleets(params: FleetQueryParams = {}): Promise<Array<Fleet> | FleetsPaginatedResponse>

// Ví dụ sử dụng:
const fleets = await fleetService.getFleets({
  search: 'Express',
  hasImages: true,
  includeBusCount: true,
  page: 1,
  limit: 20,
  sortBy: 'created_at',
  sortOrder: 'DESC'
});
```

#### searchBuses với filtering nâng cao

```typescript
async searchBuses(
  fleetId: string,
  params: {
    search?: string
    busTypes?: Array<BusType>
    brands?: Array<string>
    minSeats?: number
    maxSeats?: number
    isActive?: boolean
    hasImages?: boolean
    includeInactive?: boolean
    page?: number
    limit?: number
    sortBy?: 'license_plate' | 'brand' | 'model' | 'seats' | 'created_at' | 'updated_at'
    sortOrder?: 'asc' | 'desc'
    fromPlaceId?: number
    toPlaceId?: number
    departureDate?: string
    numTickets?: number
  }
): Promise<{
  buses: Array<Bus>
  total: number
  page: number
  limit: number
  totalPages: number
}>

// Ví dụ sử dụng:
const result = await fleetService.searchBuses('fleet-id', {
  busTypes: [BusType.CHAIR, BusType.LIMOUSINE],
  minSeats: 20,
  hasImages: true,
  page: 1,
  limit: 10
});
```

#### Quản lý trạng thái bus

```typescript
// Kích hoạt bus
async activateBus(fleetId: string, busId: string): Promise<Bus>

// Vô hiệu hóa bus
async deactivateBus(fleetId: string, busId: string): Promise<Bus>
```

#### Quản lý ảnh nâng cao

```typescript
// Xóa tất cả ảnh của bus
async deleteAllBusImages(fleetId: string, busId: string): Promise<void>

// Xóa tất cả ảnh của fleet
async deleteAllFleetImages(fleetId: string): Promise<void>
```

### 4. API endpoints được cập nhật

- `PATCH /fleets/{fleetId}/buses/{busId}` - Cập nhật bus (đổi từ PUT)
- `PATCH /fleets/{fleetId}/buses/{busId}/activate` - Kích hoạt bus
- `PATCH /fleets/{fleetId}/buses/{busId}/deactivate` - Vô hiệu hóa bus
- `GET /fleets/{fleetId}/buses/search` - Tìm kiếm bus nâng cao
- `PATCH /fleets/{fleetId}/buses/{busId}/images/reorder` - Sắp xếp lại ảnh bus

### 5. Backward compatibility

- `getFleetsLegacy()` - Giữ lại interface cũ
- `PaginationParams` - Vẫn được hỗ trợ

## Hướng dẫn migration

### Từ API cũ sang API mới:

```typescript
// Cũ
const fleets = await fleetService.getFleets({
  page: 1,
  limit: 20,
  search: 'Express',
})

// Mới
const fleets = await fleetService.getFleets({
  page: 1,
  limit: 20,
  search: 'Express',
  includeBusCount: true,
  hasImages: true,
})
```

### Cập nhật BusType:

```typescript
// Cũ
bus.bus_type === BusType.CHAIR // 'CHAIR'

// Mới
bus.bus_type === BusType.CHAIR // 'chair'
```

### Cập nhật field names:

```typescript
// Cũ
fleet.createdAt
fleet.updatedAt

// Mới
fleet.created_at
fleet.updated_at
```
