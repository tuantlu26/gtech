# Auth Service

Auth Service quản lý xác thực và phân quyền người dùng trong hệ thống Bus Station CMS.

## Tổng quan

Auth Service là service nền tảng cung cấp:

- **Authentication**: Đăng nhập với email/password
- **JWT Token Management**: Quản lý access tokens
- **User Session**: Lưu trữ thông tin người dùng đăng nhập
- **Authorization**: Kiểm tra quyền truy cập
- **Integration**: Tích hợp với tất cả service khác

## API Endpoints

### 🔐 Authentication

```typescript
// Đăng nhập
interface SignInDto {
  email: string // Email đăng nhập
  password: string // Mật khẩu (tối thiểu 6 ký tự)
}

interface AuthResponseDto {
  accessToken: string // JWT token để gọi API
  user: UserResponseDto // Thông tin người dùng
}

// Sử dụng
const authResult = await authService.signIn({
  email: 'admin@example.com',
  password: 'password123',
})

// Lưu token và user info
localStorage.setItem('access_token', authResult.accessToken)
localStorage.setItem('user', JSON.stringify(authResult.user))
```

### 👤 User Information

```typescript
interface UserResponseDto {
  id: string // UUID người dùng
  email: string // Email
  fullName: string // Họ và tên
  role: 'admin' | 'manager' | 'operator' // Vai trò
  employeeId: string // Mã nhân viên
}

// Lấy thông tin user hiện tại
const currentUser = authService.getCurrentUser()

// Kiểm tra role
const isAdmin = authService.hasRole('admin')
const canManageFleets = authService.hasPermission('fleets.manage')
```

## Core Functionality

### 1. 🔑 Token Management

```typescript
class AuthService extends BaseService {
  private static instance: AuthService
  private user: UserResponseDto | null = null
  private token: string | null = null

  // Singleton pattern
  static getInstance(): AuthService {
    if (!this.instance) {
      this.instance = new AuthService()
    }
    return this.instance
  }

  // Đăng nhập
  async signIn(credentials: SignInDto): Promise<AuthResponseDto> {
    try {
      const response = await this.post<AuthResponseDto>(
        '/auth/sign-in',
        credentials,
      )

      // Lưu token và user info
      this.setToken(response.accessToken)
      this.setUser(response.user)

      return response
    } catch (error) {
      return this.handleError(error)
    }
  }

  // Đăng xuất
  signOut(): void {
    this.clearToken()
    this.clearUser()

    // Redirect về trang login
    window.location.href = '/login'
  }

  // Token management
  setToken(token: string): void {
    this.token = token
    localStorage.setItem('access_token', token)
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('access_token')
    }
    return this.token
  }

  clearToken(): void {
    this.token = null
    localStorage.removeItem('access_token')
  }

  // User management
  setUser(user: UserResponseDto): void {
    this.user = user
    localStorage.setItem('user', JSON.stringify(user))
  }

  getCurrentUser(): UserResponseDto | null {
    if (!this.user) {
      const stored = localStorage.getItem('user')
      this.user = stored ? JSON.parse(stored) : null
    }
    return this.user
  }

  clearUser(): void {
    this.user = null
    localStorage.removeItem('user')
  }

  // Authentication status
  isAuthenticated(): boolean {
    const token = this.getToken()
    if (!token) return false

    // Kiểm tra token có hết hạn không
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      return payload.exp * 1000 > Date.now()
    } catch {
      return false
    }
  }
}
```

### 2. 🛡 Authorization System

```typescript
// Role-based permissions
const ROLE_PERMISSIONS = {
  admin: [
    'fleets.*', // Tất cả quyền fleet
    'buses.*', // Tất cả quyền bus
    'schedules.*', // Tất cả quyền schedule
    'employees.*', // Tất cả quyền employee
    'system.*', // Tất cả quyền hệ thống
  ],
  manager: [
    'fleets.read',
    'fleets.update',
    'buses.*',
    'schedules.*',
    'employees.read',
  ],
  operator: [
    'fleets.read',
    'buses.read',
    'schedules.read',
    'schedules.create',
    'schedules.update',
  ],
}

class AuthService {
  // Kiểm tra role
  hasRole(requiredRole: string): boolean {
    const user = this.getCurrentUser()
    if (!user) return false

    const roleHierarchy = ['admin', 'manager', 'operator']
    const userRoleIndex = roleHierarchy.indexOf(user.role)
    const requiredRoleIndex = roleHierarchy.indexOf(requiredRole)

    // Admin có quyền cao nhất, manager cao hơn operator
    return userRoleIndex <= requiredRoleIndex
  }

  // Kiểm tra permission cụ thể
  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser()
    if (!user) return false

    const userPermissions = ROLE_PERMISSIONS[user.role] || []

    return userPermissions.some((p) => {
      if (p.endsWith('.*')) {
        // Wildcard permission
        const prefix = p.slice(0, -2)
        return permission.startsWith(prefix)
      }
      return p === permission
    })
  }

  // Check multiple permissions
  hasAnyPermission(permissions: string[]): boolean {
    return permissions.some((p) => this.hasPermission(p))
  }

  hasAllPermissions(permissions: string[]): boolean {
    return permissions.every((p) => this.hasPermission(p))
  }
}
```

### 3. 🔄 Auto Token Refresh

```typescript
// Token refresh strategy
class AuthService {
  private refreshTimer: NodeJS.Timeout | null = null

  private setupTokenRefresh(): void {
    const token = this.getToken()
    if (!token) return

    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      const expirationTime = payload.exp * 1000
      const refreshTime = expirationTime - 5 * 60 * 1000 // 5 minutes before expiry
      const timeUntilRefresh = refreshTime - Date.now()

      if (timeUntilRefresh > 0) {
        this.refreshTimer = setTimeout(() => {
          this.refreshToken()
        }, timeUntilRefresh)
      }
    } catch (error) {
      console.error('Error parsing token:', error)
    }
  }

  private async refreshToken(): Promise<void> {
    try {
      // Gọi API refresh token (nếu backend hỗ trợ)
      const response = await this.post<{ accessToken: string }>('/auth/refresh')
      this.setToken(response.accessToken)
      this.setupTokenRefresh()
    } catch (error) {
      // Token không thể refresh, đăng xuất
      this.signOut()
    }
  }
}
```

## Integration với BaseService

AuthService được tích hợp vào BaseService để tự động thêm authentication headers:

```typescript
// BaseService sử dụng AuthService
class BaseService {
  private authService = AuthService.getInstance()

  protected getAuthHeaders(): Record<string, string> {
    const token = this.authService.getToken()

    if (!token) {
      throw new Error('Chưa đăng nhập')
    }

    if (!this.authService.isAuthenticated()) {
      this.authService.signOut()
      throw new Error('Phiên đăng nhập đã hết hạn')
    }

    return {
      Authorization: `Bearer ${token}`,
    }
  }

  // Check permission trước khi gọi API
  protected checkPermission(permission: string): void {
    if (!this.authService.hasPermission(permission)) {
      throw new Error('Không có quyền truy cập chức năng này')
    }
  }
}
```

## React Integration

### 1. Authentication Context

```typescript
// Auth Context Provider
interface AuthContextType {
  user: UserResponseDto | null;
  isAuthenticated: boolean;
  signIn: (credentials: SignInDto) => Promise<void>;
  signOut: () => void;
  hasRole: (role: string) => boolean;
  hasPermission: (permission: string) => boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserResponseDto | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const authService = AuthService.getInstance();

  useEffect(() => {
    // Load user từ localStorage khi app khởi động
    const currentUser = authService.getCurrentUser();
    const authenticated = authService.isAuthenticated();

    setUser(currentUser);
    setIsAuthenticated(authenticated);

    // Redirect nếu chưa đăng nhập
    if (!authenticated && window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  }, []);

  const signIn = async (credentials: SignInDto) => {
    const result = await authService.signIn(credentials);
    setUser(result.user);
    setIsAuthenticated(true);
  };

  const signOut = () => {
    authService.signOut();
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      signIn,
      signOut,
      hasRole: authService.hasRole.bind(authService),
      hasPermission: authService.hasPermission.bind(authService)
    }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### 2. Custom Hooks

```typescript
// useAuth hook
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

// useRequireAuth hook
export const useRequireAuth = (permission?: string) => {
  const { isAuthenticated, hasPermission } = useAuth()

  useEffect(() => {
    if (!isAuthenticated) {
      window.location.href = '/login'
      return
    }

    if (permission && !hasPermission(permission)) {
      throw new Error('Không có quyền truy cập')
    }
  }, [isAuthenticated, permission, hasPermission])

  return { isAuthenticated }
}
```

### 3. Protected Routes

```typescript
// ProtectedRoute component
interface ProtectedRouteProps {
  children: React.ReactNode;
  permission?: string;
  fallback?: React.ReactNode;
}

export const ProtectedRoute = ({
  children,
  permission,
  fallback = <div>Không có quyền truy cập</div>
}: ProtectedRouteProps) => {
  const { isAuthenticated, hasPermission } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (permission && !hasPermission(permission)) {
    return fallback;
  }

  return <>{children}</>;
};

// Sử dụng trong routes
<Route path="/fleets" element={
  <ProtectedRoute permission="fleets.read">
    <FleetManagement />
  </ProtectedRoute>
} />
```

## Error Handling

### Common Auth Errors

```typescript
// Xử lý lỗi xác thực
try {
  await authService.signIn(credentials)
} catch (error) {
  if (error.message.includes('Invalid credentials')) {
    toast.error('Email hoặc mật khẩu không đúng')
  } else if (error.message.includes('Account locked')) {
    toast.error('Tài khoản đã bị khóa')
  } else {
    toast.error('Lỗi đăng nhập, vui lòng thử lại')
  }
}

// Auto-logout on auth errors
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      authService.signOut()
      toast.error('Phiên đăng nhập đã hết hạn')
    }
    return Promise.reject(error)
  },
)
```

## Security Best Practices

### 1. Token Storage

```typescript
// Secure token storage (production considerations)
class SecureStorage {
  // Sử dụng sessionStorage cho sensitive data
  static setSecure(key: string, value: string): void {
    if (process.env.NODE_ENV === 'production') {
      // Encrypt token trước khi lưu
      const encrypted = this.encrypt(value)
      sessionStorage.setItem(key, encrypted)
    } else {
      localStorage.setItem(key, value)
    }
  }

  static getSecure(key: string): string | null {
    const value =
      process.env.NODE_ENV === 'production'
        ? sessionStorage.getItem(key)
        : localStorage.getItem(key)

    if (!value) return null

    if (process.env.NODE_ENV === 'production') {
      return this.decrypt(value)
    }

    return value
  }
}
```

### 2. CSRF Protection

```typescript
// CSRF token handling
class AuthService {
  private csrfToken: string | null = null

  async getCsrfToken(): Promise<string> {
    if (!this.csrfToken) {
      const response = await this.get<{ token: string }>('/auth/csrf-token')
      this.csrfToken = response.token
    }
    return this.csrfToken
  }

  protected async getAuthHeaders(): Promise<Record<string, string>> {
    const headers: Record<string, string> = {}

    // JWT token
    const token = this.getToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    // CSRF token for state-changing operations
    const csrfToken = await this.getCsrfToken()
    headers['X-CSRF-Token'] = csrfToken

    return headers
  }
}
```

## Testing

### Mock Auth Service

```typescript
// Mock cho testing
export const mockAuthService = {
  getCurrentUser: jest.fn(() => ({
    id: 'test-user-id',
    email: 'test@example.com',
    fullName: 'Test User',
    role: 'admin',
    employeeId: 'EMP001',
  })),
  isAuthenticated: jest.fn(() => true),
  hasRole: jest.fn(() => true),
  hasPermission: jest.fn(() => true),
  signIn: jest.fn(),
  signOut: jest.fn(),
}

// Test setup
beforeEach(() => {
  jest.clearAllMocks()
  ;(AuthService.getInstance as jest.Mock) = jest.fn(() => mockAuthService)
})
```

## Performance Considerations

- **Token caching**: Cache token trong memory để tránh parse localStorage nhiều lần
- **Permission caching**: Cache permission checks trong component lifecycle
- **Lazy loading**: Chỉ load user info khi cần thiết
- **Session management**: Cleanup timers và listeners khi component unmount

## Related Services

AuthService được sử dụng bởi tất cả service khác:

- **[Base Service](./BASE_SERVICE.md)**: Cung cấp authentication headers
- **[Employee Service](./EMPLOYEE_SERVICE.md)**: Quản lý tài khoản nhân viên
- **[Fleet Service](./FLEET_SERVICE.md)**: Authorization cho fleet operations
- **[Bus Schedules Service](./BUS_SCHEDULES_SERVICE.md)**: Permission checks
