import { PARKING_CONFIG } from '../config/constants'
import { ParkingStorageManager } from '../utils/storage'
import {
  getFieldErrorMessage,
  getSystemErrorMessage,
} from '../constants/error-messages'
import { ParkingAuthService } from './auth.service'

/**
 * Base service class cho tất cả parking-related services
 * Sử dụng cấu hình và storage riêng cho parking system
 */
export abstract class BaseParkingService {
  protected baseUrl = PARKING_CONFIG.API_BASE_URL
  protected oauthUrl = PARKING_CONFIG.OAUTH_BASE_URL
  protected storage = ParkingStorageManager.getInstance()

  constructor() {}

  // ===== COMMON FILTER FORMATTING METHODS =====

  /**
   * Format date cho API - thống nhất cho tất cả services
   * @param dateString - Date string (ISO hoặc datetime-local)
   * @returns Formatted date string (YYYY-MM-DD HH:mm:ss)
   */
  protected formatDateForApi(dateString: string): string {
    if (!dateString) return dateString

    try {
      // Xử lý different input formats:
      // - "2025-07-03T16:00" (datetime-local)
      // - "2025-05-02T10:00:00.000Z" (ISO string)
      // - "2025-05-02 10:00:00" (already formatted)

      if (dateString.includes(' ') && !dateString.includes('T')) {
        // Already in correct format: "2025-05-02 10:00:00"
        return dateString
      }

      if (dateString.includes('T')) {
        // Handle ISO or datetime-local format
        if (dateString.length === 16) {
          // datetime-local format: "2025-07-03T16:00" -> "2025-07-03 16:00:00"
          return dateString.replace('T', ' ') + ':00'
        } else {
          // ISO format: "2025-05-02T10:00:00.000Z" -> "2025-05-02 10:00:00"
          return dateString.slice(0, 19).replace('T', ' ')
        }
      }

      // Fallback: try to parse and format
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return dateString

      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    } catch {
      return dateString // Return as-is if parsing fails
    }
  }

  /**
   * Tạo datetime filter condition cho API
   * @param fromDate - Từ ngày
   * @param toDate - Đến ngày
   * @param queryKey - Field name để filter (mặc định: 'createdUtc')
   * @returns Filter condition object
   */
  protected createDateTimeFilter(
    fromDate: string | undefined,
    toDate: string | undefined,
    queryKey: string = 'createdUtc',
  ) {
    const formattedFromDate = fromDate
      ? this.formatDateForApi(fromDate)
      : undefined
    const formattedToDate = toDate ? this.formatDateForApi(toDate) : undefined

    if (formattedFromDate && formattedToDate)
      return {
        queryType: 'DATETIME',
        operation: 'between',
        queryKey,
        queryValue: `[${formattedFromDate}, ${formattedToDate}]`,
      }

    if (formattedFromDate)
      return {
        queryType: 'DATETIME',
        operation: 'gte',
        queryKey,
        queryValue: formattedFromDate,
      }

    if (formattedToDate)
      return {
        queryType: 'DATETIME',
        operation: 'lte',
        queryKey,
        queryValue: formattedToDate,
      }
  }

  /**
   * Tạo text search filter với OR conditions cho multiple fields
   * @param searchTerm - Từ khóa tìm kiếm
   * @param fields - Array các field names để tìm kiếm
   * @returns Filter condition object với OR
   */
  protected createTextSearchFilter(
    searchTerm: string,
    fields: Array<{
      queryKey: string
      operation?: 'contains' | 'eq' | 'jexists'
    }>,
  ) {
    if (!searchTerm || fields.length === 0) return null

    const orConditions = fields.map((field) => ({
      queryType: 'TEXT',
      operation: field.operation || 'contains',
      queryKey: field.queryKey,
      queryValue: searchTerm,
    }))

    return { or: orConditions }
  }

  /**
   * Tạo GUID filter condition
   * @param value - GUID value hoặc array of GUIDs
   * @param queryKey - Field name
   * @param operation - Operation type ('eq', 'in')
   * @returns Filter condition object
   */
  protected createGuidFilter(
    value: string | Array<string>,
    queryKey: string,
    operation: 'eq' | 'in' = 'eq',
  ) {
    if (!value) return null

    const queryValue = Array.isArray(value) ? value.join(',') : value

    return {
      queryType: 'GUID',
      operation,
      queryKey,
      queryValue,
    }
  }

  /**
   * Tạo boolean filter condition
   * @param value - Boolean value
   * @param queryKey - Field name
   * @returns Filter condition object
   */
  protected createBooleanFilter(
    value: boolean | string | undefined | null,
    queryKey: string,
  ) {
    if (value == null) return null

    const queryValue = typeof value === 'string' ? value : value.toString()

    return {
      queryType: 'BOOLEAN',
      operation: 'eq',
      queryKey,
      queryValue,
    }
  }

  /**
   * Tạo number filter condition
   * @param value - Number value
   * @param queryKey - Field name
   * @param operation - Operation type ('eq', 'gt', 'gte', 'lt', 'lte')
   * @returns Filter condition object
   */
  protected createNumberFilter(
    value: number | string | undefined | null,
    queryKey: string,
    operation: 'eq' | 'gt' | 'gte' | 'lt' | 'lte' = 'eq',
  ) {
    if (value == null) return null

    const queryValue = typeof value === 'string' ? value : value.toString()

    return {
      queryType: 'NUMBER',
      operation,
      queryKey,
      queryValue,
    }
  }

  /**
   * Tạo text filter condition
   * @param value - Text value
   * @param queryKey - Field name
   * @param operation - Operation type ('eq', 'contains', 'in')
   * @returns Filter condition object
   */
  protected createTextFilter(
    value: string,
    queryKey: string,
    operation: 'eq' | 'contains' | 'in' = 'eq',
  ) {
    if (!value) return null

    return {
      queryType: 'TEXT',
      operation,
      queryKey,
      queryValue: value,
    }
  }

  /**
   * Tạo default date range giống RevenueSummaryService.createDefaultDateRange()
   * Từ hôm nay 00:00:00 đến hôm nay 23:59:59
   * @returns Object chứa fromDate và toDate
   */
  protected createDefaultDateRange(): { fromDate: string; toDate: string } {
    // Tạo date range từ đầu ngày hôm nay đến cuối ngày hôm nay
    const fromDate = new Date()
    fromDate.setHours(0, 0, 0, 0)

    const toDate = new Date()
    toDate.setHours(23, 59, 59, 999)

    return {
      fromDate: fromDate.toISOString().slice(0, 19).replace('T', ' '),
      toDate: toDate.toISOString().slice(0, 19).replace('T', ' '),
    }
  }

  /**
   * Tạo header với Bearer token cho authentication
   * @param token - Access token
   * @returns Headers object với Authorization
   */
  protected createAuthHeaders(token: string): Record<string, string> {
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    }
  }

  /**
   * Tạo URL đầy đủ từ path
   * @param path - API path
   * @returns Full URL
   */
  protected createUrl(path: string): string {
    return `${this.baseUrl}${path}`
  }

  /**
   * Tạo OAuth URL từ path
   * @param path - OAuth path
   * @returns Full OAuth URL
   */
  protected createOAuthUrl(path: string): string {
    return `${this.oauthUrl}${path}`
  }

  /**
   * Make HTTP request với parking base URL sử dụng fetch
   * @param url - Request URL
   * @param config - Fetch request config
   * @returns Promise<Response>
   */
  protected async makeRequest(
    url: string,
    config: RequestInit = {},
  ): Promise<Response> {
    try {
      const response = await fetch(url, {
        ...config,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...config.headers,
        },
      })
      return response
    } catch (error) {
      console.error('Parking API request failed:', error)
      throw error
    }
  }

  /**
   * Make authenticated request với auto-retry khi 401
   * @param url - Request URL
   * @param config - Fetch request config
   * @param retryCount - Số lần retry hiện tại
   * @returns Promise<Response>
   */
  protected async makeAuthenticatedRequest(
    url: string,
    config: RequestInit = {},
    retryCount = 0,
  ): Promise<Response> {
    const token = this.storage.getAccessToken()

    if (!token) {
      throw new Error('Parking system chưa được authenticate')
    }

    try {
      const response = await this.makeRequest(url, {
        ...config,
        headers: {
          ...this.createAuthHeaders(token),
          ...config.headers,
          'Content-Type': 'application/json',
        },
      })
      if (response.status === 401) {
        await this.reAuthenticate()
        return this.makeAuthenticatedRequest(url, config, retryCount + 1)
      }
      return response
    } catch (error: any) {
      console.log('errorerrorerror', error)
      // Nếu gặp 401 và chưa retry, thực hiện re-authenticate
      if (error?.status === 401 && retryCount === 0) {
        console.log('🔄 Parking token expired, re-authenticating...')

        // Trigger re-authentication
        await this.reAuthenticate()

        // Retry request với token mới
        return this.makeAuthenticatedRequest(url, config, retryCount + 1)
      }

      // Nếu có lỗi và chưa retry, thử re-authenticate
      if (retryCount === 0) {
        try {
          console.log('🔄 Request failed, attempting re-authentication...')
          await this.reAuthenticate()
          return this.makeAuthenticatedRequest(url, config, retryCount + 1)
        } catch (reAuthError) {
          console.error('❌ Re-authentication failed:', reAuthError)
          throw error // Throw original error
        }
      }
      throw error
    }
  }

  /**
   * Upload file với authentication và auto-retry khi 401
   * @param url - Upload URL
   * @param formData - Form data chứa file
   * @param config - Fetch request config
   * @param retryCount - Số lần retry hiện tại
   * @returns Promise<Response>
   */
  protected async makeAuthenticatedUpload(
    url: string,
    formData: FormData,
    config: RequestInit = {},
    retryCount = 0,
  ): Promise<Response> {
    const token = this.storage.getAccessToken()

    if (!token) {
      throw new Error('Parking system chưa được authenticate')
    }

    try {
      const response = await fetch(url, {
        method: 'PUT',
        body: formData,
        ...config,
        headers: {
          Authorization: `Bearer ${token}`,
          ...config.headers,
          // Không set Content-Type để fetch tự động set boundary cho FormData
        },
      })

      return response
    } catch (error: any) {
      // Nếu gặp 401 và chưa retry, thực hiện re-authenticate
      if (error?.status === 401 && retryCount === 0) {
        console.log('🔄 Upload token expired, re-authenticating...')

        // Trigger re-authentication
        await this.reAuthenticate()

        // Retry upload với token mới
        return this.makeAuthenticatedUpload(
          url,
          formData,
          config,
          retryCount + 1,
        )
      }

      // Nếu có lỗi và chưa retry, thử re-authenticate
      if (retryCount === 0) {
        try {
          console.log('🔄 Upload failed, attempting re-authentication...')
          await this.reAuthenticate()
          return this.makeAuthenticatedUpload(
            url,
            formData,
            config,
            retryCount + 1,
          )
        } catch (reAuthError) {
          console.error('❌ Re-authentication failed:', reAuthError)
          throw error // Throw original error
        }
      }
      throw error
    }
  }

  /**
   * Re-authenticate parking system
   * Gọi event để notify React components update state
   */
  private async reAuthenticate(): Promise<void> {
    try {
      // Sử dụng refresh token thay vì full authentication
      await ParkingAuthService.getInstance().refreshToken()

      // Dispatch custom event để notify React components
      window.dispatchEvent(
        new CustomEvent('parking-token-refreshed', {
          detail: {
            token: this.storage.getAccessToken(),
            timestamp: Date.now(),
          },
        }),
      )

      console.log('✅ Parking re-authentication successful')
    } catch (error) {
      console.error('❌ Parking re-authentication failed:', error)

      // Dispatch event để notify về lỗi re-auth
      window.dispatchEvent(
        new CustomEvent('parking-auth-failed', {
          detail: {
            error:
              error instanceof Error
                ? error.message
                : 'Re-authentication failed',
            timestamp: Date.now(),
          },
        }),
      )

      throw new Error('Parking system re-authentication failed')
    }
  }

  /**
   * Handle lỗi API response với fetch error format
   * @param error - Fetch error object hoặc Response object
   * @throws Formatted error
   */
  protected handleApiError(error: any): never {
    if (error instanceof Response) {
      // Nếu là Response object, tạo error message từ status
      const errorMessage = `HTTP ${error.status}: ${error.statusText}`
      throw new Error(errorMessage)
    }

    if (error instanceof Error) {
      throw error
    }

    if (error.message) {
      throw new Error(error.message)
    }

    throw new Error('Đã xảy ra lỗi không xác định trong parking system')
  }

  /**
   * Handle lỗi API response với fetch error format (async version)
   * @param error - Fetch error object hoặc Response object
   * @param entityType - Loại entity để customize error message
   * @throws Formatted error
   */
  protected async handleApiErrorAsync(
    error: any,
    entityType: 'identity-group' | 'access-key' = 'identity-group',
  ): Promise<never> {
    if (error instanceof Response) {
      const errorText = await error.text()
      let errorMessage = `HTTP ${error.status}: ${error.statusText}`

      try {
        const errorData = JSON.parse(errorText)

        // Xử lý field-specific validation errors
        if (errorData?.fields && Array.isArray(errorData.fields)) {
          for (const field of errorData.fields) {
            // Sử dụng utility function để lấy message lỗi với entity type tùy chỉnh
            errorMessage = getFieldErrorMessage(
              field.name,
              field.errorCode,
              entityType,
            )
            break // Dừng lại sau khi tìm thấy field đầu tiên bị lỗi
          }
        }
        // Nếu không có field-specific error, thử extract errorCode chung
        else if (errorData.error?.errorCode) {
          errorMessage = getSystemErrorMessage(errorData.error.errorCode)
        } else if (errorData.errorCode) {
          errorMessage = getSystemErrorMessage(errorData.errorCode)
        } else if (errorData.message) {
          errorMessage = errorData.message
        }
      } catch {
        // Nếu không parse được JSON, dùng text response
        if (errorText) {
          errorMessage = errorText
        }
      }

      throw new Error(errorMessage)
    }

    if (error instanceof Error) {
      throw error
    }

    if (error.message) {
      throw new Error(error.message)
    }

    throw new Error('Đã xảy ra lỗi không xác định trong parking system')
  }

  /**
   * Get current access token từ storage
   * @returns Access token hoặc null
   */
  protected getAccessToken(): string | null {
    return this.storage.getAccessToken()
  }

  /**
   * Check authentication status
   * @returns boolean
   */
  protected isAuthenticated(): boolean {
    return this.storage.isAuthenticated()
  }
}
