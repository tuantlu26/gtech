import { BaseService } from './base-service'

// Types for the Fleet Service API
export interface SignInRequest {
  email: string
  password: string
}

export interface UserResponse {
  employeeId: string
  email: string
  fullName: string
  role: string
  createdAt: string
  updatedAt: string
  id: string
  phoneNumber: string
}

export interface AuthResponse {
  accessToken: string
  user: UserResponse
}

export interface ApiError {
  message: string | Array<string>
  statusCode: number
}

// Authentication Service
export class AuthService extends BaseService {
  async signIn(credentials: SignInRequest): Promise<AuthResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/sign-in`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      })

      if (!response.ok) {
        const error: ApiError = await response.json()
        throw new Error(
          Array.isArray(error.message)
            ? error.message.join(', ')
            : error.message,
        )
      }

      const authData: AuthResponse = await response.json()

      // Store authentication data
      this.setToken(authData.accessToken)
      this.setUser(authData.user)

      return authData
    } catch (error) {
      console.error('Authentication failed:', error)
      throw error
    }
  }

  signOut(): void {
    localStorage.removeItem(this.tokenKey)
    localStorage.removeItem(this.userKey)
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey)
  }

  getUser(): UserResponse | null {
    const userData = localStorage.getItem(this.userKey)
    return userData ? JSON.parse(userData) : null
  }

  isAuthenticated(): boolean {
    return !!this.getToken()
  }

  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token)
  }

  setUser(user: UserResponse): void {
    localStorage.setItem(this.userKey, JSON.stringify(user))
  }
}

// Create a singleton instance
export const authService = new AuthService()
