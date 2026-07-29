# Parking Service - Tổng quan

## Giới thiệu

Parking Service là một service layer độc lập để quản lý hệ thống parking dựa trên Postman collection "I Parking 8". Hệ thống này được thiết kế với:

- **Authentication riêng**: Sử dụng OAuth2 và localStorage riêng, không trộn lẫn với hệ thống chính
- **Base URL riêng**: Cấu hình API endpoint riêng cho parking system
- **Auto Authentication**: Tự động xử lý authentication, không cần truyền token trong mỗi request
- **Type Safety**: Đầy đủ TypeScript types cho tất cả APIs
- **Clean Architecture**: Tổ chức code theo patterns OOP và MVVM

## Cấu trúc thư mục

```
parking-service/
├── config/                    # Cấu hình riêng
│   ├── constants.ts          # API URLs, OAuth config
│   └── index.ts
├── types/                    # Type definitions
│   ├── auth.types.ts         # Authentication types
│   ├── device.types.ts       # Device/Lane types
│   ├── customer.types.ts     # Customer & CustomerCollection types
│   ├── access-key.types.ts   # Access key types
│   ├── vehicle.types.ts      # Vehicle types
│   ├── entry-exit.types.ts   # Entry/Exit types
│   ├── alarm.types.ts        # Alarm/Warning types
│   ├── transaction.types.ts  # Transaction types
│   ├── voucher.types.ts      # Voucher types
│   └── index.ts
├── services/                 # Service classes
│   ├── base-parking.service.ts    # Base service với auth
│   ├── auth.service.ts           # Authentication service
│   ├── device.service.ts         # Device management
│   ├── customer.service.ts       # Customer management
│   ├── access-key.service.ts     # Access key management
│   ├── vehicle.service.ts        # Vehicle management
│   ├── entry-exit.service.ts     # Entry/Exit management
│   ├── alarm.service.ts          # Alarm/Warning management
│   ├── transaction.service.ts    # Transaction management
│   ├── voucher.service.ts        # Voucher management
│   ├── lane.service.ts           # Lane management
│   └── index.ts
├── utils/                    # Utilities
│   ├── storage.ts           # localStorage manager riêng
│   └── index.ts
├── index.ts                 # Main export
└── README.md
```

## Các Service chính

### 1. BaseParkingService

**Chức năng**: Service base class cho tất cả parking services

- Cung cấp base URL và OAuth URL
- Xử lý authentication tự động
- Retry logic khi 401 Unauthorized
- Error handling thống nhất

### 2. ParkingAuthService (Singleton)

**Chức năng**: Quản lý authentication cho parking system

- OAuth2 client credentials flow
- Token caching và auto-refresh
- Storage riêng không trộn lẫn với hệ thống chính

### 3. DeviceService

**Chức năng**: Quản lý devices/lanes trong parking system

- CRUD operations cho devices
- Tìm kiếm devices với filter
- Quản lý lane types (entry/exit)

### 4. CustomerService

**Chức năng**: Quản lý customers và customer collections

- CRUD operations cho customers
- Quản lý customer groups/collections
- Tìm kiếm customers với filter

### 5. VehicleService

**Chức năng**: Quản lý vehicles trong parking system

- CRUD operations cho vehicles
- Tìm kiếm vehicles theo biển số
- Quản lý vehicle types và status

### 6. AccessKeyService

**Chức năng**: Quản lý access keys (identity groups)

- CRUD operations cho access keys
- Quản lý access key collections
- Tìm kiếm access keys với filter

### 7. EntryExitService

**Chức năng**: Quản lý entry/exit events

- Tìm kiếm entry events
- Tìm kiếm exit events
- Tạo entry/exit records

### 8. AlarmService

**Chức năng**: Quản lý alarms/warnings

- Tìm kiếm alarms với filter
- Quản lý alarm types
- Xử lý warning events

### 9. TransactionService

**Chức năng**: Quản lý transactions

- Tìm kiếm transactions
- Quản lý payment transactions

### 10. VoucherService

**Chức năng**: Quản lý vouchers

- CRUD operations cho vouchers
- Toggle voucher status
- Tìm kiếm vouchers với filter

### 11. LaneService

**Chức năng**: Quản lý lanes

- CRUD operations cho lanes
- Toggle lane status
- Tìm kiếm lanes với filter

## Cách sử dụng trong dự án

### 1. Trong Hooks

Các service được sử dụng trong các custom hooks:

```typescript
// src/hooks/useCustomerGroups.ts
import { customerService } from '@/lib/parking-service'

// src/hooks/useLanes.ts
import { laneService } from '@/lib/parking-service'

// src/hooks/useAlarms.ts
import { alarmService } from '@/lib/parking-service/services'

// src/hooks/useVehicles.ts
import { vehicleService } from '@/lib/parking-service'
```

### 2. Trong Components

Components sử dụng types từ parking service:

```typescript
// Components sử dụng types
- VehicleFilterForm.tsx → VehicleFilterForm type
- CustomerGroupsPage.tsx → CustomerCollection type
- WarningEventsTable.tsx → Alarm type
- VehicleLicensePlateSearch.tsx → Vehicle type
```

### 3. Trong Routes

Routes sử dụng để hiển thị dữ liệu:

```typescript
// src/routes/reports/warning-events.tsx
import { AlarmQueryParams } from '@/lib/parking-service/types/alarm.types'

// src/routes/identity-management/vehicles.tsx
import { VehicleStatus } from '@/lib/parking-service/types/vehicle.types'
```

## Mối liên hệ giữa các Service

1. **BaseParkingService**: Là base class cho tất cả services
2. **ParkingAuthService**: Được sử dụng bởi BaseParkingService để xử lý authentication
3. **ParkingStorageManager**: Được sử dụng bởi tất cả services để quản lý localStorage
4. **Services khác**: Extend từ BaseParkingService và sử dụng authentication tự động

## Tính năng chính

### Authentication Flow

1. Services tự động authenticate khi cần
2. Token được cache trong localStorage riêng
3. Auto-refresh token khi hết hạn
4. Retry request khi gặp 401 Unauthorized

### Error Handling

1. Thống nhất error handling qua BaseParkingService
2. Automatic retry cho network errors
3. Proper error messages cho UI

### Type Safety

1. Đầy đủ TypeScript types cho tất cả APIs
2. Type-safe request/response models
3. Intellisense support đầy đủ

## Sử dụng thực tế

### 1. **Màn hình chính trong ứng dụng**

#### **A. Điểm đỗ xe (Parking Management Dashboard)**

Là màn hình chính với 6 tab ở header, mỗi tab tương ứng với một route:

1. **🚗 Xe vào bãi** (`/reports/entry-vehicles`)
   - **Service**: EntryExitService
   - **Hook**: useEntryVehicles, useParkingVehicles
   - **Chức năng**: Quản lý xe đang gửi và lịch sử xe vào bãi
   - **Filter**: Từ khóa, làn, người tạo, nhóm khách hàng, ngày giờ vào, nhóm định danh
   - **Debounce**: ✅ Đã áp dụng cho keyword search (500ms)

2. **🚙 Xe đã ra** (`/reports/exit-vehicles`)
   - **Service**: EntryExitService
   - **Hook**: useExitVehicles
   - **Chức năng**: Quản lý xe đã ra khỏi bãi với thống kê doanh thu
   - **Filter**: Từ khóa, làn, người tạo, nhóm khách hàng, ngày giờ ra
   - **Debounce**: ✅ Đã áp dụng cho keyword search (500ms)

3. **💳 Lịch sử giao dịch** (`/reports/transactions`)
   - **Service**: TransactionService
   - **Hook**: useTransactions
   - **Chức năng**: Quản lý lịch sử giao dịch thanh toán
   - **Filter**: Từ khóa, phương thức thanh toán, ngày giao dịch

4. **💰 Báo cáo doanh thu** (`/reports/revenue-summary`)
   - **Service**: TransactionService
   - **Hook**: useRevenueSummary
   - **Chức năng**: Thống kê doanh thu theo thời gian
   - **Filter**: Khoảng thời gian, loại báo cáo

5. **⚠️ Sự kiện cảnh báo** (`/reports/warning-events`)
   - **Service**: AlarmService
   - **Hook**: useAlarms
   - **Chức năng**: Quản lý các cảnh báo, sự kiện bất thường
   - **Filter**: Từ khóa, mã cảnh báo, người tạo, làn, nhóm khách hàng
   - **Debounce**: ✅ Đã áp dụng cho searchTerm (500ms)

6. **🎫 Sử dụng voucher** (`/reports/voucher-usage`)
   - **Service**: VoucherService
   - **Hook**: useVoucherUsage
   - **Chức năng**: Quản lý lịch sử sử dụng voucher/phiếu giảm giá
   - **Filter**: Từ khóa, tên voucher, người áp dụng, ngày sử dụng
   - **Debounce**: ✅ Đã áp dụng cho searchText (500ms)

#### **B. Quản lý danh mục (Identity Management)**

Các màn hình quản lý danh mục trong sidebar:

1. **🧑‍💼 Khách hàng** (`/identity-management/customers`)
   - **Service**: CustomerService
   - **Hook**: useCustomers
   - **Chức năng**: Quản lý thông tin khách hàng
   - **Filter**: Tìm kiếm theo tên, mã khách hàng
   - **Debounce**: ✅ Đã áp dụng cho search (500ms)

2. **🚗 Phương tiện** (`/identity-management/vehicles`)
   - **Service**: VehicleService
   - **Hook**: useVehicles, useVehiclesByStatus
   - **Chức năng**: Quản lý phương tiện với 3 tab (Tất cả, Đã khóa, Đang sử dụng)
   - **Filter**: Từ khóa, nhóm định danh, loại xe, nhóm khách hàng
   - **Debounce**: ✅ Đã áp dụng cho keyword (500ms)

3. **🆔 Định danh** (`/identity-management/identity`)
   - **Service**: AccessKeyService
   - **Hook**: useIdentityClassifications
   - **Chức năng**: Quản lý định danh (thẻ, mã số)
   - **Filter**: Tìm kiếm, trạng thái, loại, nhóm định danh
   - **Debounce**: ✅ Đã áp dụng cho search (500ms)

4. **🚫 Biển số đen** (`/identity-management/blacklist`)
   - **Service**: VehicleService
   - **Hook**: useBlacklistedVehicles
   - **Chức năng**: Quản lý danh sách biển số cấm
   - **Filter**: Biển số, lý do cấm, ngày tạo

5. **🎟️ Phiếu giảm giá** (`/identity-management/vouchers`)
   - **Service**: VoucherService
   - **Hook**: useVouchers
   - **Chức năng**: Quản lý voucher/phiếu giảm giá
   - **Filter**: Tên voucher, loại, trạng thái, ngày hiệu lực

### 2. Pages sử dụng parking service:

- `/reports/warning-events` → AlarmService
- `/reports/entry-vehicles` → EntryExitService
- `/reports/exit-vehicles` → EntryExitService
- `/identity-management/vehicles` → VehicleService
- `/identity-management/customer-groups` → CustomerService
- `/vouchers` → VoucherService

### 3. Components sử dụng parking service:

- Vehicle management components → VehicleService
- Customer management components → CustomerService
- Security warning components → AlarmService
- Lane management components → LaneService
- Device management components → DeviceService

### 4. Hooks sử dụng parking service:

- `useCustomerGroups` → CustomerService
- `useLanes` → LaneService
- `useAlarms` → AlarmService
- `useVehicles` → VehicleService
- `useEntryVehicles` → EntryExitService
- `useExitVehicles` → EntryExitService
- `useVouchers` → VoucherService
- `useTransactions` → TransactionService

## Kết luận

Parking Service là một hệ thống service layer hoàn chỉnh cho việc quản lý parking system với:

- Architecture rõ ràng và dễ maintain
- Type safety đầy đủ
- Authentication tự động
- Error handling thống nhất
- Tích hợp dễ dàng với React components và hooks
