# 🔄 Parking Service Refresh Token Mechanism

## 📋 **Tổng quan**

Hệ thống parking service đã được cập nhật để sử dụng refresh token mechanism, cho phép token tự động refresh khi hết hạn mà không cần người dùng đăng nhập lại.

## 🛠️ **Cách hoạt động**

### **1. Initial Authentication**

```typescript
// Khi đăng nhập lần đầu
const authResponse = await parkingAuthService.authenticate()
// Response bao gồm: access_token, refresh_token, expires_in
```

### **2. Auto Token Refresh**

```typescript
// Khi API call gặp 401 error
if (response.status === 401 && retryCount === 0) {
  await this.reAuthenticate() // Sử dụng refresh token
  return this.makeAuthenticatedRequest(url, config, retryCount + 1)
}
```

### **3. Manual Token Refresh**

```typescript
// Trong component
const { refreshParkingToken } = useAuth()

const handleRefresh = async () => {
  const success = await refreshParkingToken()
  if (success) {
    console.log('Token refreshed successfully!')
  }
}
```

## 🔧 **API Specification**

### **Refresh Token Request**

```bash
curl --location 'http://192.168.21.100:3000/connect/token' \
--header 'Content-Type: application/x-www-form-urlencoded' \
--header 'Authorization: Bearer <current_access_token>' \
--data-urlencode 'grant_type=refresh_token' \
--data-urlencode 'refresh_token=<refresh_token_value>' \
--data-urlencode 'client_id=f0137277-3cd4-4a24-a955-37e364b0491a'
```

### **Response Format**

```json
{
  "access_token": "new_access_token",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "new_refresh_token"
}
```

## 💾 **Storage Management**

### **Tokens được lưu trong localStorage**

```typescript
// Keys sử dụng
STORAGE_KEYS = {
  ACCESS_TOKEN: 'parking_access_token',
  REFRESH_TOKEN: 'parking_refresh_token',
  TOKEN_EXPIRY: 'parking_token_expiry',
}
```

### **Auto Cleanup**

```typescript
// Khi logout hoặc refresh fail
parkingStorageManager.clearAll()
// Xóa tất cả: access_token, refresh_token, token_expiry
```

## 🔄 **Fallback Mechanism**

### **Khi refresh token fails:**

1. Clear tất cả tokens khỏi storage
2. Fallback về full authentication
3. Sử dụng client credentials flow
4. Lưu tokens mới

```typescript
// Auto fallback trong refreshToken()
if (!refreshToken || refreshFailed) {
  return this.authenticate() // Full re-auth
}
```

## 🚀 **Usage Examples**

### **Trong React Component**

```typescript
function MyComponent() {
  const { parkingAuth, refreshParkingToken } = useAuth()

  // Check token status
  if (parkingAuth.error) {
    return <div>Token error: {parkingAuth.error}</div>
  }

  // Manual refresh
  const handleRefresh = async () => {
    const success = await refreshParkingToken()
    alert(success ? 'Refreshed!' : 'Failed!')
  }

  return (
    <div>
      <p>Token: {parkingAuth.token ? 'Valid' : 'Invalid'}</p>
      <button onClick={handleRefresh}>Refresh Token</button>
    </div>
  )
}
```

### **Trong Service Class**

```typescript
class MyParkingService extends BaseParkingService {
  async getData() {
    // Auto-retry với refresh token nếu 401
    const response = await this.makeAuthenticatedRequest('/api/data')
    return response.json()
  }
}
```

## 🔒 **Security Features**

### **1. Token Expiry Buffer**

- Token được coi là invalid trước 5 phút trước khi thực sự hết hạn
- Giảm risk của race conditions

### **2. Retry Logic**

- Chỉ retry 1 lần để tránh infinite loop
- Clear tokens nếu retry fail

### **3. Error Handling**

- Log detailed errors cho debugging
- Graceful fallback về full authentication
- User-friendly error messages

## 📊 **Monitoring & Debugging**

### **Console Logs**

```
✅ Parking OAuth authentication thành công!
🔄 Parking token expired, re-authenticating...
✅ Refresh token successful
❌ Refresh token failed: <error_details>
```

### **Custom Events**

```typescript
// Listen for token refresh events
window.addEventListener('parking-token-refreshed', (event) => {
  console.log('Token refreshed:', event.detail.token)
})

window.addEventListener('parking-auth-failed', (event) => {
  console.log('Auth failed:', event.detail.error)
})
```

## ⚡ **Performance Benefits**

1. **Faster re-authentication**: Refresh token thay vì full OAuth flow
2. **Seamless UX**: Không interrupt user workflow
3. **Reduced server load**: Ít API calls hơn
4. **Better reliability**: Auto-retry mechanism
