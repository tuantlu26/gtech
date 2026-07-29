# Parking Vehicles Service Documentation

## Tổng quan

`ParkingVehiclesService` là service quản lý xe cộ trong hệ thống bãi xe, cung cấp đầy đủ các chức năng CRUD và quản lý trạng thái xe. Service này được xây dựng dựa trên API specification từ endpoint `/api/v1/vehicles`.

## Tính năng chính

### 🚗 Quản lý cơ bản

- **CRUD operations**: Tạo, đọc, cập nhật, xóa vehicles
- **Tìm kiếm**: Theo tên, biển số xe, ID nhóm danh tính
- **Phân trang**: Hỗ trợ pagination cho danh sách lớn

### ⏰ Quản lý thời hạn

- **Xe sắp hết hạn**: Lấy danh sách xe sắp hết hạn trong X ngày
- **Xe đã hết hạn**: Lấy danh sách xe đã hết hạn
- **Cập nhật trạng thái**: Active, Inactive, Expired

### 🔧 Quản lý trạng thái

- **Kích hoạt/Vô hiệu hóa**: Chuyển đổi trạng thái hoạt động
- **Soft delete**: Xóa mềm không làm mất dữ liệu
- **Cập nhật trạng thái**: Cập nhật trạng thái cụ thể

## Cách sử dụng

### 1. Khởi tạo Service

```typescript
import { ParkingVehiclesService } from '@/lib/parking-vehicles-service'

const vehicleService = new ParkingVehiclesService()
```

### 2. Lấy danh sách vehicles

```typescript
// Lấy tất cả vehicles với phân trang
const result = await vehicleService.getVehicles({
  page: 1,
  limit: 20,
  sort_by: 'created_at',
  sort_order: 'DESC',
})

// Tìm kiếm với filter
const searchResult = await vehicleService.getVehicles({
  search: 'Xe buýt',
  status: VehicleStatus.ACTIVE,
  include_identity_group: true,
  expiring_within_days: 30,
})
```

### 3. Tạo vehicle mới

```typescript
const newVehicle = await vehicleService.createVehicle({
  name: 'Xe buýt tuyến 101',
  license_plate: '30A-12345',
  activity_start_date: '2024-01-01',
  expiry_date: '2024-12-31',
  identity_group_id: 'group-uuid-123',
  customer_info: {
    name: 'Nguyễn Văn A',
    phone_number: '0901234567',
    email: 'customer@example.com',
    address: 'Hà Nội',
  },
  fleet_id: 'fleet-uuid-456',
})
```

### 4. Cập nhật vehicle

```typescript
const updatedVehicle = await vehicleService.updateVehicle('vehicle-id', {
  name: 'Xe buýt tuyến 102',
  expiry_date: '2025-12-31',
})
```

### 5. Tìm vehicle theo biển số

```typescript
const vehicle = await vehicleService.getVehicleByLicensePlate('30A-12345')
```

### 6. Quản lý trạng thái

```typescript
// Kích hoạt vehicle
await vehicleService.activateVehicle('vehicle-id')

// Vô hiệu hóa vehicle
await vehicleService.deactivateVehicle('vehicle-id')

// Cập nhật trạng thái cụ thể
await vehicleService.updateVehicleStatus('vehicle-id', VehicleStatus.EXPIRED)
```

### 7. Quản lý hết hạn

```typescript
// Lấy xe sắp hết hạn trong 30 ngày
const expiringVehicles = await vehicleService.getExpiringVehicles(30)

// Lấy xe đã hết hạn
const expiredVehicles = await vehicleService.getExpiredVehicles()
```

## Data Models

### Vehicle Interface

```typescript
interface Vehicle {
  id: string
  name: string
  license_plate: string
  activity_start_date: string // ISO date string
  expiry_date: string // ISO date string
  identity_group_id: string
  customer_info?: {
    name?: string
    email?: string
    phone_number?: string
    address?: string
  }
  status: VehicleStatus // 'active' | 'inactive' | 'expired'
  fleet_id?: string
  created_at: string
  updated_at: string
  identity_group?: IdentityGroup
  fleet?: any
}
```

### CreateVehicleRequest DTO

```typescript
interface CreateVehicleRequest {
  name: string // Tên xe
  license_plate: string // Biển số xe
  activity_start_date: string // Ngày bắt đầu hoạt động (YYYY-MM-DD)
  expiry_date: string // Ngày hết hạn (YYYY-MM-DD)
  identity_group_id: string // ID nhóm danh tính
  customer_info?: {
    // Thông tin khách hàng (tùy chọn)
    name?: string
    email?: string
    phone_number?: string
    address?: string
  }
  fleet_id?: string // ID đội xe (tùy chọn)
}
```

### VehicleQueryParams

```typescript
interface VehicleQueryParams {
  // Pagination
  page?: number
  limit?: number

  // Filtering
  search?: string // Tìm kiếm theo tên hoặc biển số
  status?: VehicleStatus
  identity_group_id?: string
  fleet_id?: string
  license_plate?: string

  // Date filtering
  expiring_within_days?: number // Lọc xe sắp hết hạn trong X ngày
  created_after?: string // YYYY-MM-DD
  created_before?: string // YYYY-MM-DD

  // Sorting
  sort_by?:
    | 'name'
    | 'license_plate'
    | 'activity_start_date'
    | 'expiry_date'
    | 'created_at'
    | 'updated_at'
  sort_order?: 'ASC' | 'DESC'

  // Include related data
  include_identity_group?: boolean
  include_fleet?: boolean
}
```

## API Endpoints Coverage

Service này cover đầy đủ các endpoints của Vehicle API:

| Method | Endpoint                                        | Service Method               | Mô tả                                           |
| ------ | ----------------------------------------------- | ---------------------------- | ----------------------------------------------- |
| GET    | `/api/v1/vehicles`                              | `getVehicles()`              | Lấy danh sách vehicles với filter và pagination |
| POST   | `/api/v1/vehicles`                              | `createVehicle()`            | Tạo vehicle mới                                 |
| GET    | `/api/v1/vehicles/{id}`                         | `getVehicleById()`           | Lấy vehicle theo ID                             |
| PATCH  | `/api/v1/vehicles/{id}`                         | `updateVehicle()`            | Cập nhật thông tin vehicle                      |
| DELETE | `/api/v1/vehicles/{id}`                         | `deleteVehicle()`            | Xóa vehicle (soft delete)                       |
| GET    | `/api/v1/vehicles/expiring`                     | `getExpiringVehicles()`      | Lấy vehicles sắp hết hạn                        |
| GET    | `/api/v1/vehicles/expired`                      | `getExpiredVehicles()`       | Lấy vehicles đã hết hạn                         |
| GET    | `/api/v1/vehicles/license-plate/{licensePlate}` | `getVehicleByLicensePlate()` | Tìm vehicle theo biển số                        |
| PATCH  | `/api/v1/vehicles/{id}/activate`                | `activateVehicle()`          | Kích hoạt vehicle                               |
| PATCH  | `/api/v1/vehicles/{id}/deactivate`              | `deactivateVehicle()`        | Vô hiệu hóa vehicle                             |
| PATCH  | `/api/v1/vehicles/{id}/status/{status}`         | `updateVehicleStatus()`      | Cập nhật trạng thái vehicle                     |
| GET    | `/api/v1/vehicles/admin/test`                   | `testService()`              | Test endpoint                                   |

## Error Handling

Service sử dụng error handling pattern nhất quán:

- **Authentication errors**: Tự động redirect đến trang login khi token hết hạn
- **Validation errors**: Trả về thông điệp lỗi chi tiết từ API
- **Network errors**: Xử lý lỗi kết nối và timeout
- **Generic errors**: Fallback với thông điệp lỗi mặc định

```typescript
try {
  const vehicle = await vehicleService.getVehicleById('invalid-id')
} catch (error) {
  console.error('Lỗi:', error.message)
  // Hiển thị thông báo lỗi cho user
}
```

## Best Practices

### 1. Sử dụng với React Components

```typescript
import { useState, useEffect } from 'react'
import { ParkingVehiclesService, VehicleQueryParams } from '@/lib/parking-vehicles-service'

function VehiclesList() {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const vehicleService = new ParkingVehiclesService()

  const loadVehicles = async (params: VehicleQueryParams) => {
    setLoading(true)
    setError(null)

    try {
      const result = await vehicleService.getVehicles(params)
      setVehicles(result.vehicles)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadVehicles({ page: 1, limit: 20 })
  }, [])

  return (
    // JSX render logic
  )
}
```

### 2. Validation trước khi gọi API

```typescript
const createVehicle = async (data: CreateVehicleRequest) => {
  // Validate dữ liệu
  if (!data.name || !data.license_plate) {
    throw new Error('Tên xe và biển số là bắt buộc')
  }

  if (new Date(data.expiry_date) <= new Date(data.activity_start_date)) {
    throw new Error('Ngày hết hạn phải sau ngày bắt đầu hoạt động')
  }

  return await vehicleService.createVehicle(data)
}
```

### 3. Debounce cho tìm kiếm

```typescript
import { useMemo, useState } from 'react'
import { debounce } from 'lodash'

function VehicleSearch() {
  const [searchTerm, setSearchTerm] = useState('')
  const vehicleService = new ParkingVehiclesService()

  const debouncedSearch = useMemo(
    () => debounce(async (term: string) => {
      if (term.length >= 2) {
        const results = await vehicleService.getVehicles({ search: term })
        // Handle results
      }
    }, 300),
    []
  )

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    debouncedSearch(value)
  }

  return (
    // Search input JSX
  )
}
```

## Performance Notes

- **Pagination**: Luôn sử dụng pagination cho danh sách lớn
- **Filtering**: Sử dụng server-side filtering thay vì filter client-side
- **Caching**: Consider implementing caching layer cho data ít thay đổi
- **Debouncing**: Sử dụng debounce cho search để tránh quá nhiều API calls

## Testing

```typescript
// Unit test example
import {
  ParkingVehiclesService,
  VehicleStatus,
} from '@/lib/parking-vehicles-service'

describe('ParkingVehiclesService', () => {
  let service: ParkingVehiclesService

  beforeEach(() => {
    service = new ParkingVehiclesService()
  })

  test('should create vehicle successfully', async () => {
    const vehicleData = {
      name: 'Test Vehicle',
      license_plate: '99A-99999',
      activity_start_date: '2024-01-01',
      expiry_date: '2024-12-31',
      identity_group_id: 'test-group-id',
    }

    const vehicle = await service.createVehicle(vehicleData)

    expect(vehicle.name).toBe('Test Vehicle')
    expect(vehicle.license_plate).toBe('99A-99999')
    expect(vehicle.status).toBe(VehicleStatus.ACTIVE)
  })
})
```

## Troubleshooting

### Lỗi thường gặp

1. **401 Unauthorized**: Kiểm tra token authentication
2. **404 Not Found**: Kiểm tra vehicle ID có tồn tại
3. **400 Bad Request**: Kiểm tra dữ liệu đầu vào (required fields, format ngày tháng)
4. **Network Error**: Kiểm tra kết nối mạng và API endpoint

### Debug tips

- Sử dụng `testService()` method để kiểm tra kết nối API
- Check browser Network tab để xem request/response details
- Verify API base URL trong constants.ts
- Ensure proper authentication token
