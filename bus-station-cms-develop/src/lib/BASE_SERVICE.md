# Base Service

Base Service là service cơ sở cung cấp các chức năng chung cho tất cả các service khác trong hệ thống.

## Vai trò

Base Service hoạt động như một **foundation layer** cho toàn bộ kiến trúc service, cung cấp:

- **HTTP Client**: Xử lý các request/response HTTP
- **Error Handling**: Xử lý lỗi nhất quán cho toàn hệ thống
- **Authentication**: Quản lý JWT token và headers
- **Logging**: Ghi log cho debugging và monitoring
- **Response Processing**: Xử lý và transform response data

## Kiến trúc

```typescript
abstract class BaseService {
  protected baseURL: string
  protected httpClient: AxiosInstance

  // Core HTTP methods
  protected async get<T>(url: string, config?: AxiosRequestConfig): Promise<T>
  protected async post<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T>
  protected async put<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T>
  protected async delete<T>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<T>

  // Utility methods
  protected getAuthHeaders(): Record<string, string>
  protected handleError(error: any): never
  protected logRequest(method: string, url: string, data?: any): void
  protected processResponse<T>(response: AxiosResponse): T
}
```

## Tính năng chính

### 1. 🌐 HTTP Client Management

```typescript
// Tự động cấu hình Axios instance
const httpClient = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor cho authentication
httpClient.interceptors.request.use((config) => {
  const authHeaders = this.getAuthHeaders()
  config.headers = { ...config.headers, ...authHeaders }
  return config
})
```

### 2. 🔐 Authentication Management

```typescript
protected getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('access_token');
  if (!token) {
    throw new Error('Chưa đăng nhập');
  }

  return {
    'Authorization': `Bearer ${token}`,
  };
}
```

### 3. ⚠️ Error Handling

```typescript
protected handleError(error: any): never {
  // Log error details
  this.logError(error);

  // Transform error to user-friendly message
  if (error.response?.status === 401) {
    throw new Error('Phiên đăng nhập hết hạn');
  } else if (error.response?.status === 403) {
    throw new Error('Không có quyền truy cập');
  } else if (error.response?.status === 404) {
    throw new Error('Không tìm thấy dữ liệu');
  } else if (error.response?.status >= 500) {
    throw new Error('Lỗi hệ thống, vui lòng thử lại');
  }

  throw new Error(error.message || 'Có lỗi xảy ra');
}
```

### 4. 📝 Logging System

```typescript
protected logRequest(method: string, url: string, data?: any): void {
  if (process.env.NODE_ENV === 'development') {
    console.group(`🌐 ${method.toUpperCase()} ${url}`);
    console.log('Request data:', data);
    console.log('Timestamp:', new Date().toISOString());
    console.groupEnd();
  }
}

protected logError(error: any): void {
  console.error('❌ API Error:', {
    message: error.message,
    status: error.response?.status,
    url: error.config?.url,
    method: error.config?.method,
    timestamp: new Date().toISOString()
  });
}
```

### 5. 🔄 Response Processing

```typescript
protected processResponse<T>(response: AxiosResponse): T {
  // Log successful response in development
  if (process.env.NODE_ENV === 'development') {
    console.log('✅ Response:', response.data);
  }

  // Return data or handle special response formats
  return response.data;
}
```

## Cách sử dụng

### Tạo service mới

```typescript
import { BaseService } from './base-service'

export class MyService extends BaseService {
  constructor() {
    super()
  }

  async getItems(): Promise<Item[]> {
    try {
      return await this.get<Item[]>('/api/items')
    } catch (error) {
      return this.handleError(error)
    }
  }

  async createItem(data: CreateItemDto): Promise<Item> {
    try {
      return await this.post<Item>('/api/items', data)
    } catch (error) {
      return this.handleError(error)
    }
  }
}
```

### Error handling pattern

```typescript
// Tất cả service đều sử dụng pattern này
async someMethod(): Promise<DataType> {
  try {
    const result = await this.get<DataType>('/api/endpoint');
    return result;
  } catch (error) {
    // BaseService sẽ xử lý error và throw user-friendly message
    return this.handleError(error);
  }
}
```

## Configuration

### Environment Variables

```typescript
// Các biến môi trường được BaseService sử dụng
REACT_APP_API_BASE_URL=http://localhost:3000/api/v1
REACT_APP_API_TIMEOUT=10000
REACT_APP_ENABLE_API_LOGGING=true
```

### Axios Configuration

```typescript
const defaultConfig: AxiosRequestConfig = {
  timeout: parseInt(process.env.REACT_APP_API_TIMEOUT || '10000'),
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: false,
}
```

## Error Types

BaseService xử lý các loại lỗi sau:

| HTTP Status | Error Type       | Message                        |
| ----------- | ---------------- | ------------------------------ |
| 400         | Bad Request      | Dữ liệu không hợp lệ           |
| 401         | Unauthorized     | Phiên đăng nhập hết hạn        |
| 403         | Forbidden        | Không có quyền truy cập        |
| 404         | Not Found        | Không tìm thấy dữ liệu         |
| 422         | Validation Error | Dữ liệu không đúng định dạng   |
| 500+        | Server Error     | Lỗi hệ thống, vui lòng thử lại |

## Interceptors

### Request Interceptor

```typescript
// Tự động thêm authentication headers
httpClient.interceptors.request.use(
  (config) => {
    // Add auth headers
    const authHeaders = this.getAuthHeaders()
    config.headers = { ...config.headers, ...authHeaders }

    // Log request in development
    this.logRequest(config.method!, config.url!, config.data)

    return config
  },
  (error) => Promise.reject(error),
)
```

### Response Interceptor

```typescript
// Xử lý response và error nhất quán
httpClient.interceptors.response.use(
  (response) => {
    // Process successful response
    return this.processResponse(response)
  },
  (error) => {
    // Handle error response
    return Promise.reject(this.handleError(error))
  },
)
```

## Testing

### Unit Testing

```typescript
// Mock BaseService cho testing
jest.mock('./base-service')

describe('MyService', () => {
  it('should call API with correct parameters', async () => {
    const mockGet = jest.fn().mockResolvedValue(mockData)
    BaseService.prototype.get = mockGet

    const service = new MyService()
    await service.getItems()

    expect(mockGet).toHaveBeenCalledWith('/api/items')
  })
})
```

## Performance Considerations

### 1. Request Caching

```typescript
// BaseService có thể implement caching
private cache = new Map<string, { data: any; timestamp: number }>();

protected async getCached<T>(url: string, ttl: number = 5000): Promise<T> {
  const cached = this.cache.get(url);
  if (cached && Date.now() - cached.timestamp < ttl) {
    return cached.data;
  }

  const data = await this.get<T>(url);
  this.cache.set(url, { data, timestamp: Date.now() });
  return data;
}
```

### 2. Request Cancellation

```typescript
// Support cho AbortController
protected async get<T>(
  url: string,
  config?: AxiosRequestConfig & { signal?: AbortSignal }
): Promise<T> {
  return this.httpClient.get(url, config);
}
```

## Security Features

- **CSRF Protection**: Tự động include CSRF tokens nếu có
- **Content Security**: Validate response content type
- **Token Management**: Tự động refresh JWT tokens
- **Request Validation**: Validate request parameters

## Monitoring & Analytics

BaseService tích hợp với monitoring tools:

```typescript
// Performance tracking
protected trackPerformance(method: string, url: string, duration: number): void {
  if (window.analytics) {
    window.analytics.track('API Request', {
      method,
      url,
      duration,
      timestamp: Date.now()
    });
  }
}
```

## Best Practices

1. **Luôn extends BaseService** cho các service mới
2. **Sử dụng try-catch** và gọi `this.handleError()`
3. **Implement proper typing** cho request/response
4. **Log important operations** trong development
5. **Handle loading states** trong UI components
6. **Implement retry logic** cho network failures

## Related Files

- `auth-service.ts` - Sử dụng BaseService cho authentication
- `fleet-service.ts` - Example implementation
- `hooks/` - React Query integration với BaseService
