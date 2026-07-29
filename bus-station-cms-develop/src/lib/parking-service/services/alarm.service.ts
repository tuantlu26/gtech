import { BaseParkingService } from './base-parking.service'
import type {
  Alarm,
  AlarmQueryParams,
  AlarmSearchRequest,
  AlarmSearchResponse,
} from '../types/alarm.types'

/**
 * Service class cho quản lý alarms (sự kiện cảnh báo) trong hệ thống parking
 * Extend BaseParkingService để sử dụng authentication và config riêng
 * Sử dụng endpoint /alarms theo API demo
 */
export class AlarmService extends BaseParkingService {
  private static instance: AlarmService | null = null

  /**
   * Singleton pattern để đảm bảo chỉ có một instance
   */
  static getInstance(): AlarmService {
    if (!AlarmService.instance) {
      AlarmService.instance = new AlarmService()
    }
    return AlarmService.instance
  }

  /**
   * Tìm kiếm alarms với phân trang và bộ lọc
   * @param params Query parameters cho filtering và pagination
   * @returns Promise chứa danh sách alarms và thông tin phân trang
   */
  async searchAlarms(
    params: AlarmQueryParams = {},
  ): Promise<AlarmSearchResponse> {
    try {
      // Sử dụng buildSearchRequest method để tạo request
      const searchRequest = this.buildSearchRequest(params)

      const url = this.createUrl('/alarms/search')
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(searchRequest),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to search alarms: ${JSON.stringify(error)}`)
      }

      const rawData = await response.json()

      // Map response để phù hợp với interface AlarmSearchResponse
      return {
        items: rawData.data || rawData.items || [],
        totalItems: rawData.totalCount || rawData.totalItems || 0,
        totalPages:
          rawData.totalPages ||
          Math.ceil((rawData.totalCount || 0) / (params.limit || 10)),
        currentPage:
          rawData.pageIndex !== undefined
            ? rawData.pageIndex + 1
            : params.page || 1, // Convert 0-based to 1-based
        pageSize: rawData.pageSize || params.limit || 10,
      } as AlarmSearchResponse
    } catch (error) {
      throw new Error(
        `Lỗi khi tìm kiếm alarms: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Lấy thông tin chi tiết một alarm theo ID
   * @param alarmId ID của alarm cần lấy thông tin
   * @returns Promise chứa thông tin alarm
   */
  async getAlarmById(alarmId: string): Promise<Alarm> {
    try {
      const url = this.createUrl(`/alarms/${alarmId}`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'GET',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to get alarm: ${JSON.stringify(error)}`)
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy thông tin alarm: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Test service connection
   * @returns Promise chứa test result
   */
  async testService(): Promise<any> {
    try {
      const testParams: AlarmQueryParams = {
        page: 1,
        limit: 1,
      }

      const result = await this.searchAlarms(testParams)
      return {
        success: true,
        message: 'Alarm service connection successful',
        data: result,
      }
    } catch (error) {
      return {
        success: false,
        message: `Alarm service connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      }
    }
  }

  // ===== FILTER BUILDING METHODS =====

  /**
   * Tạo AlarmSearchRequest từ filters đơn giản
   * @param filters - Filter parameters từ UI
   * @returns AlarmSearchRequest
   */
  public buildSearchRequest(filters: {
    page?: number
    limit?: number
    search?: string
    plateNumber?: string
    deviceId?: string
    createdBy?: string
    laneId?: string
    customerGroupId?: string
    customerGroupIds?: Array<string>
    accessKeyGroupId?: string
    vehicleType?: string | number
    fromDate?: string
    toDate?: string
    paging?: boolean
    pageIndex?: number
    pageSize?: number
    isExport?: boolean
    collectionId?: string
    code?: string
  }): AlarmSearchRequest {
    const andConditions: Array<any> = []

    // Mặc định lọc các record chưa bị xóa
    // const deletedFilter = this.createBooleanFilter(false, 'deleted')
    // if (deletedFilter) andConditions.push(deletedFilter)

    // Filter theo search term - tìm kiếm trong nhiều fields
    if (filters.search) {
      const searchFilter = this.createTextSearchFilter(filters.search, [
        { queryKey: 'plateNumber' },
        { queryKey: 'accessKey.name' },
        { queryKey: 'accessKey.code' },
        { queryKey: 'accessKey.customer.name' },
        { queryKey: 'createdBy' },
        { queryKey: 'note' },
      ])
      if (searchFilter) andConditions.push(searchFilter)
    }

    // Filter theo biển số xe
    if (filters.plateNumber) {
      const plateFilter = this.createTextFilter(
        filters.plateNumber,
        'plateNumber',
        'contains',
      )
      if (plateFilter) andConditions.push(plateFilter)
    }

    // Filter theo device ID
    if (filters.deviceId) {
      const deviceFilter = this.createGuidFilter(filters.deviceId, 'device.id')
      if (deviceFilter) andConditions.push(deviceFilter)
    }

    // Filter theo lane ID
    if (filters.laneId) {
      const laneFilter = this.createGuidFilter(
        filters.laneId,
        'device.id',
        'in',
      )
      if (laneFilter) andConditions.push(laneFilter)
    }

    // Filter theo người tạo
    if (filters.createdBy) {
      const createdByFilter = this.createTextFilter(
        filters.createdBy,
        'createdBy',
      )
      if (createdByFilter) andConditions.push(createdByFilter)
    }

    // Filter theo collection ID
    if (filters.collectionId) {
      const collectionFilter = this.createGuidFilter(
        filters.collectionId,
        'accessKey.collectionId',
      )
      if (collectionFilter) andConditions.push(collectionFilter)
    }

    // Filter theo code
    if (filters.code) {
      const codeFilter = this.createTextFilter(filters.code, 'code')
      if (codeFilter) andConditions.push(codeFilter)
    }

    // Filter theo customer group - hỗ trợ multiple selection
    if (filters.customerGroupIds && filters.customerGroupIds.length > 0) {
      const customerGroupFilter = this.createGuidFilter(
        filters.customerGroupIds,
        'accessKey.customer.collectionId',
        'in',
      )
      if (customerGroupFilter) andConditions.push(customerGroupFilter)
    } else if (filters.customerGroupId) {
      // Backward compatibility - single selection
      const customerGroupFilter = this.createGuidFilter(
        filters.customerGroupId,
        'accessKey.customer.collectionId',
        'in',
      )
      if (customerGroupFilter) andConditions.push(customerGroupFilter)
    }

    // Filter theo access key group ID
    if (filters.accessKeyGroupId) {
      const accessKeyGroupFilter = this.createGuidFilter(
        filters.accessKeyGroupId,
        'accessKey.collectionId',
        'in',
      )
      if (accessKeyGroupFilter) andConditions.push(accessKeyGroupFilter)
    }

    // Filter theo loại xe
    if (filters.vehicleType !== undefined && filters.vehicleType !== -1) {
      const vehicleTypeFilter = this.createTextFilter(
        filters.vehicleType.toString(),
        'accessKey.collection.vehicleType',
      )
      if (vehicleTypeFilter) andConditions.push(vehicleTypeFilter)
    }

    // Filter theo khoảng thời gian
    if (filters.fromDate && filters.toDate) {
      const dateFilter = this.createDateTimeFilter(
        filters.fromDate,
        filters.toDate,
        'createdUtc',
      )
      if (dateFilter) andConditions.push(dateFilter)
    }

    // Tạo filter object
    let filterString = ''
    if (andConditions.length > 0) {
      filterString = JSON.stringify({ and: andConditions })
    }

    return {
      paging: filters.isExport ? false : (filters.paging ?? true),
      pageIndex: filters.pageIndex ?? (filters.page || 1) - 1,
      pageSize: filters.pageSize ?? (filters.limit || 10),
      filter: filterString || undefined,
    }
  }

  // ===== ALARM METHODS =====
}
