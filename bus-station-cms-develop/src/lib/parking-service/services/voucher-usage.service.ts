import { BaseParkingService } from './base-parking.service'
import type {
  VoucherUsage,
  VoucherUsageComplexFilter,
  VoucherUsageCreateRequest,
  VoucherUsageQueryFilter,
  VoucherUsageSearchParams,
  VoucherUsageSearchRequest,
  VoucherUsageSearchResponse,
  VoucherUsageUpdateRequest,
} from '../types/voucher-usage.types'

/**
 * Service xử lý quản lý voucher usage trong hệ thống parking
 * API endpoint: /discounts/search
 */
export class VoucherUsageService extends BaseParkingService {
  private readonly discountEndpoint = '/discounts'

  /**
   * Tìm kiếm voucher usage
   * @param searchRequest - Criteria tìm kiếm
   * @returns Promise<VoucherUsageSearchResponse>
   */
  public async searchVoucherUsage(
    searchRequest: VoucherUsageSearchRequest,
  ): Promise<VoucherUsageSearchResponse> {
    try {
      console.log('🚀 VoucherUsage Service - Request:', searchRequest)

      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.discountEndpoint}/search`),
        {
          method: 'POST',
          body: JSON.stringify(searchRequest),
        },
      )

      console.log('📡 VoucherUsage Service - Response status:', response.status)

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ VoucherUsage Service - Error response:', errorText)
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('📋 VoucherUsage Service - Response data:', data)

      return data
    } catch (error: any) {
      console.error('💥 VoucherUsage Service - Error:', error)
      this.handleApiError(error)
    }
  }

  /**
   * Tìm kiếm voucher usage với params đơn giản
   * @param params - Search parameters
   * @returns Promise<VoucherUsageSearchResponse>
   */
  public async searchVoucherUsageSimple(
    params: VoucherUsageSearchParams = {},
  ): Promise<VoucherUsageSearchResponse> {
    // Xây dựng search request từ params đơn giản
    const searchRequest = this.buildSearchRequest(params)
    console.log('searchRequest', searchRequest)
    return this.searchVoucherUsage(searchRequest)
  }

  /**
   * Lấy voucher usage theo ID
   * @param id - Voucher usage ID
   * @returns Promise<VoucherUsage>
   */
  public async getVoucherUsageById(id: string): Promise<VoucherUsage> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.discountEndpoint}/${id}`),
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
   * Tạo voucher usage mới
   * @param createRequest - Thông tin tạo voucher usage
   * @returns Promise<VoucherUsage>
   */
  public async createVoucherUsage(
    createRequest: VoucherUsageCreateRequest,
  ): Promise<VoucherUsage> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(this.discountEndpoint),
        {
          method: 'POST',
          body: JSON.stringify(createRequest),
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
   * Áp dụng voucher discount (chạy im lặng trong background)
   * @param voucherCode - Mã voucher
   * @param accessKeyCode - Mã access key
   * @param transactionTargetType - Loại transaction (1 cho exit)
   * @returns Promise<any> - Không throw error, chỉ log
   */
  public async applyVoucherDiscount(
    voucherCode: string,
    accessKeyCode: string,
    transactionTargetType: number = 1,
  ): Promise<any> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(this.discountEndpoint),
        {
          method: 'POST',
          body: JSON.stringify({
            voucherCode,
            accessKeyCode,
            transactionTargetType,
          }),
        },
      )

      if (!response.ok) {
        // Log lỗi nhưng không throw - chạy im lặng
        console.warn(
          '⚠️ Voucher discount apply failed:',
          response.status,
          response.statusText,
        )
        return null
      }

      const result = await response.json()
      console.log('✅ Voucher discount applied successfully:', result)
      return result
    } catch (error: any) {
      // Log lỗi nhưng không throw - chạy im lặng
      console.warn('⚠️ Voucher discount apply error:', error)
      return null
    }
  }

  /**
   * Cập nhật voucher usage
   * @param updateRequest - Thông tin cập nhật
   * @returns Promise<VoucherUsage>
   */
  public async updateVoucherUsage(
    updateRequest: VoucherUsageUpdateRequest,
  ): Promise<VoucherUsage> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.discountEndpoint}/${updateRequest.id}`),
        {
          method: 'PUT',
          body: JSON.stringify(updateRequest),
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
   * Xóa voucher usage
   * @param id - Voucher usage ID
   * @returns Promise<void>
   */
  public async deleteVoucherUsage(id: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.discountEndpoint}/${id}`),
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
   * Xây dựng search request từ params đơn giản
   * @param params - Search parameters
   * @returns VoucherUsageSearchRequest
   */
  public buildSearchRequest(
    params: VoucherUsageSearchParams,
  ): VoucherUsageSearchRequest {
    const {
      pageIndex = 0,
      pageSize = 10,
      searchText = '',
      fromDate,
      toDate,
      sortBy = 'd.created_utc',
      sortOrder = 'desc',
      appliedBy,
      voucherIds, // Thêm voucherIds vào destructuring
      minDiscountAmount,
    } = params

    // Xây dựng filter sử dụng base methods
    const andConditions: Array<any> = []

    // Mặc định lọc các record chưa bị xóa
    const deletedFilter = this.createBooleanFilter(false, 'deleted')
    if (deletedFilter) andConditions.push(deletedFilter)

    // Filter theo keyword tìm kiếm
    if (searchText) {
      const keywordFilter = this.createTextSearchFilter(searchText, [
        { queryKey: 'vt.name' }, // voucher name
        { queryKey: 'vt.code' }, // voucher code
        { queryKey: 'e.plateNumber' }, // plate number
        { queryKey: 'e.accessKey.code' }, // access key code
        { queryKey: 'e.accessKey.name' }, // access key name
        { queryKey: 'e.accessKey.customer.name' }, // customer name
        { queryKey: 'c.name' }, // customer name (direct)
        { queryKey: 'c.code' }, // customer code
        { queryKey: 'c.phoneNumber' }, // customer phone
      ])
      if (keywordFilter) andConditions.push(keywordFilter)
    }

    // Filter theo voucher IDs - bỏ logic cũ
    // if (voucherIds && voucherIds.length > 0) {
    //   const voucherIdsFilter = this.createTextFilter(
    //     voucherIds.join(','),
    //     'vt.id',
    //     'in',
    //   )
    //   if (voucherIdsFilter) andConditions.push(voucherIdsFilter)
    // }

    // Filter theo người áp dụng - bỏ logic cũ
    // if (appliedBy && appliedBy.length > 0) {
    //   const appliedByFilter = this.createTextFilter(
    //     appliedBy.join(','),
    //     'd.created_by',
    //     'in',
    //   )
    //   if (appliedByFilter) andConditions.push(appliedByFilter)
    // }

    // Chuyển đổi array tìm kiếm cũ sang format mới
    const orFilters: Array<VoucherUsageQueryFilter> = [
      {
        queryType: 'TEXT',
        operation: 'contains',
        queryKey: 'vt.name', // voucher name
        queryValue: searchText,
      },
      {
        queryType: 'TEXT',
        operation: 'contains',
        queryKey: 'e.plate_number', // plate number
        queryValue: searchText,
      },
      {
        queryType: 'TEXT',
        operation: 'contains',
        queryKey: 'ak.name', // access key name
        queryValue: searchText,
      },
      {
        queryType: 'TEXT',
        operation: 'contains',
        queryKey: 'd.created_by', // created by
        queryValue: searchText,
      },
    ]

    // Bỏ phần xử lý appliedBy trong orFilters
    // if (appliedBy && appliedBy.length === 1) {
    //   orFilters.push({
    //     queryType: 'TEXT',
    //     operation: 'in',
    //     queryKey: 'd.created_by',
    //     queryValue: appliedBy[0],
    //   })
    // } else if (appliedBy && appliedBy.length > 1) {
    //   orFilters.push({
    //     queryType: 'TEXT',
    //     operation: 'in',
    //     queryKey: 'd.created_by',
    //     queryValue: appliedBy.join(','),
    //   })
    // }

    const andFilters: Array<VoucherUsageComplexFilter> = [
      {
        or: orFilters,
      },
    ]

    // Filter theo ngày
    if (fromDate && toDate) {
      const dateFilter = this.createDateTimeFilter(
        fromDate,
        toDate,
        'd.created_utc',
      )
      if (dateFilter)
        andFilters.push({
          and: [
            {
              or: [dateFilter],
            },
          ],
        })
    }

    if (minDiscountAmount) {
      andFilters.push({
        and: [
          {
            or: [
              {
                queryType: 'NUMBER',
                operation: 'gt',
                queryKey: 'd.amount',
                queryValue: '0',
              },
            ],
          },
        ],
      })
    }

    // Thêm filter theo người áp dụng với queryType: 'TEXT'
    if (appliedBy && appliedBy.length > 0) {
      andFilters.push({
        and: [
          {
            or: [
              {
                queryType: 'TEXT',
                operation: 'in',
                queryKey: 'd.created_by',
                queryValue: appliedBy.join(','),
              },
            ],
          },
        ],
      })
    }

    // Thêm filter theo voucher IDs với queryType: 'GUID'
    if (voucherIds && voucherIds.length > 0) {
      const voucherFilters = voucherIds.map((voucherId) => ({
        queryType: 'GUID',
        operation: 'in',
        queryKey: 'vt.id',
        queryValue: voucherId,
      }))

      andFilters.push({
        and: [
          {
            or: voucherFilters,
          },
        ],
      })
    }

    const filter: VoucherUsageComplexFilter = {
      and: andFilters,
    }

    return {
      queryCriteria: {
        paging: true,
        pageIndex,
        pageSize,
        filter,
        sorts: `${sortBy}=${sortOrder}`,
      },
    }
  }
}

// Singleton instance
export const voucherUsageService = new VoucherUsageService()
