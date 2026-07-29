import { BaseParkingService } from './base-parking.service'
import type {
  Voucher,
  VoucherAttribute,
  VoucherCreateRequest,
  VoucherSearchRequest,
  VoucherSearchResponse,
  VoucherUpdateRequest,
} from '../types'

/**
 * Service xử lý quản lý vouchers trong hệ thống parking
 */
export class VoucherService extends BaseParkingService {
  private readonly voucherEndpoint = '/voucher-types'

  // ===== FILTER BUILDING METHODS =====

  /**
   * Tạo VoucherSearchRequest từ filters đơn giản
   * @param filters - Filter parameters từ UI
   * @returns VoucherSearchRequest
   */
  public buildSearchRequest(filters: {
    page?: number
    limit?: number
    search?: string
    voucherType?: string
    status?: string
    fromDate?: string
    toDate?: string
    paging?: boolean
    pageIndex?: number
    pageSize?: number
  }): VoucherSearchRequest {
    const andConditions: Array<any> = []

    // Mặc định lọc các record chưa bị xóa
    const deletedFilter = this.createBooleanFilter(false, 'deleted')
    if (deletedFilter) andConditions.push(deletedFilter)

    // Filter theo search term - tìm kiếm trong nhiều fields
    if (filters.search) {
      const searchFilter = this.createTextSearchFilter(filters.search, [
        { queryKey: 'name' },
        { queryKey: 'code' },
        { queryKey: 'description' },
      ])
      if (searchFilter) andConditions.push(searchFilter)
    }

    // Filter theo loại voucher
    if (filters.voucherType) {
      const typeFilter = this.createTextFilter(filters.voucherType, 'type')
      if (typeFilter) andConditions.push(typeFilter)
    }

    // Filter theo trạng thái
    if (filters.status) {
      const statusFilter = this.createTextFilter(filters.status, 'status')
      if (statusFilter) andConditions.push(statusFilter)
    }

    // Filter theo khoảng thời gian
    if (filters.fromDate && filters.toDate) {
      const dateFilter = this.createDateTimeFilter(
        filters.fromDate,
        filters.toDate,
        'validFrom',
      )
      if (dateFilter) andConditions.push(dateFilter)
    }

    // Tạo filter object
    let filterString = ''
    if (andConditions.length > 0) {
      filterString = JSON.stringify({ and: andConditions })
    }

    return {
      paging: filters.paging ?? false,
      pageIndex: filters.pageIndex ?? (filters.page || 1) - 1,
      pageSize: filters.pageSize ?? (filters.limit || 10),
      filter: filterString || null,
      sorts: 'updatedUtc=desc;createdUtc=desc',
    }
  }

  // ===== VOUCHER METHODS =====

  /**
   * Tìm kiếm vouchers
   * @param searchRequest - Criteria tìm kiếm
   * @returns Promise<VoucherSearchResponse>
   */
  public async searchVouchers(
    searchRequest: VoucherSearchRequest,
  ): Promise<VoucherSearchResponse> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.voucherEndpoint}/search`),
        {
          method: 'POST',
          body: JSON.stringify(searchRequest),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Lấy voucher theo ID
   * @param id - Voucher ID
   * @returns Promise<Voucher>
   */
  public async getVoucherById(id: string): Promise<Voucher> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.voucherEndpoint}/${id}`),
        {
          method: 'GET',
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Tạo voucher mới
   * @param voucherRequest - Thông tin voucher
   * @returns Promise<Voucher>
   */
  public async createVoucher(
    voucherRequest: VoucherCreateRequest,
  ): Promise<Voucher> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(this.voucherEndpoint),
        {
          method: 'POST',
          body: JSON.stringify(voucherRequest),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Cập nhật voucher
   * @param id - Voucher ID
   * @param voucherRequest - Thông tin voucher cập nhật
   * @returns Promise<Voucher>
   */
  public async updateVoucher(
    id: string,
    voucherRequest: VoucherUpdateRequest,
  ): Promise<Voucher> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.voucherEndpoint}/${id}`),
        {
          method: 'PUT',
          body: JSON.stringify(voucherRequest),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Xóa voucher
   * @param id - Voucher ID
   * @returns Promise<void>
   */
  public async deleteVoucher(id: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.voucherEndpoint}/${id}`),
        {
          method: 'DELETE',
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Bật/tắt trạng thái voucher
   * @param id - Voucher ID
   * @param enabled - Trạng thái enabled mới
   * @returns Promise<Voucher>
   */
  public async toggleVoucherStatus(
    id: string,
    enabled: boolean,
  ): Promise<Voucher> {
    try {
      // Tạo body theo JSON Patch format
      const patchBody = [
        {
          op: 'replace',
          path: 'enabled',
          value: enabled,
        },
      ]

      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.voucherEndpoint}/${id}`),
        {
          method: 'PATCH',
          body: JSON.stringify(patchBody),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Lấy tất cả voucher types không phân trang (dùng cho dropdown filter)
   * @returns Promise<Voucher[]>
   */
  public async getAllVoucherTypes(): Promise<Array<Voucher>> {
    try {
      // Tạo search request không phân trang theo đúng format API
      const searchRequest = {
        paging: false,
        filter: null,
        sorts: 'updatedUtc=desc;createdUtc=desc',
      }

      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.voucherEndpoint}/search`),
        {
          method: 'POST',
          body: JSON.stringify(searchRequest),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()

      // Lấy items từ response - API trả về trong field 'data'
      const voucherTypes = data.data || data.items || []

      return Array.isArray(voucherTypes) ? voucherTypes : []
    } catch (error: any) {
      console.error(
        'Error fetching all voucher types from parking service:',
        error,
      )
      this.handleApiError(error)
    }
  }

  /**
   * Lấy danh sách users không phân trang (dùng cho dropdown filter)
   * @returns Promise<Array<User>>
   */
  public async getAllUsers(): Promise<Array<any>> {
    try {
      // Tạo search request không phân trang theo đúng format API
      const searchRequest = {
        paging: false,
        filter: null,
      }

      const response = await this.makeAuthenticatedRequest(
        this.createUrl('/users/search'),
        {
          method: 'POST',
          body: JSON.stringify(searchRequest),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()

      // Lấy items từ response - API có thể trả về trong field 'data' hoặc 'items'
      const users = data.data || data.items || []

      return Array.isArray(users) ? users : []
    } catch (error: any) {
      console.error('Error fetching all users from parking service:', error)
      this.handleApiError(error)
    }
  }

  // ===== UTILITY METHODS =====

  /**
   * Validate voucher data
   * @param data - Voucher data to validate
   */
  public validateVoucherData(
    data: VoucherCreateRequest | VoucherUpdateRequest,
  ): void {
    if (!data.name || data.name.trim().length === 0) {
      throw new Error('Tên voucher không được để trống')
    }

    if (data.attributes) {
      // Validate attributes array
      const cashAttr = data.attributes.find(
        (attr: VoucherAttribute) => attr.code === 'cash',
      )
      if (cashAttr && Number(cashAttr.value) < 0) {
        throw new Error('Số tiền giảm giá phải lớn hơn hoặc bằng 0')
      }

      const fromDateAttr = data.attributes.find(
        (attr: VoucherAttribute) => attr.code === 'from_date',
      )
      const toDateAttr = data.attributes.find(
        (attr: VoucherAttribute) => attr.code === 'to_date',
      )

      if (fromDateAttr && toDateAttr) {
        const fromDate = new Date(String(fromDateAttr.value))
        const toDate = new Date(String(toDateAttr.value))
        if (fromDate > toDate) {
          throw new Error('Ngày bắt đầu phải nhỏ hơn ngày kết thúc')
        }
      }

      const fromTimeAttr = data.attributes.find(
        (attr: VoucherAttribute) => attr.code === 'from_time_of_day',
      )
      const toTimeAttr = data.attributes.find(
        (attr: VoucherAttribute) => attr.code === 'to_time_of_day',
      )

      if (fromTimeAttr && toTimeAttr) {
        if (String(fromTimeAttr.value) > String(toTimeAttr.value)) {
          throw new Error('Giờ bắt đầu phải nhỏ hơn giờ kết thúc')
        }
      }
    }
  }

  /**
   * Test service connection
   * @returns Promise<boolean>
   */
  public async testService(): Promise<boolean> {
    try {
      const searchRequest = {
        paging: true,
        pageIndex: 0,
        pageSize: 1,
        filter: null,
        sorts: 'updatedUtc=desc',
      }

      await this.searchVouchers(searchRequest)
      return true
    } catch (error) {
      console.error('VoucherService test failed:', error)
      return false
    }
  }
}

// Export singleton instance
export const voucherService = new VoucherService()
