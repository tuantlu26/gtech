import { BaseService } from './base-service'
import type {
  CreateVoucherDto,
  UpdateVoucherDto,
  Voucher,
  VoucherFormData,
  VouchersQueryParams,
  VouchersResponse,
} from '@/types/voucher.types'

/**
 * Service để quản lý các API calls liên quan đến vouchers
 * Sử dụng API thực từ server
 */
export class VoucherService extends BaseService {
  private voucherApiUrl = 'http://192.168.110.238:5000'

  /**
   * Lấy danh sách vouchers với query parameters
   * @param params Query parameters cho tìm kiếm và phân trang
   * @returns Promise<VouchersResponse>
   */
  async getVouchers(
    params: VouchersQueryParams = {},
  ): Promise<VouchersResponse> {
    try {
      // Chuyển đổi params sang format API
      const apiParams = this.buildSearchParams(params)

      // Debug: Log request params
      console.log('🚀 ===== API Request Params:', apiParams)

      const response = await this.makeAuthenticatedRequest(
        `${this.voucherApiUrl}/voucher-types/search`,
        {
          method: 'POST',
          body: JSON.stringify(apiParams),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Không thể tải danh sách vouchers')
      }

      const data = await response.json()

      // Debug: Log raw API response
      const transformedData = this.transformVouchersResponse(data)

      return transformedData
    } catch (error: any) {
      console.error('Error fetching vouchers:', error)
      throw new Error(this.handleApiError(error))
    }
  }

  /**
   * Lấy thông tin chi tiết một voucher
   * @param id ID của voucher
   * @returns Promise<Voucher>
   */
  async getVoucher(id: string): Promise<Voucher> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.voucherApiUrl}/voucher-types/${id}`,
        {
          method: 'GET',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || `Không tìm thấy voucher với ID: ${id}`)
      }

      const data = await response.json()
      return this.transformVoucher(data)
    } catch (error: any) {
      console.error('Error fetching voucher:', error)
      throw new Error(this.handleApiError(error))
    }
  }

  /**
   * Tạo mới một voucher
   * @param data Dữ liệu tạo voucher
   * @returns Promise<Voucher>
   */
  async createVoucher(data: CreateVoucherDto): Promise<Voucher> {
    try {
      // Validate dữ liệu đầu vào
      this.validateVoucherData(data)

      const response = await this.makeAuthenticatedRequest(
        `${this.voucherApiUrl}/voucher-types`,
        {
          method: 'POST',
          body: JSON.stringify(this.transformCreateVoucherData(data)),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Không thể tạo voucher')
      }

      const responseData = await response.json()
      return this.transformVoucher(responseData)
    } catch (error: any) {
      console.error('Error creating voucher:', error)
      throw new Error(this.handleApiError(error))
    }
  }

  /**
   * Cập nhật một voucher
   * @param id ID của voucher
   * @param data Dữ liệu cập nhật
   * @returns Promise<Voucher>
   */
  async updateVoucher(id: string, data: UpdateVoucherDto): Promise<Voucher> {
    try {
      // Validate dữ liệu đầu vào
      this.validateVoucherData(data)

      const response = await this.makeAuthenticatedRequest(
        `${this.voucherApiUrl}/voucher-types/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(this.transformUpdateVoucherData(data)),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          error.message || `Không thể cập nhật voucher với ID: ${id}`,
        )
      }

      const responseData = await response.json()
      return this.transformVoucher(responseData)
    } catch (error: any) {
      console.error('Error updating voucher:', error)
      throw new Error(this.handleApiError(error))
    }
  }

  /**
   * Xóa một voucher
   * @param id ID của voucher
   * @returns Promise<void>
   */
  async deleteVoucher(id: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.voucherApiUrl}/voucher-types/${id}`,
        {
          method: 'DELETE',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || `Không thể xóa voucher với ID: ${id}`)
      }
    } catch (error: any) {
      console.error('Error deleting voucher:', error)
      throw new Error(this.handleApiError(error))
    }
  }

  /**
   * Bật/tắt trạng thái voucher
   * @param id ID của voucher
   * @returns Promise<Voucher>
   */
  async toggleVoucherStatus(id: string): Promise<Voucher> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.voucherApiUrl}/voucher-types/${id}/toggle-status`,
        {
          method: 'PUT',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          error.message ||
            `Không thể thay đổi trạng thái voucher với ID: ${id}`,
        )
      }

      const responseData = await response.json()
      return this.transformVoucher(responseData)
    } catch (error: any) {
      console.error('Error toggling voucher status:', error)
      throw new Error(this.handleApiError(error))
    }
  }

  /**
   * Chuyển đổi VouchersQueryParams sang format API search
   * @param params Query parameters
   * @returns API search params
   */
  private buildSearchParams(params: VouchersQueryParams) {
    const page = params.page || 1
    const limit = params.limit || 10

    // Xây dựng filter object
    const filter: any = {}

    if (params.search) {
      filter.name = params.search
    }

    if (params.type) {
      filter.type = params.type
    }

    if (params.discountType) {
      filter.discountType = params.discountType
    }

    if (params.identityGroupId) {
      filter.identityGroupId = params.identityGroupId
    }

    if (params.isActive !== undefined) {
      filter.isActive = params.isActive
    }

    return {
      paging: true,
      pageIndex: page - 1, // API sử dụng zero-based index
      pageSize: limit,
      filter: Object.keys(filter).length > 0 ? filter : null,
      sorts: 'updatedUtc=desc;createdUtc=desc',
    }
  }

  /**
   * Chuyển đổi response từ API sang VouchersResponse
   * @param apiResponse Response từ API
   * @returns VouchersResponse
   */
  private transformVouchersResponse(apiResponse: any): VouchersResponse {
    console.log('🚀 ===== Transform Input:', apiResponse)

    // Thử nhiều cách để lấy items từ response
    let items = []
    let totalCount = 0
    let pageIndex = 0
    let pageSize = 10

    // Kiểm tra các cách khác nhau mà API có thể trả về data
    if (apiResponse.items) {
      items = apiResponse.items
      totalCount = apiResponse.totalCount || 0
      pageIndex = apiResponse.pageIndex || 0
      pageSize = apiResponse.pageSize || 10
    } else if (apiResponse.data && Array.isArray(apiResponse.data)) {
      items = apiResponse.data
      totalCount =
        apiResponse.total || apiResponse.totalCount || apiResponse.data.length
      pageIndex = apiResponse.page || apiResponse.pageIndex || 0
      pageSize = apiResponse.limit || apiResponse.pageSize || 10
    } else if (apiResponse.result && Array.isArray(apiResponse.result)) {
      items = apiResponse.result
      totalCount =
        apiResponse.totalCount || apiResponse.total || apiResponse.result.length
      pageIndex = apiResponse.pageIndex || apiResponse.page || 0
      pageSize = apiResponse.pageSize || apiResponse.limit || 10
    } else if (Array.isArray(apiResponse)) {
      // Trường hợp API trả về direct array
      items = apiResponse
      totalCount = apiResponse.length
      pageIndex = 0
      pageSize = apiResponse.length
    } else {
      console.warn('🚀 ===== Unknown API response structure:', apiResponse)
      items = []
      totalCount = 0
      pageIndex = 0
      pageSize = 10
    }

    console.log('🚀 ===== Extracted items:', items.length)
    console.log('🚀 ===== Total count:', totalCount)

    const transformedVouchers = items.map((item: any) =>
      this.transformVoucher(item),
    )
    console.log('🚀 ===== Transformed vouchers:', transformedVouchers.length)

    return {
      vouchers: transformedVouchers,
      total: totalCount,
      page: pageIndex + 1, // Chuyển về 1-based index
      limit: pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
    }
  }

  /**
   * Chuyển đổi voucher data từ API sang Voucher interface
   * @param apiVoucher Voucher data từ API
   * @returns Voucher
   */
  private transformVoucher(apiVoucher: any): Voucher {
    const transformed = {
      id: apiVoucher.id || apiVoucher.voucherTypeId,
      name: apiVoucher.name || apiVoucher.voucherTypeName,
      enabled: apiVoucher.enabled !== undefined ? apiVoucher.enabled : true,
      attributes: apiVoucher.attributes || [],
      createdUtc:
        apiVoucher.createdAt ||
        apiVoucher.createdUtc ||
        new Date().toISOString(),
      updatedUtc:
        apiVoucher.updatedAt ||
        apiVoucher.updatedUtc ||
        new Date().toISOString(),
    }

    return transformed
  }

  /**
   * Chuyển đổi CreateVoucherDto sang format API với attributes
   * @param data CreateVoucherDto
   * @returns API create data
   */
  private transformCreateVoucherData(data: CreateVoucherDto) {
    return {
      name: data.name,
      enabled: data.enabled,
      attributes: data.attributes,
    }
  }

  /**
   * Chuyển đổi VoucherFormData sang CreateVoucherDto với attributes
   * @param formData VoucherFormData từ form
   * @returns CreateVoucherDto
   */
  public transformFormDataToCreateDto(
    formData: VoucherFormData,
  ): CreateVoucherDto {
    const attributes = []

    // Thêm discount amount hoặc time dựa vào discountType
    if (formData.discountType === 'cash') {
      attributes.push({ code: 'cash', value: formData.discountAmount || 0 })
    } else {
      attributes.push({ code: 'time', value: formData.discountAmount || 0 })
    }

    // Thêm thời gian sử dụng trong ngày
    attributes.push(
      { code: 'to_time_of_day', value: (formData.toTime || '23:59') + ':59' },
      {
        code: 'from_time_of_day',
        value: (formData.fromTime || '00:00') + ':00',
      },
    )

    // Thêm thời gian hạn sử dụng
    attributes.push(
      {
        code: 'to_date',
        value: formData.toDate
          ? new Date(formData.toDate).toISOString()
          : new Date().toISOString(),
      },
      {
        code: 'from_date',
        value: formData.fromDate
          ? new Date(formData.fromDate).toISOString()
          : new Date().toISOString(),
      },
    )

    // Thêm nhóm định danh (array)
    attributes.push({
      code: 'collection_ids',
      value: JSON.stringify(formData.identityGroupIds),
    })

    // Thêm quantity nếu là NON_REUSEABLE
    if (formData.type === 'NON_REUSEABLE' && formData.quantity) {
      attributes.push({ code: 'quantity', value: formData.quantity })
    }

    // Thêm type
    attributes.push({ code: 'type', value: formData.type })

    return {
      name: formData.name,
      enabled: true,
      attributes,
    }
  }

  /**
   * Chuyển đổi Voucher sang VoucherFormData để edit form
   * @param voucher Voucher
   * @returns VoucherFormData
   */
  public transformVoucherToFormData(voucher: Voucher): VoucherFormData {
    // Lấy giá trị từ attributes
    const getAttribute = (code: string): string => {
      const attr = voucher.attributes.find((a) => a.code === code)
      return attr ? String(attr.value) : ''
    }

    // Parse collection_ids từ JSON string
    const collectionIds = getAttribute('collection_ids')
    let identityGroupIds: Array<string> = []
    try {
      const parsed = JSON.parse(collectionIds)
      identityGroupIds = Array.isArray(parsed) ? parsed : []
    } catch (e) {
      console.warn('Failed to parse collection_ids:', collectionIds)
    }

    // Parse dates và xử lý format
    const fromDate = getAttribute('from_date')
    const toDate = getAttribute('to_date')

    // Xác định discount type và amount - kiểm tra attribute tồn tại thay vì kiểm tra empty string
    const cashAttr = voucher.attributes.find((a) => a.code === 'cash')
    const timeAttr = voucher.attributes.find((a) => a.code === 'time')

    const discountType: 'cash' | 'time' = cashAttr ? 'cash' : 'time'
    const discountAmount = Number(cashAttr?.value || timeAttr?.value) || 0

    // Parse time và remove seconds
    const fromTimeRaw = getAttribute('from_time_of_day')
    const toTimeRaw = getAttribute('to_time_of_day')
    const fromTime = fromTimeRaw ? fromTimeRaw.substring(0, 5) : '00:00'
    const toTime = toTimeRaw ? toTimeRaw.substring(0, 5) : '23:59'

    return {
      name: voucher.name,
      type: getAttribute('type') as 'REUSEABLE' | 'NON_REUSEABLE',
      discountType: discountType,
      discountAmount,
      quantity: Number(getAttribute('quantity')) || undefined,
      identityGroupIds,
      fromDate: fromDate || '', // Giữ nguyên full ISO datetime
      toDate: toDate || '', // Giữ nguyên full ISO datetime
      fromTime,
      toTime,
    }
  }

  /**
   * Chuyển đổi UpdateVoucherDto sang format API
   * @param data UpdateVoucherDto
   * @returns API update data
   */
  private transformUpdateVoucherData(data: UpdateVoucherDto) {
    const updateData: any = {}

    if (data.name !== undefined) updateData.name = data.name
    if (data.enabled !== undefined) updateData.enabled = data.enabled
    if (data.attributes !== undefined) updateData.attributes = data.attributes

    return updateData
  }

  /**
   * Validate dữ liệu voucher
   * @param data Dữ liệu cần validate
   */
  private validateVoucherData(data: CreateVoucherDto | UpdateVoucherDto): void {
    if ('name' in data && (!data.name || data.name.trim().length === 0)) {
      throw new Error('Tên voucher không được để trống')
    }

    if ('attributes' in data && data.attributes) {
      // Validate attributes array
      const cashAttr = data.attributes.find((attr) => attr.code === 'cash')
      if (cashAttr && Number(cashAttr.value) < 0) {
        throw new Error('Số tiền giảm giá phải lớn hơn hoặc bằng 0')
      }

      const fromDateAttr = data.attributes.find(
        (attr) => attr.code === 'from_date',
      )
      const toDateAttr = data.attributes.find((attr) => attr.code === 'to_date')

      if (fromDateAttr && toDateAttr) {
        const fromDate = new Date(String(fromDateAttr.value))
        const toDate = new Date(String(toDateAttr.value))
        if (fromDate > toDate) {
          throw new Error('Ngày bắt đầu phải nhỏ hơn ngày kết thúc')
        }
      }

      const fromTimeAttr = data.attributes.find(
        (attr) => attr.code === 'from_time_of_day',
      )
      const toTimeAttr = data.attributes.find(
        (attr) => attr.code === 'to_time_of_day',
      )

      if (fromTimeAttr && toTimeAttr) {
        if (String(fromTimeAttr.value) > String(toTimeAttr.value)) {
          throw new Error('Giờ bắt đầu phải nhỏ hơn giờ kết thúc')
        }
      }
    }
  }
}

// Export một instance singleton
export const voucherService = new VoucherService()
