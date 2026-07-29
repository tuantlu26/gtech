# Camera Socket Service

## Tổng quan

Camera Socket Service là một service quản lý kết nối WebSocket cho việc streaming camera real-time. Service này sử dụng WebSocket native và tương thích với API hiện tại của hệ thống.

## Cách hoạt động

### Flow kết nối:

1. **Khởi tạo stream**: Gửi yêu cầu `POST /api/v1/devices/cameras/{id}/stream/start`
2. **Kết nối WebSocket**: Sử dụng WebSocket connection chung của hệ thống
3. **Subscribe to camera**: Gửi message `subscribe` với `cameraId` qua WebSocket
4. **Nhận dữ liệu**: WebSocket trả về `frame` messages với base64 image data

### Sử dụng trong component:

```typescript
import { cameraSocketService } from '@/lib/camera-socket.service'

// Bắt đầu stream
const startStream = async () => {
  // Gửi yêu cầu khởi tạo stream
  const response = await cameraSocketService.startStream(cameraId)

  if (response.success) {
    // Subscribe to camera để nhận frame data
    cameraSocketService.subscribeToCamera(
      cameraId,
      handleStreamData,
      handleStreamError,
    )
  }
}

// Xử lý dữ liệu stream
const handleStreamData = (data: {
  cameraId: string
  imageData: string
  timestamp: number
}) => {
  // Hiển thị hình ảnh base64
  setCurrentFrame(`data:image/jpeg;base64,${data.imageData}`)
}

// Xử lý lỗi
const handleStreamError = (error: string) => {
  console.error('Stream error:', error)
}

// Dừng stream
const stopStream = async () => {
  await cameraSocketService.stopStream(cameraId)
}
```

## API Reference

### `startStream(cameraId: string): Promise<{ success: boolean; message?: string }>`

Gửi yêu cầu khởi tạo stream đến server sử dụng API hiện tại.

**Parameters:**

- `cameraId`: ID của camera cần stream

**Returns:**

```typescript
{
  success: boolean
  message?: string
}
```

### `subscribeToCamera(cameraId: string, onStreamData: Function, onError: Function): void`

Subscribe to camera để nhận dữ liệu stream qua WebSocket.

**Parameters:**

- `cameraId`: ID của camera
- `onStreamData`: Callback nhận dữ liệu stream
- `onError`: Callback xử lý lỗi

### `unsubscribeFromCamera(cameraId: string): void`

Unsubscribe from camera và ngừng nhận dữ liệu.

### `stopStream(cameraId: string): Promise<void>`

Dừng stream và unsubscribe khỏi camera.

### `getConnectionState(cameraId: string): 'connecting' | 'connected' | 'disconnected' | 'error'`

Lấy trạng thái kết nối hiện tại của camera.

### `isCameraConnected(cameraId: string): boolean`

Kiểm tra xem camera có đang kết nối không.

### `cleanup(): void`

Cleanup tất cả kết nối (thường gọi khi unmount component).

## WebSocket Messages

### Client gửi:

- `subscribe`: Subscribe to camera
  ```json
  {
    "type": "subscribe",
    "cameraId": "camera_123"
  }
  ```
- `unsubscribe`: Unsubscribe from camera
  ```json
  {
    "type": "unsubscribe",
    "cameraId": "camera_123"
  }
  ```

### Server gửi:

- `frame`: Dữ liệu frame hình ảnh
  ```json
  {
    "type": "frame",
    "cameraId": "camera_123",
    "data": {
      "mimeType": "image/jpeg",
      "data": "base64_image_data"
    }
  }
  ```
- `status`: Cập nhật trạng thái camera
  ```json
  {
    "type": "status",
    "cameraId": "camera_123",
    "status": "online|offline|error",
    "error": "error_message"
  }
  ```

## API Endpoints

Service sử dụng các API endpoints hiện tại:

### Start Stream

```
POST /api/v1/devices/cameras/{id}/stream/start
Authorization: Bearer <token>
```

### Stop Stream

```
DELETE /api/v1/devices/cameras/{id}/stream/stop
Authorization: Bearer <token>
```

### Get Stream Status

```
GET /api/v1/devices/cameras/{id}/stream/status
Authorization: Bearer <token>
```

## Cấu hình

```typescript
const cameraSocketService = CameraSocketService.getInstance({
  baseUrl: window.location.origin,
  reconnectAttempts: 5,
  reconnectDelay: 1000,
})
```

## Tối ưu hóa

1. **Singleton Pattern**: Service sử dụng singleton pattern để tránh tạo nhiều instance
2. **WebSocket Connection**: Sử dụng một WebSocket connection chung cho tất cả cameras
3. **Auto Reconnect**: Tự động kết nối lại khi bị ngắt kết nối
4. **Subscribe/Unsubscribe**: Quản lý subscription riêng biệt cho từng camera
5. **Error Handling**: Xử lý lỗi và callback thông báo
6. **Cleanup**: Tự động cleanup khi component unmount

## Tương thích

- ✅ Tương thích với API hiện tại (`/api/v1/devices/cameras/...`)
- ✅ Sử dụng WebSocket native (không cần Socket.IO)
- ✅ Tích hợp với auth service hiện có
- ✅ Hỗ trợ multiple camera streaming
- ✅ Auto-reconnect và error handling

## Lưu ý

- Sử dụng một WebSocket connection chung cho tất cả cameras
- Mỗi camera được quản lý qua subscribe/unsubscribe pattern
- Dữ liệu được truyền dưới dạng base64 image
- Service tự động quản lý việc reconnect
- Cần authentication token cho API calls
- Cleanup khi component unmount để tránh memory leak
