# Tính năng Drag & Drop cho Điểm dừng xe buýt

## Tổng quan

Tính năng drag and drop cho phép người dùng sắp xếp lại thứ tự các điểm dừng trong lịch trình xe buýt bằng cách kéo thả.

## Các thành phần đã thêm

### 1. DragDropTable Component

- **File**: `src/components/table/DragDropTable.tsx`
- **Mô tả**: Component bảng hỗ trợ drag and drop sử dụng thư viện `@dnd-kit`
- **Tính năng**:
  - Kéo thả các row để sắp xếp lại thứ tự
  - Icon grip handle để người dùng biết có thể kéo thả
  - Animation mượt mà khi drag
  - Tự động callback khi thứ tự thay đổi

### 2. Bus Dropoffs Service API

- **File**: `src/lib/bus-dropoffs-service.ts`
- **Method mới**: `updateDropoffsOrder()`
- **Mô tả**: API call để cập nhật thứ tự nhiều điểm dừng cùng lúc

### 3. React Hook

- **File**: `src/hooks/useBusDropoffs.ts`
- **Hook mới**: `useUpdateDropoffsOrder()`
- **Mô tả**: Hook để sử dụng API cập nhật thứ tự điểm dừng

## Cách sử dụng

### Trong BusScheduleManagement

1. Mở một lịch trình xe buýt bằng cách click vào row
2. Danh sách điểm dừng sẽ hiển thị với icon grip (⋮⋮) ở cột đầu tiên
3. Kéo icon grip để di chuyển điểm dừng lên/xuống
4. Thả chuột để hoàn thành việc sắp xếp
5. Thứ tự mới sẽ được lưu tự động vào database

## Thư viện sử dụng

- `@dnd-kit/core`: Core functionality cho drag and drop
- `@dnd-kit/sortable`: Sortable components và utilities
- `@dnd-kit/utilities`: CSS utilities cho transform

## Cấu trúc API

### Request cập nhật thứ tự

```typescript
PUT /buses/{busId}/schedules/{scheduleId}/dropoffs/reorder
{
  "dropoffs": [
    {
      "id": "dropoff-1",
      "dropoff_order": 1
    },
    {
      "id": "dropoff-2",
      "dropoff_order": 2
    }
  ]
}
```

### Response

```typescript
// Trả về danh sách dropoffs đã được cập nhật
BusDropoff[]
```

## Lưu ý kỹ thuật

- Sử dụng `arrayMove` từ `@dnd-kit/sortable` để reorder array
- `dropoff_order` được tính từ 1 (index + 1)
- Có animation và visual feedback khi drag
- Tự động invalidate cache khi cập nhật thành công
- Error handling với toast notification
