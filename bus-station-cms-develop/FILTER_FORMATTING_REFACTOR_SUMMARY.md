# Filter Formatting Refactor Summary

## Tình trạng hiện tại đã kiểm tra

### 1. Services và Filter Formatting

| Service                   | Format Filter Location                    | Status                                         |
| ------------------------- | ----------------------------------------- | ---------------------------------------------- |
| **VehicleService**        | ✅ Có `formatDateForApi`, tự build filter | UPDATED - sử dụng base methods                 |
| **EntryExitService**      | ❌ Hook `useEntryVehicles` tự format      | UPDATED - thêm `buildEntrySearchRequest`       |
| **AlarmService**          | ✅ Tự build filter trong service          | UPDATED - sử dụng base methods                 |
| **CustomerService**       | ✅ Tự build filter trong service          | Cần cập nhật                                   |
| **TransactionService**    | ❌ Hook `useTransactions` tự format       | UPDATED - thêm `buildTransactionSearchRequest` |
| **VoucherUsageService**   | ✅ Có `buildSearchRequest`                | UPDATED - sử dụng base methods                 |
| **VoucherService**        | ❌ Không có format filter                 | Cần cập nhật                                   |
| **LaneService**           | ❌ Sử dụng query parameters               | Cần cập nhật                                   |
| **RevenueSummaryService** | ✅ Có static `createDateRangeFilters`     | OK - đã có                                     |
| **AccessKeyService**      | ❌ Không có format filter                 | Cần cập nhật                                   |

### 2. Hooks và Filter Formatting

| Hook                   | Current Status       | Next Action                  |
| ---------------------- | -------------------- | ---------------------------- |
| **useParkingVehicles** | ✅ Chỉ truyền params | OK                           |
| **useEntryVehicles**   | ❌ Tự format filter  | Cần cập nhật để dùng service |
| **useAlarms**          | ✅ Chỉ truyền params | OK                           |
| **useTransactions**    | ❌ Tự format filter  | Cần cập nhật để dùng service |
| **useVoucherUsage**    | ✅ Chỉ truyền params | OK                           |

## Đã thực hiện

### ✅ 1. BaseParkingService - Thêm common filter methods

- `formatDateForApi()` - Format date thống nhất
- `createDateTimeFilter()` - Tạo datetime filter
- `createTextSearchFilter()` - Tạo text search với OR
- `createGuidFilter()` - Tạo GUID filter
- `createBooleanFilter()` - Tạo boolean filter
- `createNumberFilter()` - Tạo number filter
- `createTextFilter()` - Tạo text filter
- `createDefaultDateRange()` - Tạo default date range

### ✅ 2. VehicleService - Updated

- Cập nhật `formatDateForApi` để sử dụng base method
- Service đã có filter building logic sẵn

### ✅ 3. EntryExitService - Updated

- Thêm `buildEntrySearchRequest()` method
- Sử dụng base filter methods

### ✅ 4. AlarmService - Updated

- Cập nhật `searchAlarms()` để sử dụng base filter methods
- Thay thế manual filter building bằng base methods

### ✅ 5. TransactionService - Updated

- Thêm `buildTransactionSearchRequest()` method
- Sử dụng base filter methods

### ✅ 6. VoucherUsageService - Updated

- Cập nhật `buildSearchRequest()` để sử dụng base methods

## Cần thực hiện tiếp

### 🔄 1. CustomerService

- Cập nhật `getCustomers()` và `getCustomerGroups()` để sử dụng base methods
- Thêm helper method để build filter

### 🔄 2. VoucherService

- Thêm filter building method
- Sử dụng base methods

### 🔄 3. LaneService

- Thêm POST search method với filter
- Hoặc giữ nguyên GET với query params (cần quyết định)

### 🔄 4. AccessKeyService

- Thêm filter building method cho `searchAccessKeys`
- Sử dụng base methods

### 🔄 5. Update Hooks

- **useEntryVehicles**: Cập nhật để dùng `entryExitService.buildEntrySearchRequest()`
- **useTransactions**: Cập nhật để dùng `transactionService.buildTransactionSearchRequest()`
- Xóa duplicate filter logic trong hooks

### 🔄 6. Update useUniversalExport

- Cập nhật các transform functions để sử dụng service methods
- Đơn giản hóa export logic

## Lợi ích sau khi hoàn thành

1. **Thống nhất**: Tất cả filter formatting ở service level
2. **DRY**: Không duplicate filter logic
3. **Maintainable**: Dễ maintain và debug
4. **Testable**: Dễ test filter logic
5. **Type Safe**: Proper TypeScript typing

## Cách tiếp tục

1. Hoàn thành cập nhật các services còn lại
2. Cập nhật hooks để sử dụng service methods
3. Cập nhật useUniversalExport
4. Test toàn bộ các chức năng search/export
5. Xóa các helper functions duplicate trong hooks

## Ghi chú

- Tất cả filter formatting giờ được centralized ở BaseParkingService
- Services implement filter building logic riêng cho từng API
- Hooks chỉ truyền simple params, không format gì
- Export logic sẽ đơn giản hơn khi services handle filter formatting
