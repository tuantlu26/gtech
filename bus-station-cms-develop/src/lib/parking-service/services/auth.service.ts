import { PARKING_CONFIG } from '../config/constants'
import { BaseParkingService } from './base-parking.service'
import type { AuthRequest, AuthResponse, RefreshTokenRequest } from '../types'

/**
 * Service xử lý authentication cho hệ thống parking
 * Sử dụng OAuth2 client credentials flow với storage riêng
 */
export class ParkingAuthService extends BaseParkingService {
  private static instance: ParkingAuthService | null = null

  private constructor() {
    super()
  }

  /**
   * Singleton pattern - Đảm bảo chỉ có 1 instance
   */
  public static getInstance(): ParkingAuthService {
    if (!ParkingAuthService.instance) {
      ParkingAuthService.instance = new ParkingAuthService()
    }
    return ParkingAuthService.instance
  }

  /**
   * Lấy access token từ OAuth server
   * Tự động sử dụng credentials từ config nếu không truyền vào
   * @param credentials - Client credentials (optional)
   * @returns Promise<AuthResponse>
   */
  public async authenticate(credentials?: AuthRequest): Promise<AuthResponse> {
    try {
      // Kiểm tra token cached còn valid không
      if (this.storage.isTokenValid()) {
        const token = this.storage.getAccessToken()!
        const expiry = this.storage.getTokenExpiry()!
        return {
          access_token: token,
          token_type: 'Bearer',
          expires_in: Math.floor((expiry - Date.now()) / 1000),
        }
      }

      // Sử dụng credentials từ config nếu không truyền vào
      const authCredentials = credentials || {
        client_id: PARKING_CONFIG.OAUTH.CLIENT_ID,
        client_secret: PARKING_CONFIG.OAUTH.CLIENT_SECRET,
        grant_type: PARKING_CONFIG.OAUTH.GRANT_TYPE,
      }

      // Chuyển credentials thành URLSearchParams
      const formData = new URLSearchParams()
      formData.append('client_id', authCredentials.client_id)
      formData.append('client_secret', authCredentials.client_secret)
      formData.append('grant_type', authCredentials.grant_type)

      const response = await this.makeRequest(
        this.createOAuthUrl('/connect/token'),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: formData,
        },
      )

      // Kiểm tra response status vì fetch không throw error cho 4xx/5xx
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }

      const authResponse: AuthResponse = await response.json()

      // Lưu token vào storage
      this.cacheToken(authResponse)

      return authResponse
    } catch (error: any) {
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Authentication failed')
    }
  }

  /**
   * Lấy access token từ storage (đã cached)
   * @returns Access token hoặc null
   */
  public getCachedToken(): string | null {
    return this.storage.getAccessToken()
  }

  /**
   * Xóa cached token (logout)
   */
  public clearToken(): void {
    this.storage.clearAll()
  }

  /**
   * Kiểm tra xem có được authenticate chưa
   * @returns boolean
   */
  public isAuthenticated(): boolean {
    return this.storage.isAuthenticated()
  }

  /**
   * Force refresh token sử dụng refresh token API
   * @returns Promise<AuthResponse>
   */
  public async refreshToken(): Promise<AuthResponse> {
    try {
      const refreshToken = this.storage.getRefreshToken()

      if (!refreshToken) {
        // Nếu không có refresh token, fallback về authenticate mới
        console.warn(
          'No refresh token available, falling back to full authentication',
        )
        return this.authenticate()
      }

      // Tạo refresh token request theo format API
      const refreshRequest: RefreshTokenRequest = {
        client_id: PARKING_CONFIG.OAUTH.CLIENT_ID,
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }

      // Chuyển request thành URLSearchParams
      const formData = new URLSearchParams()
      formData.append('client_id', refreshRequest.client_id)
      formData.append('grant_type', refreshRequest.grant_type)
      formData.append('refresh_token', refreshRequest.refresh_token)

      const response = await this.makeRequest(
        this.createOAuthUrl('/connect/token'),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            // Thêm Authorization header như trong curl command
            Authorization: `Bearer ${this.storage.getAccessToken()}`,
          },
          body: formData,
        },
      )

      // Kiểm tra response status
      if (!response.ok) {
        const errorText = await response.text()
        console.error('Refresh token failed:', errorText)

        // Nếu refresh token fail, clear tokens và authenticate lại
        this.storage.removeAccessToken()
        this.storage.removeRefreshToken()
        this.storage.removeTokenExpiry()

        return this.authenticate()
      }

      const authResponse: AuthResponse = await response.json()

      // Cache token mới
      this.cacheToken(authResponse)

      console.log('✅ Refresh token successful')
      return authResponse
    } catch (error: any) {
      console.error('❌ Refresh token failed:', error.message)

      // Nếu có lỗi, clear tokens và authenticate lại
      this.storage.removeAccessToken()
      this.storage.removeRefreshToken()
      this.storage.removeTokenExpiry()

      return this.authenticate()
    }
  }

  /**
   * Get token với auto-refresh nếu cần
   * @returns Promise<string> Access token
   */
  public async getValidToken(): Promise<string> {
    if (!this.storage.isTokenValid()) {
      await this.authenticate()
    }
    return this.storage.getAccessToken()!
  }

  /**
   * Cache token và thời gian hết hạn vào storage
   * @param authResponse - Response từ auth server
   */
  private cacheToken(authResponse: AuthResponse): void {
    this.storage.setAccessToken(authResponse.access_token)
    // expires_in tính bằng giây, chuyển thành milliseconds
    const expiry = Date.now() + authResponse.expires_in * 1000
    this.storage.setTokenExpiry(expiry)

    // Lưu refresh token nếu có
    if (authResponse.refresh_token) {
      this.storage.setRefreshToken(authResponse.refresh_token)
    }
  }
}
