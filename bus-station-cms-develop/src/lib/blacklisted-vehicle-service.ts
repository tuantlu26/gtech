import { PARKING_CONFIG } from './parking-service/config/constants'
import type {
  BlacklistedVehicle,
  BlacklistedVehicleFilters,
  BlacklistedVehicleResponse,
  BlacklistedVehicleSearchParams,
  CreateBlacklistedVehicleRequest,
  UpdateBlacklistedVehicleRequest
} from '@/types/blacklisted-vehicle.types'

/**
 * Service class để quản lý API calls cho blacklisted vehicles
 * Sử dụng parking config để kết nối với parking API
 */
export class BlacklistedVehicleService {
  private readonly apiBaseUrl = PARKING_CONFIG.API_BASE_URL
  private readonly apiEndpoint = '/blacklisted'

  /**
   * Lấy token từ localStorage
   */
  private getAuthToken(): string | null {
    return localStorage.getItem(PARKING_CONFIG.STORAGE_KEYS.ACCESS_TOKEN)
  }

  /**
   * Tạo authenticated request với parking API
   */
  private async makeAuthenticatedRequest(
    url: string,
    options: RequestInit = {}
  ): Promise<Response> {
    const token = this.getAuthToken()

    if (!token) {
      throw new Error('Chưa có token xác thực')
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    })

    if (response.status === 401) {
      throw new Error('Token hết hạn hoặc không hợp lệ')
    }

    return response
  }

  /**
   * Tìm kiếm danh sách phương tiện bị blacklisted
   * @param filters - Các filter để tìm kiếm
   * @returns Promise chứa danh sách phương tiện blacklisted
   */
  async searchBlacklistedVehicles(
    filters: BlacklistedVehicleFilters
  ): Promise<BlacklistedVehicleResponse> {
    try {
      // Tạo filter conditions
      const filterConditions: Array<any> = [
        // Luôn filter để loại bỏ các record đã bị xóa
        {
          and: [
            {
              queryType: 'BOOLEAN',
              operation: 'eq',
              queryKey: 'deleted',
              queryValue: 'false',
            },
          ],
        },
      ]

      // Chỉ thêm search condition khi có search term
      if (filters.searchTerm && filters.searchTerm.trim()) {
        filterConditions.push({
          or: [
            {
              queryType: 'TEXT',
              operation: 'contains',
              queryKey: 'code',
              queryValue: filters.searchTerm.trim(),
            },
            {
              queryType: 'TEXT',
              operation: 'contains',
              queryKey: 'note',
              queryValue: filters.searchTerm.trim(),
            },
          ],
        })
      }

      // Tạo params theo format của API
      const searchParams: BlacklistedVehicleSearchParams = {
        paging: true,
        pageIndex: filters.pageIndex,
        pageSize: filters.pageSize,
        filter: {
          and: filterConditions,
        },
        sorts: 'updatedUtc=desc;createdUtc=desc',
      }

      // Log search params để debug (chỉ trong development)
      if (import.meta.env.DEV) {
        console.log('🔍 Search params:', JSON.stringify(searchParams, null, 2))
        console.log('📄 Pagination: pageIndex =', searchParams.pageIndex, 'pageSize =', searchParams.pageSize)
      }

      // Gọi API với POST method
      const response = await this.makeAuthenticatedRequest(
        `${this.apiBaseUrl}${this.apiEndpoint}/search`,
        {
          method: 'POST',
          body: JSON.stringify(searchParams),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `API Error: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error searching blacklisted vehicles:', error)
      throw error
    }
  }

  /**
   * Lấy chi tiết một phương tiện blacklisted theo ID
   * @param id - ID của phương tiện
   * @returns Promise chứa thông tin chi tiết phương tiện
   */
  async getBlacklistedVehicleById(id: string): Promise<any> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.apiBaseUrl}${this.apiEndpoint}/${id}`
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `API Error: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching blacklisted vehicle:', error)
      throw error
    }
  }

  /**
   * Tạo mới phương tiện blacklisted
   * @param createData - Dữ liệu tạo mới
   * @returns Promise chứa thông tin phương tiện đã tạo
   */
  async createBlacklistedVehicle(
    createData: CreateBlacklistedVehicleRequest
  ): Promise<BlacklistedVehicle> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.apiBaseUrl}${this.apiEndpoint}`,
        {
          method: 'POST',
          body: JSON.stringify(createData),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `API Error: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error creating blacklisted vehicle:', error)
      throw error
    }
  }

  /**
   * Cập nhật thông tin phương tiện blacklisted
   * @param updateData - Dữ liệu cập nhật
   * @returns Promise chứa thông tin phương tiện đã cập nhật
   */
  async updateBlacklistedVehicle(
    updateData: UpdateBlacklistedVehicleRequest
  ): Promise<BlacklistedVehicle> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.apiBaseUrl}${this.apiEndpoint}/${updateData.id}`,
        {
          method: 'PUT',
          body: JSON.stringify(updateData),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `API Error: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error updating blacklisted vehicle:', error)
      throw error
    }
  }

  /**
   * Xóa phương tiện blacklisted
   * @param id - ID của phương tiện cần xóa
   * @returns Promise void
   */
  async deleteBlacklistedVehicle(id: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.apiBaseUrl}${this.apiEndpoint}/${id}`,
        {
          method: 'DELETE',
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `API Error: ${response.status}`)
      }
    } catch (error) {
      console.error('Error deleting blacklisted vehicle:', error)
      throw error
    }
  }
}

// Export singleton instance
export const blacklistedVehicleService = new BlacklistedVehicleService()