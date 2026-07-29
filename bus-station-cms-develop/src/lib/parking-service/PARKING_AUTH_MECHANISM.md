# 🔐 Parking Authentication & Re-authentication Mechanism

## 📋 **Tổng quan**

Hệ thống parking authentication đã được tích hợp hoàn toàn vào Web app với cơ chế tự động re-authenticate khi token expires. Người dùng không cần quan tâm đến việc quản lý token parking, mọi thứ được xử lý tự động.

## 🏗️ **Kiến trúc**

### **1. Centralized Authentication** - `useAuth` Hook

- Quản lý cả Web app auth và Parking auth
- Tự động authenticate parking system khi login web app
- Sync state giữa storage và React components

### **2. Auto Re-authentication** - `BaseParkingService`

- Tự động detect 401 errors khi API call
- Retry request sau khi refresh token
- Dispatch events để notify React components

### **3. Event-driven State Management**

- Custom events: `parking-token-refreshed`, `parking-auth-failed`
- Real-time state sync giữa services và UI
- Không cần polling hoặc manual refresh

## 🔄 **Các cơ chế Re-authenticate**

### **1. Automatic 401 Error Handling**

```typescript
// Trong BaseParkingService
protected async makeAuthenticatedRequest(url: string, options: RequestInit = {}, retryCount = 0) {
  const response = await this.makeRequest(url, options)

  // Tự động retry khi gặp 401
  if (response.status === 401 && retryCount === 0) {
    await this.reAuthenticate()
    return this.makeAuthenticatedRequest(url, options, retryCount + 1)
  }

  return response
}
```

### **2. Proactive Token Refresh**

```typescript
// Auto-refresh mỗi 30 giây
const interval = setInterval(async () => {
  if (!parkingAuthService.isAuthenticated()) {
    await authenticateParkingSystem()
  }
}, 30000)
```

### **3. Manual Token Refresh**

```typescript
// Trong component
const { refreshToken } = useParkingAuth()

const handleRefresh = async () => {
  try {
    await refreshToken()
    toast.success('Token refreshed successfully')
  } catch (error) {
    toast.error('Failed to refresh token')
  }
}
```

## 📊 **Token Lifecycle Management**

### **Token Validity Check**

- Token valid nếu `Date.now() < expiry - 5 minutes`
- Buffer 5 phút để tránh token expire giữa chừng request
- Automatic refresh khi token sắp hết hạn

### **Storage Management**

- **Keys**: `parking_access_token`, `parking_token_expiry`
- **Namespace**: Tách biệt hoàn toàn với web app tokens
- **Auto cleanup**: Clear khi logout hoặc re-auth failed

## 🎯 **Cách sử dụng trong Components**

### **1. Sử dụng `useParkingAuth` Hook**

```typescript
import { useParkingAuth } from '@/hooks/useAuth'

function MyComponent() {
  const parkingAuth = useParkingAuth()

  // Kiểm tra authentication state
  if (parkingAuth.isLoading) return <Loading />
  if (parkingAuth.error) return <Error error={parkingAuth.error} />
  if (!parkingAuth.isAuthenticated) return <Unauthorized />

  // Sử dụng khi authenticated
  return <ComponentContent />
}
```

### **2. Manual Token Refresh**

```typescript
function SettingsPage() {
  const { refreshToken, isLoading } = useParkingAuth()

  const handleRefreshToken = async () => {
    try {
      await refreshToken()
      toast.success('Token đã được refresh thành công')
    } catch (error) {
      toast.error('Không thể refresh token')
    }
  }

  return (
    <Button onClick={handleRefreshToken} disabled={isLoading}>
      Refresh Token
    </Button>
  )
}
```

## 🔧 **Configuration**

### **Token Refresh Settings**

```typescript
// src/lib/parking-service/config/constants.ts
export const PARKING_CONFIG = {
  // Buffer time trước khi token expire
  TOKEN_REFRESH_BUFFER: 5 * 60 * 1000, // 5 minutes

  // Request timeout
  REQUEST_TIMEOUT: 30000, // 30 seconds

  // Max retry attempts
  MAX_RETRY_ATTEMPTS: 3,
}
```

## 🚨 **Error Handling**

### **Types of Errors**

1. **Network Errors**: Retry với exponential backoff
2. **401 Unauthorized**: Auto re-authenticate
3. **Token Refresh Failed**: Clear state, show error
4. **Invalid Credentials**: Manual intervention required

### **Error Recovery**

```typescript
// Automatic error recovery
window.addEventListener('parking-auth-failed', (event) => {
  const { error } = event.detail

  if (error.includes('client_credentials')) {
    // Credentials issue - cần check config
    showConfigError()
  } else {
    // Network issue - retry later
    scheduleRetry()
  }
})
```

## 📈 **Performance Optimizations**

### **1. Token Caching**

- Token chỉ được fetch khi cần thiết
- Cache trong memory và localStorage
- Automatic cleanup khi expire

### **2. Request Batching**

- Multiple requests cùng lúc share token
- Avoid multiple token refresh calls
- Queue requests during re-authentication

### **3. Event Debouncing**

- Debounce token refresh events
- Prevent unnecessary re-renders
- Optimize state updates

## 🔒 **Security Considerations**

### **1. Token Storage**

- localStorage với namespace riêng
- Automatic cleanup khi logout
- Không expose token trong logs

### **2. Request Security**

- HTTPS only
- Proper CORS headers
- Rate limiting protection

### **3. Error Handling**

- Không leak sensitive info
- Proper error codes
- Audit trail for auth failures

## 🧪 **Testing Strategy**

### **Unit Tests**

```typescript
describe('ParkingAuthService', () => {
  it('should auto-refresh expired token', async () => {
    // Mock expired token
    // Call API
    // Verify refresh and retry
  })

  it('should handle 401 errors gracefully', async () => {
    // Mock 401 response
    // Verify re-authentication
    // Verify retry logic
  })
})
```

### **Integration Tests**

- Test full login flow
- Test token expiry scenarios
- Test error recovery
- Test state synchronization

## 🎉 **Benefits**

✅ **Seamless UX**: User không cần quan tâm token management
✅ **Automatic Recovery**: Tự động recover từ token expiry
✅ **Centralized Management**: Tất cả auth logic ở một nơi
✅ **Event-driven**: Real-time state updates
✅ **Error Resilient**: Graceful handling of all error cases
✅ **Performance Optimized**: Minimal API calls, efficient caching

## 📚 **Migration Guide**

### **Từ cũ sang mới:**

```typescript
// ❌ Cũ - Tự xử lý auth trong component
useEffect(() => {
  const auth = async () => {
    const authService = ParkingAuthService.getInstance()
    await authService.authenticate()
  }
  auth()
}, [])

// ✅ Mới - Sử dụng hook
const parkingAuth = useParkingAuth()
```
