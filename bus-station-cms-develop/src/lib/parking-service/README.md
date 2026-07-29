# Parking Service

Service layer để quản lý hệ thống parking dựa trên Postman collection "I Parking 8".

## Đặc điểm chính

- **Authentication riêng**: Sử dụng OAuth2 và localStorage riêng, không trộn lẫn với hệ thống chính
- **Base URL riêng**: Cấu hình API endpoint riêng cho parking system
- **Auto Authentication**: Tự động xử lý authentication, không cần truyền token trong mỗi request
- **Type Safety**: Đầy đủ TypeScript types cho tất cả APIs
- **Clean Architecture**: Tổ chức code theo patterns OOP và MVVM

## Cấu trúc thư mục

```
parking-service/
├── config/             # Cấu hình riêng
│   ├── constants.ts    # API URLs, OAuth config
│   └── index.ts
├── types/              # Type definitions
│   ├── auth.types.ts
│   ├── device.types.ts
│   ├── customer.types.ts
│   ├── access-key.types.ts
│   ├── entry-exit.types.ts
│   ├── transaction.types.ts
│   └── index.ts
├── services/           # Service classes
│   ├── base-parking.service.ts
│   ├── auth.service.ts
│   ├── device.service.ts
│   ├── customer.service.ts
│   ├── access-key.service.ts
│   ├── entry-exit.service.ts
│   ├── transaction.service.ts
│   └── index.ts
├── utils/              # Utilities
│   ├── storage.ts      # localStorage manager riêng
│   └── index.ts
├── index.ts           # Main export
└── README.md
```

## Cài đặt

### 1. Cấu hình Environment Variables

Thêm các biến môi trường sau vào file `.env`:

```env
# Parking System API URLs (RIÊNG)
VITE_PARKING_API_URL=https://your-parking-api.com
VITE_PARKING_OAUTH_URL=https://your-parking-auth.com

# OAuth Credentials cho Parking System
VITE_PARKING_CLIENT_ID=your-parking-client-id
VITE_PARKING_CLIENT_SECRET=your-parking-client-secret
```

### 2. Import và sử dụng

```typescript
import {
  ParkingAuthService,
  DeviceService,
  PARKING_CONFIG,
} from '@/lib/parking-service'
```

## Cách sử dụng

### 1. Authentication (Tự động)

```typescript
import { ParkingAuthService } from '@/lib/parking-service'

const authService = ParkingAuthService.getInstance()

// Authenticate tự động với config từ environment
await authService.authenticate()

// Hoặc với credentials tùy chỉnh
await authService.authenticate({
  client_id: 'custom-client-id',
  client_secret: 'custom-client-secret',
  grant_type: 'client_credentials',
})

// Kiểm tra authentication status
const isAuthenticated = authService.isAuthenticated()

// Lấy cached token
const token = authService.getCachedToken()

// Clear authentication (logout)
authService.clearToken()
```

### 2. Device Management

```typescript
import { DeviceService } from '@/lib/parking-service'

const deviceService = new DeviceService()

// Tìm kiếm devices (không cần truyền token)
const devices = await deviceService.searchDevices({
  pageIndex: 0,
  pageSize: 20,
})

// Tạo device mới
const newDevice = await deviceService.createDevice({
  type: 3,
  code: 'DEV001',
  name: 'Device 001',
  enabled: true,
  attributes: [
    { code: 'typeCode', value: 5 },
    { code: 'comport', value: '192.168.1.1' },
  ],
})

// Lấy device theo ID
const device = await deviceService.getDeviceById('device-id')

// Cập nhật device
await deviceService.updateDevice('device-id', updatedDevice)

// Xóa device
await deviceService.deleteDevice('device-id')
```

### 3. Customer Management

```typescript
import { CustomerService } from '@/lib/parking-service'

const customerService = new CustomerService()

// Tìm kiếm customer collections
const collections = await customerService.searchCustomerCollections({
  paging: true,
  pageIndex: 0,
  pageSize: 10,
})

// Tạo customer mới
const newCustomer = await customerService.createCustomer({
  code: 'CUST001',
  name: 'Customer 001',
  collectionId: 'collection-id',
  address: 'Hà Nội',
  phoneNumber: '0123456789',
})

// CRUD operations cho customer collections
const collection = await customerService.createCustomerCollection({
  name: 'VIP Customers',
  description: 'Khách hàng VIP',
})
```

### 4. Access Key Management

```typescript
import { AccessKeyService } from '@/lib/parking-service'

const accessKeyService = new AccessKeyService()

// Tìm kiếm access keys
const accessKeys = await accessKeyService.searchAccessKeys({
  queryCriteria: {
    paging: true,
    pageIndex: 0,
    pageSize: 10,
    filter: {
      and: [
        {
          queryType: 'BOOLEAN',
          operation: 'eq',
          queryKey: 'deleted',
          queryValue: 'false',
        },
      ],
    },
  },
})

// Tạo access key mới
const newAccessKey = await accessKeyService.createAccessKey({
  name: 'Access Key 001',
  code: 'AK001',
  collectionId: 'collection-id',
  type: 0, // 0: xe, 1: thẻ
  status: 1,
})

// Patch access key với partial update
await accessKeyService.patchAccessKey('access-key-id', [
  {
    op: 'replace',
    path: '/status',
    value: 0, // disable
  },
])
```

### 5. Entry/Exit Management

```typescript
import { EntryExitService } from '@/lib/parking-service'

const entryExitService = new EntryExitService()

// Tạo entry (xe vào)
const entry = await entryExitService.createEntry({
  deviceId: 'device-id',
  accessKeyId: 'access-key-id',
  plateNumber: '30A-12345',
  ignoreValidator: false,
})

// Tạo exit (xe ra)
const exit = await entryExitService.createExit({
  deviceId: 'device-id',
  accessKeyId: 'access-key-id',
  plateNumber: '30A-12345',
  ignoreValidator: false,
})

// Upload ảnh cho entry/exit
await entryExitService.uploadEntryImage(
  entry.id!,
  imageFile,
  1, // image type
)

await entryExitService.uploadExitImage(
  exit.id!,
  imageFile,
  1, // image type
)
```

### 6. Transaction Management

```typescript
import { TransactionService } from '@/lib/parking-service'

const transactionService = new TransactionService()

// Tạo transaction cho exit (thanh toán khi xe ra)
const transaction = await transactionService.createExitTransaction(
  exitId,
  'CASH', // method
  50000, // amount
)

// Tìm kiếm transactions theo thời gian
const transactions = await transactionService.searchTransactions({
  and: [
    {
      queryType: 'DATETIME',
      operation: 'between',
      queryKey: 'createdUtc',
      queryValue: '[2025-01-01 00:00:00, 2025-01-31 23:59:59]',
    },
  ],
})

// Lấy transaction theo ID
const transaction =
  await transactionService.getTransactionById('transaction-id')
```

## Quản lý Storage riêng

```typescript
import { ParkingStorageManager, PARKING_CONFIG } from '@/lib/parking-service'

const storage = ParkingStorageManager.getInstance()

// Kiểm tra authentication
const isAuthenticated = storage.isAuthenticated()

// Lấy token
const token = storage.getAccessToken()

// Lấy user info
const userInfo = storage.getUserInfo()

// Clear tất cả data (logout)
storage.clearAll()

// Kiểm tra config
console.log('API URL:', PARKING_CONFIG.API_BASE_URL)
console.log('OAuth URL:', PARKING_CONFIG.OAUTH_BASE_URL)
```

## Error Handling

```typescript
try {
  const devices = await deviceService.searchDevices(searchCriteria)
} catch (error) {
  if (error.message.includes('authenticate')) {
    // Re-authenticate
    await ParkingAuthService.getInstance().authenticate()
    // Retry request
  } else {
    console.error('Device search failed:', error.message)
  }
}
```

## Best Practices

1. **Authentication**: Luôn authenticate trước khi sử dụng các service
2. **Error Handling**: Bắt lỗi và xử lý re-authentication khi cần
3. **Storage**: Parking system sử dụng localStorage keys riêng, không conflict với hệ thống chính
4. **Config**: Sử dụng environment variables để cấu hình URLs và credentials
5. **Singleton**: Auth service sử dụng singleton pattern, chỉ cần getInstance() một lần

## Notes

- **Base URL riêng**: Parking service sử dụng API endpoint hoàn toàn riêng
- **Token riêng**: Authentication được lưu riêng trong localStorage với prefix `parking_`
- **Auto-refresh**: Token tự động refresh khi gần hết hạn (5 phút buffer)
- **Type Safety**: Tất cả APIs đều có TypeScript types đầy đủ
