import { redirect } from '@tanstack/react-router'
import { API_BASE_URL } from './constants'

export class BaseService {
  protected baseUrl = API_BASE_URL
  protected tokenKey = 'authToken'
  protected userKey = 'user'

  protected async makeAuthenticatedRequest(
    url: string,
    options: RequestInit = {},
  ): Promise<Response> {
    try {
      const token = localStorage.getItem(this.tokenKey)

      if (!token) {
        redirect({
          to: '/login',
        })
        throw new Error('Chưa đăng nhập')
      }

      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      })

      if (response.status === 401) {
        // Token expired or invalid - clear storage and redirect to login
        localStorage.removeItem(this.tokenKey)
        localStorage.removeItem(this.userKey)
        window.location.href = '/login'
        throw new Error('Phiên đăng nhập hết hạn')
      }

      return response
    } catch (error) {
      console.log('error', error)
      throw error
    }
  }

  // Hàm upload file với authentication - không set Content-Type để browser tự set boundary cho FormData
  protected async makeAuthenticatedUpload(
    url: string,
    formData: FormData,
    options: RequestInit = {},
  ): Promise<Response> {
    const token = localStorage.getItem(this.tokenKey)

    if (!token) {
      redirect({
        to: '/login',
      })
      throw new Error('Chưa đăng nhập')
    }

    const response = await fetch(url, {
      method: 'POST',
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...options.headers,
        // Không set Content-Type để browser tự động set boundary cho FormData
      },
      body: formData,
    })

    if (response.status === 401) {
      localStorage.removeItem(this.tokenKey)
      localStorage.removeItem(this.userKey)
      window.location.href = '/login'
      throw new Error('Phiên đăng nhập hết hạn')
    }

    return response
  }

  // Hàm request không cần auth (cho các endpoint public như sign-in)
  protected async makeRequest(
    url: string,
    options: RequestInit = {},
  ): Promise<Response> {
    return fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })
  }

  protected handleApiError(error: any, response?: Response): string {
    if (response?.status === 401) {
      return 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.'
    }

    if (response?.status === 400) {
      if (Array.isArray(error.message)) {
        return error.message.join(', ')
      }
      return error.message || 'Dữ liệu không hợp lệ'
    }

    if (response?.status === 404) {
      return 'Không tìm thấy tài nguyên'
    }

    return error.message || 'Đã xảy ra lỗi không mong muốn'
  }

  protected getToken(): string | null {
    return localStorage.getItem(this.tokenKey)
  }

  protected getUser(): any | null {
    const userData = localStorage.getItem(this.userKey)
    return userData ? JSON.parse(userData) : null
  }

  protected isAuthenticated(): boolean {
    return !!this.getToken()
  }

  protected setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token)
  }

  protected setUser(user: any): void {
    localStorage.setItem(this.userKey, JSON.stringify(user))
  }

  protected signOut(): void {
    localStorage.removeItem(this.tokenKey)
    localStorage.removeItem(this.userKey)
  }
}
