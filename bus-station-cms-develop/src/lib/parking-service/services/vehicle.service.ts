import {
  VehicleStatus,
  VehicleStatusNumericValues,
} from '../types/vehicle.types'
import { BaseParkingService } from './base-parking.service'
import type {
  CreateVehicleRequest,
  UpdateVehicleRequest,
  Vehicle,
  VehicleBatchUpdateRequest,
  VehicleFilterForm,
  VehicleQueryParams,
  VehicleSearchRequest,
  VehicleSearchResponse,
} from '../types/vehicle.types'

/**
 * Service class cho quản lý vehicles (xe cộ) trong hệ thống parking
 * Extend BaseParkingService để sử dụng authentication và config riêng
 * Sử dụng endpoint /access-keys/search theo API demo
 */
export class VehicleService extends BaseParkingService {
  private static instance: VehicleService | null = null

  /**
   * Singleton pattern để đảm bảo chỉ có một instance
   */
  static getInstance(): VehicleService {
    if (!VehicleService.instance) {
      VehicleService.instance = new VehicleService()
    }
    return VehicleService.instance
  }

  constructor() {
    super()
  }

  // ===== FILTER BUILDING METHODS =====

  /**
   * Tạo VehicleSearchRequest từ filters đơn giản
   * @param filters - Filter parameters từ UI
   * @returns VehicleSearchRequest
   */
  public buildSearchRequest(filters: {
    page?: number
    limit?: number
    search?: string
    keyword?: string
    searchTerm?: string
    licensePlate?: string
    vehicleType?: string
    status?: string
    customerId?: string
    collectionId?: string
    customerGroupId?: string
    customerGroupIds?: Array<string>
    fromDate?: string
    toDate?: string
    activateFrom?: string
    activateTo?: string
    expiryFrom?: string
    expiryTo?: string
    updatedFrom?: string
    updatedTo?: string
    paging?: boolean
    pageIndex?: number
    pageSize?: number
  }): VehicleSearchRequest {
    const andConditions: Array<any> = []

    // Base conditions - lọc chỉ lấy type VEHICLE và chưa bị xóa
    andConditions.push({
      queryType: 'TEXT',
      operation: 'eq',
      queryKey: 'type',
      queryValue: 'VEHICLE',
    })
    andConditions.push({
      queryType: 'BOOLEAN',
      operation: 'eq',
      queryKey: 'deleted',
      queryValue: 'false',
    })

    // Search filter - thêm trực tiếp vào array conditions
    const searchTerm = filters.search || filters.keyword || filters.searchTerm
    if (searchTerm) {
      // Tạo individual conditions cho mỗi field thay vì nested 'or'
      andConditions.push({
        or: [
          {
            queryType: 'TEXT',
            operation: 'contains',
            queryKey: 'name',
            queryValue: searchTerm,
          },
          {
            queryType: 'TEXT',
            operation: 'contains',
            queryKey: 'code',
            queryValue: searchTerm,
          },
          {
            queryType: 'TEXT',
            operation: 'contains',
            queryKey: 'note',
            queryValue: searchTerm,
          },
        ],
      })
    }

    // Filter theo biển số xe
    if (filters.licensePlate) {
      andConditions.push({
        queryType: 'TEXT',
        operation: 'contains',
        queryKey: 'code',
        queryValue: filters.licensePlate,
      })
    }

    // Filter theo loại xe
    if (filters.vehicleType) {
      andConditions.push({
        queryType: 'TEXT',
        operation: 'eq',
        queryKey: "collection_json ->> 'VehicleType'",
        queryValue: filters.vehicleType.toUpperCase(),
      })
    }

    // Filter theo trạng thái
    if (filters.status) {
      andConditions.push({
        queryType: 'TEXT',
        operation: 'eq',
        queryKey: 'status',
        queryValue: filters.status,
      })
    }

    // Filter theo customer
    if (filters.customerId) {
      andConditions.push({
        queryType: 'GUID',
        operation: 'eq',
        queryKey: 'customerId',
        queryValue: filters.customerId,
      })
    }

    // Filter theo collection - sử dụng 'in' operation cho multiple values
    if (filters.collectionId) {
      const collectionIds = Array.isArray(filters.collectionId)
        ? filters.collectionId
        : filters.collectionId.split(',').filter(Boolean)

      const collectionFilter = this.createGuidFilter(
        collectionIds,
        'collectionId',
        'in',
      )
      if (collectionFilter) andConditions.push(collectionFilter)
    }

    // Filter theo customer group (single)
    if (filters.customerGroupId) {
      andConditions.push({
        queryType: 'TEXT',
        operation: 'eq',
        queryKey: 'customerGroupId',
        queryValue: filters.customerGroupId,
      })
    }

    // Filter theo customer groups (multiple) - sử dụng customer_json query key
    if (filters.customerGroupIds && filters.customerGroupIds.length > 0) {
      const customerGroupsFilter = this.createTextFilter(
        filters.customerGroupIds.join(','),
        "customer_json ->> 'CollectionId'",
        'in',
      )
      if (customerGroupsFilter) andConditions.push(customerGroupsFilter)
    }

    // Date filters
    if (filters.fromDate && filters.toDate) {
      andConditions.push({
        queryType: 'DATETIME',
        operation: 'between',
        queryKey: 'expiredUtc',
        queryValue: `[${this.formatDateForApi(filters.fromDate)}, ${this.formatDateForApi(filters.toDate)}]`,
      })
    }

    // Activate date filters - xử lý riêng lẻ từng trường hợp
    if (filters.activateFrom && filters.activateTo) {
      andConditions.push({
        queryType: 'DATETIME',
        operation: 'between',
        queryKey: 'activateUtc',
        queryValue: `[${this.formatDateForApi(filters.activateFrom)}, ${this.formatDateForApi(filters.activateTo)}]`,
      })
    } else if (filters.activateFrom) {
      andConditions.push({
        queryType: 'DATETIME',
        operation: 'gte',
        queryKey: 'activateUtc',
        queryValue: this.formatDateForApi(filters.activateFrom),
      })
    } else if (filters.activateTo) {
      andConditions.push({
        queryType: 'DATETIME',
        operation: 'lte',
        queryKey: 'activateUtc',
        queryValue: this.formatDateForApi(filters.activateTo),
      })
    }

    // Expiry date filters - xử lý riêng lẻ từng trường hợp
    if (filters.expiryFrom && filters.expiryTo) {
      andConditions.push({
        queryType: 'DATETIME',
        operation: 'between',
        queryKey: 'expiredUtc',
        queryValue: `[${this.formatDateForApi(filters.expiryFrom)}, ${this.formatDateForApi(filters.expiryTo)}]`,
      })
    } else if (filters.expiryFrom) {
      andConditions.push({
        queryType: 'DATETIME',
        operation: 'gte',
        queryKey: 'expiredUtc',
        queryValue: this.formatDateForApi(filters.expiryFrom),
      })
    } else if (filters.expiryTo) {
      andConditions.push({
        queryType: 'DATETIME',
        operation: 'lte',
        queryKey: 'expiredUtc',
        queryValue: this.formatDateForApi(filters.expiryTo),
      })
    }

    // Updated date filters
    if (filters.updatedFrom && filters.updatedTo) {
      andConditions.push({
        queryType: 'DATETIME',
        operation: 'between',
        queryKey: 'updatedUtc',
        queryValue: `[${this.formatDateForApi(filters.updatedFrom)}, ${this.formatDateForApi(filters.updatedTo)}]`,
      })
    } else if (filters.updatedFrom) {
      andConditions.push({
        queryType: 'DATETIME',
        operation: 'gte',
        queryKey: 'updatedUtc',
        queryValue: this.formatDateForApi(filters.updatedFrom),
      })
    } else if (filters.updatedTo) {
      andConditions.push({
        queryType: 'DATETIME',
        operation: 'lte',
        queryKey: 'updatedUtc',
        queryValue: this.formatDateForApi(filters.updatedTo),
      })
    }

    // Tạo filter object với cấu trúc flat
    const filterObject = {
      and: [
        {
          and: andConditions,
        },
      ],
    }

    // Xây dựng request
    const request: VehicleSearchRequest = {
      paging: filters.paging ?? true,
      pageIndex: filters.pageIndex || (filters.page ? filters.page - 1 : 0),
      pageSize: filters.pageSize || filters.limit || 10,
      filter: filterObject,
      sorts: 'updatedUtc=desc',
    }

    return request
  }

  /**
   * Helper function để format date cho API (YYYY-MM-DD HH:mm:ss)
   * @deprecated Sử dụng formatDateForApi từ BaseParkingService
   */
  protected formatDateForApi(isoString: string): string {
    return super.formatDateForApi(isoString)
  }

  /**
   * Lấy danh sách vehicles với phân trang và bộ lọc
   * @param params Query parameters cho filtering và pagination
   * @returns Promise chứa danh sách vehicles và thông tin phân trang
   */
  async getVehicles(
    params: VehicleQueryParams = {},
  ): Promise<VehicleSearchResponse> {
    try {
      console.log('params', params)
      // Sử dụng buildSearchRequest để tạo request thay vì tự format filter
      const requestBody = this.buildSearchRequest(params)
      console.log('requestBody', requestBody)
      const url = this.createUrl('/access-keys/search')
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to get vehicles: ${JSON.stringify(error)}`)
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy danh sách vehicles: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Lấy thông tin chi tiết một vehicle theo ID
   * @param vehicleId ID của vehicle cần lấy thông tin
   * @returns Promise chứa thông tin vehicle
   */
  async getVehicleById(vehicleId: string): Promise<Vehicle> {
    try {
      const url = this.createUrl(`/access-keys/${vehicleId}`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'GET',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to get vehicle: ${JSON.stringify(error)}`)
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy thông tin vehicle: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Tìm vehicle theo biển số xe
   * @param licensePlate Biển số xe cần tìm
   * @returns Promise chứa thông tin vehicle
   */
  async getVehicleByLicensePlate(
    licensePlate: string,
  ): Promise<Vehicle | null> {
    try {
      const response = await this.getVehicles({
        licensePlate,
        limit: 1,
      })

      return response.data.length > 0 ? response.data[0] : null
    } catch (error) {
      throw new Error(
        `Lỗi khi tìm vehicle theo biển số: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Tạo vehicle mới
   * @param vehicleData Dữ liệu vehicle cần tạo
   * @returns Promise chứa thông tin vehicle vừa tạo
   */
  async createVehicle(vehicleData: CreateVehicleRequest): Promise<Vehicle> {
    try {
      const url = this.createUrl('/access-keys')
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(vehicleData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to create vehicle: ${JSON.stringify(error)}`)
      }

      return response.json()
    } catch (error) {
      // Parse lỗi từ API response để trả về message phù hợp
      const errorMessage = this.parseCreateVehicleError(error)
      throw new Error(errorMessage)
    }
  }

  /**
   * Parse lỗi từ API response khi tạo vehicle
   * @param error Lỗi từ API
   * @returns Message lỗi phù hợp
   */
  private parseCreateVehicleError(error: any): string {
    try {
      // Nếu error là Error object và có message chứa JSON
      if (
        error instanceof Error &&
        error.message.includes('Failed to create vehicle:')
      ) {
        const jsonStart = error.message.indexOf('{')
        if (jsonStart !== -1) {
          const jsonStr = error.message.substring(jsonStart)
          const errorData = JSON.parse(jsonStr)

          // Kiểm tra structure của error response
          if (errorData.fields && Array.isArray(errorData.fields)) {
            // Tìm field có lỗi duplicate Code
            const duplicateCodeError = errorData.fields.find(
              (field: any) =>
                field.name === 'Code' &&
                field.errorCode === 'ERROR.ENTITY.VALIDATION.FIELD_DUPLICATED',
            )

            if (duplicateCodeError) {
              return 'Biển số xe trùng lặp'
            }

            // Có thể thêm các trường hợp lỗi khác
            const duplicateNameError = errorData.fields.find(
              (field: any) =>
                field.name === 'Name' &&
                field.errorCode === 'ERROR.ENTITY.VALIDATION.FIELD_DUPLICATED',
            )

            if (duplicateNameError) {
              return 'Tên xe trùng lặp'
            }
          }

          // Trả về message chung nếu có message từ API
          if (errorData.message) {
            return `Lỗi từ API: ${errorData.message}`
          }
        }
      }

      // Fallback message
      return `Lỗi khi tạo vehicle: ${error instanceof Error ? error.message : 'Unknown error'}`
    } catch (parseError) {
      // Nếu không parse được JSON, trả về lỗi gốc
      return `Lỗi khi tạo vehicle: ${error instanceof Error ? error.message : 'Unknown error'}`
    }
  }

  /**
   * Cập nhật thông tin vehicle
   * @param vehicleId ID của vehicle cần cập nhật
   * @param updateData Dữ liệu cần cập nhật
   * @returns Promise chứa thông tin vehicle sau khi cập nhật
   */
  async updateVehicle(
    vehicleId: string,
    updateData: UpdateVehicleRequest,
  ): Promise<Vehicle> {
    try {
      const url = this.createUrl(`/access-keys/${vehicleId}`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'PUT',
        body: JSON.stringify(updateData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to update vehicle: ${JSON.stringify(error)}`)
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi cập nhật vehicle: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Xóa vehicle (soft delete)
   * @param vehicleId ID của vehicle cần xóa
   * @returns Promise
   */
  async deleteVehicle(vehicleId: string): Promise<void> {
    try {
      const url = this.createUrl(`/access-keys/${vehicleId}`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to delete vehicle: ${JSON.stringify(error)}`)
      }
    } catch (error) {
      throw new Error(
        `Lỗi khi xóa vehicle: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Batch update vehicles với JSON Patch format
   * @param request JSON Patch batch update request
   * @returns Promise chứa response
   */
  async batchUpdateVehicles(request: VehicleBatchUpdateRequest): Promise<any> {
    try {
      const url = this.createUrl('/access-keys')
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'PATCH',
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Failed to batch update vehicles: ${JSON.stringify(error)}`,
        )
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi batch update vehicles: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Kích hoạt vehicle với JSON Patch format
   * @param vehicleId ID của vehicle cần kích hoạt
   * @returns Promise chứa response
   */
  async activateVehicle(vehicleId: string): Promise<any> {
    try {
      const request: VehicleBatchUpdateRequest = {
        ids: [vehicleId],
        jsonPatchDocument: [
          {
            op: 'replace',
            path: 'status',
            value: VehicleStatusNumericValues[VehicleStatus.IN_USE], // 1
          },
        ],
      }
      return await this.batchUpdateVehicles(request)
    } catch (error) {
      throw new Error(
        `Lỗi khi kích hoạt vehicle: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Vô hiệu hóa vehicle với JSON Patch format
   * @param vehicleId ID của vehicle cần vô hiệu hóa
   * @returns Promise chứa response
   */
  async deactivateVehicle(vehicleId: string): Promise<any> {
    try {
      const request: VehicleBatchUpdateRequest = {
        ids: [vehicleId],
        jsonPatchDocument: [
          {
            op: 'replace',
            path: 'status',
            value: VehicleStatusNumericValues[VehicleStatus.LOCKED], // 0
          },
        ],
      }
      return await this.batchUpdateVehicles(request)
    } catch (error) {
      throw new Error(
        `Lỗi khi vô hiệu hóa vehicle: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Lấy danh sách vehicles sắp hết hạn
   * @param daysAhead Số ngày trước khi hết hạn (default: 30)
   * @returns Promise chứa danh sách vehicles sắp hết hạn
   */
  async getExpiringVehicles(daysAhead: number = 30): Promise<Array<Vehicle>> {
    try {
      const now = new Date()
      const futureDate = new Date(
        now.getTime() + daysAhead * 24 * 60 * 60 * 1000,
      )

      const response = await this.getVehicles({
        expiryFrom: now.toISOString(),
        expiryTo: futureDate.toISOString(),
        status: VehicleStatus.IN_USE,
      })

      return response.data
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy danh sách vehicles sắp hết hạn: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Lấy danh sách vehicles đã hết hạn
   * @returns Promise chứa danh sách vehicles đã hết hạn
   */
  async getExpiredVehicles(): Promise<Array<Vehicle>> {
    try {
      const now = new Date()

      const response = await this.getVehicles({
        expiryTo: now.toISOString(),
        status: VehicleStatus.IN_USE,
      })

      return response.data
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy danh sách vehicles đã hết hạn: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Test endpoint để kiểm tra service hoạt động
   * @returns Promise<any>
   */
  async testService(): Promise<any> {
    try {
      // Test với một request đơn giản
      return await this.getVehicles({ limit: 1 })
    } catch (error) {
      throw new Error(
        `Lỗi khi test service: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Lấy vehicles theo status cụ thể (cho tabs)
   * @param status Trạng thái cần lọc
   * @param params Query parameters khác
   * @returns Promise chứa danh sách vehicles
   */
  async getVehiclesByStatus(
    status: VehicleStatus,
    params: VehicleQueryParams = {},
  ): Promise<VehicleSearchResponse> {
    return this.getVehicles({
      ...params,
      status,
    })
  }

  /**
   * Lấy danh sách vehicles với filter form theo web demo API
   * @param filters Filter form values
   * @returns Promise chứa danh sách vehicles
   */
  async getVehiclesWithFilters(
    filters: VehicleFilterForm,
  ): Promise<VehicleSearchResponse> {
    try {
      // Sử dụng buildSearchRequest để tạo request thay vì tự format filter
      // Chuyển đổi VehicleFilterForm sang VehicleQueryParams
      const queryParams = {
        search: filters.keyword,
        vehicleType: filters.vehicleType,
        collectionId: Array.isArray(filters.collectionId)
          ? filters.collectionId.join(',')
          : filters.collectionId,
        customerGroupIds: filters.customerGroupIds,
        status: filters.status,
        activateFrom: filters.activateFrom,
        activateTo: filters.activateTo,
        expiryFrom: filters.expiryFrom,
        expiryTo: filters.expiryTo,
        updatedFrom: filters.updatedFrom,
        updatedTo: filters.updatedTo,
        pageIndex: filters.pageIndex || 0,
        pageSize: filters.pageSize || 10,
        paging: true,
      }

      const requestBody = this.buildSearchRequest(queryParams)

      const url = this.createUrl('/access-keys/search')
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to get vehicles: ${JSON.stringify(error)}`)
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy danh sách vehicles: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Lấy vehicles theo loại xe (theo format API web demo)
   */
  async getVehiclesByType(
    vehicleType: 'CAR' | 'MOTORBIKE' | 'BIKE',
    params: { pageIndex?: number; pageSize?: number } = {},
  ): Promise<VehicleSearchResponse> {
    try {
      // Sử dụng buildSearchRequest để tạo request thay vì tự format filter
      const requestBody = this.buildSearchRequest({
        vehicleType,
        pageIndex: params.pageIndex || 0,
        pageSize: params.pageSize || 10,
        paging: true,
      })

      const url = this.createUrl('/access-keys/search')
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Failed to get vehicles by type: ${JSON.stringify(error)}`,
        )
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy vehicles theo loại: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Lấy danh sách vehicles sắp hết hạn (dưới 7 ngày)
   */
  async getExpiringVehiclesAdvanced(): Promise<VehicleSearchResponse> {
    try {
      const now = new Date()
      const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

      const nowFormatted = this.formatDateForApi(now.toISOString())
      const in7DaysFormatted = this.formatDateForApi(in7Days.toISOString())

      // Sử dụng buildSearchRequest để tạo request thay vì tự format filter
      const requestBody = this.buildSearchRequest({
        expiryFrom: nowFormatted,
        expiryTo: in7DaysFormatted,
        pageIndex: 0,
        pageSize: 10,
        paging: true,
      })

      const url = this.createUrl('/access-keys/search')
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Failed to get expiring vehicles: ${JSON.stringify(error)}`,
        )
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy vehicles sắp hết hạn: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Lấy danh sách vehicles đã hết hạn
   */
  async getExpiredVehiclesAdvanced(): Promise<VehicleSearchResponse> {
    try {
      const now = new Date()
      const epochDate = new Date('1970-01-01')

      const nowFormatted = this.formatDateForApi(now.toISOString())
      const epochFormatted = this.formatDateForApi(epochDate.toISOString())

      // Sử dụng buildSearchRequest để tạo request thay vì tự format filter
      const requestBody = this.buildSearchRequest({
        expiryFrom: epochFormatted,
        expiryTo: nowFormatted,
        pageIndex: 0,
        pageSize: 10,
        paging: true,
      })

      const url = this.createUrl('/access-keys/search')
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Failed to get expired vehicles: ${JSON.stringify(error)}`,
        )
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy vehicles đã hết hạn: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Lấy danh sách vehicles chưa hoạt động (ngày hoạt động > hiện tại)
   */
  async getInactiveVehiclesAdvanced(): Promise<VehicleSearchResponse> {
    try {
      const now = new Date()
      const epochDate = new Date('1970-01-01')

      const nowFormatted = this.formatDateForApi(now.toISOString())
      const epochFormatted = this.formatDateForApi(epochDate.toISOString())

      // Sử dụng buildSearchRequest để tạo request thay vì tự format filter
      // Lưu ý: logic này phức tạp hơn nên vẫn giữ custom filter
      const requestBody: VehicleSearchRequest = {
        paging: true,
        pageIndex: 0,
        pageSize: 10,
        filter: {
          and: [
            {
              and: [
                {
                  queryType: 'DATETIME',
                  operation: 'between',
                  queryKey: 'expiredUtc',
                  queryValue: `[${epochFormatted}, ${nowFormatted}]`,
                },
                {
                  queryType: 'TEXT',
                  operation: 'eq',
                  queryKey: 'type',
                  queryValue: 'VEHICLE',
                },
                {
                  queryType: 'DATETIME',
                  operation: 'gte',
                  queryKey: 'activateUtc',
                  queryValue: nowFormatted,
                },
                {
                  queryType: 'BOOLEAN',
                  operation: 'eq',
                  queryKey: 'deleted',
                  queryValue: 'false',
                },
              ],
            },
          ],
        },
        sorts: 'updatedUtc=desc',
      }

      const url = this.createUrl('/access-keys/search')
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Failed to get inactive vehicles: ${JSON.stringify(error)}`,
        )
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy vehicles chưa hoạt động: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Kiểm tra xem có vehicles nào thuộc collection cụ thể hay không
   * Được sử dụng để kiểm tra trước khi xoá identity classification
   * @param collectionId ID của collection cần kiểm tra
   * @returns Promise chứa số lượng vehicles thuộc collection
   */
  async checkVehiclesByCollectionId(
    collectionId: string,
  ): Promise<{ hasVehicles: boolean; vehicleCount: number }> {
    try {
      // Tạo request body giống như API mẫu
      const requestBody = {
        paging: true,
        pageIndex: 0,
        pageSize: 1, // Chỉ cần kiểm tra có hay không, không cần lấy nhiều
        filter: {
          and: [
            {
              and: [
                {
                  queryType: 'TEXT',
                  operation: 'eq',
                  queryKey: 'type',
                  queryValue: 'VEHICLE',
                },
                {
                  queryType: 'BOOLEAN',
                  operation: 'eq',
                  queryKey: 'deleted',
                  queryValue: false,
                },
                {
                  queryType: 'GUID',
                  operation: 'in',
                  queryKey: 'collectionId',
                  queryValue: collectionId,
                },
              ],
            },
          ],
        },
        sorts: 'updatedUtc=desc',
      }

      const url = this.createUrl('/access-keys/search')
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to check vehicles: ${JSON.stringify(error)}`)
      }

      const result = await response.json()
      const vehicleCount = result.totalCount || 0
      const hasVehicles = vehicleCount > 0

      return {
        hasVehicles,
        vehicleCount,
      }
    } catch (error) {
      throw new Error(
        `Lỗi khi kiểm tra vehicles thuộc collection: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }
}

// Export singleton instance
export const vehicleService = VehicleService.getInstance()
