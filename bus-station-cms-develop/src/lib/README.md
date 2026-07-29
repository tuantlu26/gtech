# Tổng quan về các Service

Folder `lib` chứa các service chính của ứng dụng Bus Station CMS, được thiết kế theo kiến trúc clean architecture và pattern MVVM.

## Cấu trúc Service

```
lib/
├── README.md                 # File này
├── SERVICE_RELATIONSHIPS.md  # Mô tả mối quan hệ giữa các service
├── base-service.ts          # Service cơ sở cho tất cả service khác
├── auth-service.ts          # Quản lý xác thực và phân quyền
├── fleet-service.ts         # Quản lý đội xe
├── fleet-buses-service.ts   # Quản lý xe buýt trong đội xe
├── bus-schedules-service.ts # Quản lý lịch trình xe buýt
├── bus-dropoffs-service.ts  # Quản lý điểm trả khách
├── places-service.ts        # Quản lý địa điểm
├── employee-service.ts      # Quản lý nhân viên
├── device-area-service.ts   # Quản lý khu vực thiết bị (Device Areas)
├── device-service.ts        # Quản lý thiết bị
└── utils/                   # Các tiện ích hỗ trợ
```

## Các Service Chính

### 🚌 Core Business Services

- **[Fleet Service](./FLEET_SERVICE.md)**: Quản lý đội xe, bao gồm thông tin cơ bản, chính sách và hình ảnh
- **[Fleet Buses Service](./FLEET_BUSES_SERVICE.md)**: Quản lý xe buýt thuộc các đội xe
- **[Bus Schedules Service](./BUS_SCHEDULES_SERVICE.md)**: Quản lý lịch trình chạy xe
- **[Bus Dropoffs Service](./BUS_DROPOFFS_SERVICE.md)**: Quản lý điểm trả khách và giá vé

### 🌍 Location & Area Services

- **[Places Service](./PLACES_SERVICE.md)**: Quản lý địa điểm (tỉnh, thành phố, quận, huyện)
- **[Area Service](./AREA_SERVICE.md)**: Quản lý khu vực và phân cấp địa lý

### 👥 User & Device Management

- **[Auth Service](./AUTH_SERVICE.md)**: Xác thực và phân quyền người dùng
- **[Employee Service](./EMPLOYEE_SERVICE.md)**: Quản lý nhân viên trạm xe
- **[Device Service](./DEVICE_SERVICE.md)**: Quản lý thiết bị trong hệ thống

### 🛠 Infrastructure

- **[Base Service](./BASE_SERVICE.md)**: Service cơ sở cung cấp các chức năng chung

## Nguyên tắc thiết kế

### 1. Single Responsibility Principle

Mỗi service chỉ chịu trách nhiệm cho một domain cụ thể.

### 2. Dependency Injection

Các service sử dụng dependency injection để dễ dàng test và maintain.

### 3. Error Handling

Tất cả service đều có error handling nhất quán thông qua base service.

### 4. Type Safety

Sử dụng TypeScript để đảm bảo type safety và IntelliSense tốt.

### 5. API Consistency

Tất cả service đều tuân theo cùng một pattern API để dễ sử dụng.

## Cách sử dụng

```typescript
// Import service
import { FleetService } from '@/lib/fleet-service'
import { BusSchedulesService } from '@/lib/bus-schedules-service'

// Sử dụng trong component
const fleetService = new FleetService()
const scheduleService = new BusSchedulesService()

// Gọi API
const fleets = await fleetService.getAll()
const schedules = await scheduleService.searchSchedules({
  fromPlaceId: 24,
  toPlaceId: 31,
  departureDate: '2024-12-25',
})
```

## Tích hợp với React Query

Các service được tích hợp với React Query thông qua custom hooks trong folder `hooks/`:

```typescript
// Sử dụng hooks
const { data: fleets } = useFleets()
const { data: schedules } = useBusSchedules()
```

## Bảo mật

Tất cả service đều yêu cầu JWT token để xác thực, ngoại trừ:

- Auth Service (cho việc đăng nhập)
- Places Service (một số endpoint công khai)
- Bus Schedules Service (search endpoint hỗ trợ API key)

## Monitoring & Logging

Các service đều có built-in logging và error tracking để dễ dàng debug và monitor.

## Xem thêm

- [Mối quan hệ giữa các Service](./SERVICE_RELATIONSHIPS.md)
- [API Specification](../../api-spec.json)
- [Hooks Documentation](../hooks/README.md)
