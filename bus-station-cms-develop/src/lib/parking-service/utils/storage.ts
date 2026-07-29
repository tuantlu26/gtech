import { PARKING_CONFIG } from '../config/constants'

/**
 * Utility class để quản lý localStorage riêng cho parking service
 * Không trộn lẫn với localStorage của hệ thống chính
 */
export class ParkingStorageManager {
  private static instance: ParkingStorageManager | null = null

  private constructor() {}

  /**
   * Singleton pattern - Đảm bảo chỉ có 1 instance
   */
  public static getInstance(): ParkingStorageManager {
    if (!ParkingStorageManager.instance) {
      ParkingStorageManager.instance = new ParkingStorageManager()
    }
    return ParkingStorageManager.instance
  }

  // ===== ACCESS TOKEN MANAGEMENT =====

  /**
   * Lưu access token vào localStorage
   * @param token - Access token
   */
  public setAccessToken(token: string): void {
    try {
      localStorage.setItem(PARKING_CONFIG.STORAGE_KEYS.ACCESS_TOKEN, token)
    } catch (error) {
      console.error('Failed to save parking access token:', error)
    }
  }

  /**
   * Lấy access token từ localStorage
   * @returns Access token hoặc null
   */
  public getAccessToken(): string | null {
    try {
      return localStorage.getItem(PARKING_CONFIG.STORAGE_KEYS.ACCESS_TOKEN)
    } catch (error) {
      console.error('Failed to get parking access token:', error)
      return null
    }
  }

  /**
   * Xóa access token
   */
  public removeAccessToken(): void {
    try {
      localStorage.removeItem(PARKING_CONFIG.STORAGE_KEYS.ACCESS_TOKEN)
    } catch (error) {
      console.error('Failed to remove parking access token:', error)
    }
  }

  // ===== REFRESH TOKEN MANAGEMENT =====

  /**
   * Lưu refresh token vào localStorage
   * @param token - Refresh token
   */
  public setRefreshToken(token: string): void {
    try {
      localStorage.setItem(PARKING_CONFIG.STORAGE_KEYS.REFRESH_TOKEN, token)
    } catch (error) {
      console.error('Failed to save parking refresh token:', error)
    }
  }

  /**
   * Lấy refresh token từ localStorage
   * @returns Refresh token hoặc null
   */
  public getRefreshToken(): string | null {
    try {
      return localStorage.getItem(PARKING_CONFIG.STORAGE_KEYS.REFRESH_TOKEN)
    } catch (error) {
      console.error('Failed to get parking refresh token:', error)
      return null
    }
  }

  /**
   * Xóa refresh token
   */
  public removeRefreshToken(): void {
    try {
      localStorage.removeItem(PARKING_CONFIG.STORAGE_KEYS.REFRESH_TOKEN)
    } catch (error) {
      console.error('Failed to remove parking refresh token:', error)
    }
  }

  // ===== TOKEN EXPIRY MANAGEMENT =====

  /**
   * Lưu thời gian hết hạn token
   * @param expiry - Timestamp hết hạn
   */
  public setTokenExpiry(expiry: number): void {
    try {
      localStorage.setItem(
        PARKING_CONFIG.STORAGE_KEYS.TOKEN_EXPIRY,
        expiry.toString(),
      )
    } catch (error) {
      console.error('Failed to save parking token expiry:', error)
    }
  }

  /**
   * Lấy thời gian hết hạn token
   * @returns Timestamp hết hạn hoặc null
   */
  public getTokenExpiry(): number | null {
    try {
      const expiry = localStorage.getItem(
        PARKING_CONFIG.STORAGE_KEYS.TOKEN_EXPIRY,
      )
      return expiry ? parseInt(expiry, 10) : null
    } catch (error) {
      console.error('Failed to get parking token expiry:', error)
      return null
    }
  }

  /**
   * Xóa thời gian hết hạn token
   */
  public removeTokenExpiry(): void {
    try {
      localStorage.removeItem(PARKING_CONFIG.STORAGE_KEYS.TOKEN_EXPIRY)
    } catch (error) {
      console.error('Failed to remove parking token expiry:', error)
    }
  }

  // ===== USER INFO MANAGEMENT =====

  /**
   * Lưu thông tin user
   * @param userInfo - User information object
   */
  public setUserInfo(userInfo: any): void {
    try {
      localStorage.setItem(
        PARKING_CONFIG.STORAGE_KEYS.USER_INFO,
        JSON.stringify(userInfo),
      )
    } catch (error) {
      console.error('Failed to save parking user info:', error)
    }
  }

  /**
   * Lấy thông tin user
   * @returns User info object hoặc null
   */
  public getUserInfo(): any | null {
    try {
      const userInfo = localStorage.getItem(
        PARKING_CONFIG.STORAGE_KEYS.USER_INFO,
      )
      return userInfo ? JSON.parse(userInfo) : null
    } catch (error) {
      console.error('Failed to get parking user info:', error)
      return null
    }
  }

  /**
   * Xóa thông tin user
   */
  public removeUserInfo(): void {
    try {
      localStorage.removeItem(PARKING_CONFIG.STORAGE_KEYS.USER_INFO)
    } catch (error) {
      console.error('Failed to remove parking user info:', error)
    }
  }

  // ===== SETTINGS MANAGEMENT =====

  /**
   * Lưu settings
   * @param settings - Settings object
   */
  public setSettings(settings: any): void {
    try {
      localStorage.setItem(
        PARKING_CONFIG.STORAGE_KEYS.SETTINGS,
        JSON.stringify(settings),
      )
    } catch (error) {
      console.error('Failed to save parking settings:', error)
    }
  }

  /**
   * Lấy settings
   * @returns Settings object hoặc null
   */
  public getSettings(): any | null {
    try {
      const settings = localStorage.getItem(
        PARKING_CONFIG.STORAGE_KEYS.SETTINGS,
      )
      return settings ? JSON.parse(settings) : null
    } catch (error) {
      console.error('Failed to get parking settings:', error)
      return null
    }
  }

  /**
   * Xóa settings
   */
  public removeSettings(): void {
    try {
      localStorage.removeItem(PARKING_CONFIG.STORAGE_KEYS.SETTINGS)
    } catch (error) {
      console.error('Failed to remove parking settings:', error)
    }
  }

  // ===== UTILITY METHODS =====

  /**
   * Kiểm tra xem token có còn valid không
   * @returns boolean
   */
  public isTokenValid(): boolean {
    const token = this.getAccessToken()
    const expiry = this.getTokenExpiry()

    if (!token || !expiry) {
      return false
    }

    // Kiểm tra token còn ít nhất buffer time trước khi hết hạn
    return Date.now() < expiry - PARKING_CONFIG.TOKEN_REFRESH_BUFFER
  }

  /**
   * Xóa tất cả data parking khỏi localStorage (logout)
   */
  public clearAll(): void {
    this.removeAccessToken()
    this.removeRefreshToken()
    this.removeTokenExpiry()
    this.removeUserInfo()
    this.removeSettings()
  }

  /**
   * Check xem parking service có authenticated không
   * @returns boolean
   */
  public isAuthenticated(): boolean {
    return this.isTokenValid()
  }
}
