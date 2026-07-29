import { BaseParkingService } from './base-parking.service'
import type {
  Entry,
  EntryCreateRequest,
  EntrySearchRequest,
  EntrySearchResponse,
  Exit,
  ExitCreateRequest,
  ExitSearchRequest,
  ExitSearchResponse,
} from '../types'

/**
 * Service xử lý quản lý entries và exits trong hệ thống parking
 */
export class EntryExitService extends BaseParkingService {
  private readonly entryEndpoint = '/entries'
  private readonly exitEndpoint = '/exits'

  // ===== FILTER BUILDING METHODS =====

  /**
   * Tạo EntrySearchRequest từ filters đơn giản
   * @param filters - Filter parameters từ UI
   * @returns EntrySearchRequest
   */
  public buildEntrySearchRequest(filters: {
    keyword?: string
    deviceId?: string
    accessKeyId?: string
    exited?: boolean | string
    fromDate?: string
    toDate?: string
    vehicleType?: string
    customerGroupIds?: Array<string>
    customerGroupId?: string
    accessKeyCollectionId?: string
    createdBy?: string
    pageIndex?: number
    pageSize?: number
  }): EntrySearchRequest {
    const mainConditions: Array<any> = []
    const andConditions: Array<any> = []

    // Filter theo keyword - tìm kiếm trong nhiều fields
    if (filters.keyword) {
      const keywordFilter = this.createTextSearchFilter(filters.keyword, [
        { queryKey: 'plateNumber' },
        { queryKey: 'accessKey.code' },
        { queryKey: 'accessKey.name' },
        { queryKey: 'note' },
      ])
      if (keywordFilter) mainConditions.push(keywordFilter)
    }

    // Filter theo trạng thái exited
    if (filters.exited !== undefined) {
      const exitedFilter = this.createBooleanFilter(filters.exited, 'exited')
      if (exitedFilter) andConditions.push(exitedFilter)
    }

    // Filter theo nhóm định danh
    if (filters.accessKeyCollectionId) {
      const collectionFilter = this.createGuidFilter(
        filters.accessKeyCollectionId,
        'accessKey.collectionId',
        'in',
      )
      if (collectionFilter) andConditions.push(collectionFilter)
    }

    // Filter theo loại xe
    if (filters.vehicleType) {
      const vehicleTypeFilter = this.createTextFilter(
        filters.vehicleType,
        'accessKey.collection.vehicleType',
      )
      if (vehicleTypeFilter) andConditions.push(vehicleTypeFilter)
    }

    // Filter theo nhóm khách hàng
    if (filters.customerGroupIds && filters.customerGroupIds.length > 0) {
      const customerGroupFilter = this.createGuidFilter(
        filters.customerGroupIds,
        'customer.collectionId',
        'in',
      )
      if (customerGroupFilter) andConditions.push(customerGroupFilter)
    } else if (filters.customerGroupId) {
      const customerGroupFilter = this.createGuidFilter(
        filters.customerGroupId,
        'customer.collectionId',
        'in',
      )
      if (customerGroupFilter) andConditions.push(customerGroupFilter)
    }

    // Filter theo device
    if (filters.deviceId) {
      const deviceFilter = this.createGuidFilter(
        filters.deviceId,
        'device.id',
        'in',
      )
      if (deviceFilter) andConditions.push(deviceFilter)
    }

    // Filter theo access key ID
    if (filters.accessKeyId) {
      const accessKeyFilter = this.createGuidFilter(
        filters.accessKeyId,
        'accessKeyId',
        'in',
      )
      if (accessKeyFilter) andConditions.push(accessKeyFilter)
    }

    // Filter theo người tạo
    if (filters.createdBy) {
      const createdByFilter = this.createTextFilter(
        filters.createdBy,
        'createdBy',
        'in',
      )
      if (createdByFilter) andConditions.push(createdByFilter)
    }

    // Filter theo khoảng thời gian
    let fromDate: string
    let toDate: string

    if (filters.fromDate || filters.toDate) {
      fromDate = filters.fromDate || '2020-01-01T00:00:00'
      toDate = filters.toDate || '2030-12-31T23:59:59'
    } else {
      const defaultRange = this.createDefaultDateRange()
      fromDate = defaultRange.fromDate
      toDate = defaultRange.toDate
    }

    const dateFilter = this.createDateTimeFilter(fromDate, toDate, 'createdUtc')
    if (dateFilter) andConditions.push(dateFilter)

    // Combine conditions
    const filterConditions = [...mainConditions]
    if (andConditions.length > 0) {
      filterConditions.push({ and: andConditions })
    }

    // Tạo request body
    return {
      paging: true,
      pageIndex: filters.pageIndex || 0,
      pageSize: filters.pageSize || 10,
      filter: JSON.stringify({
        and: filterConditions,
      }),
      sorts: 'createdUtc=desc',
    }
  }

  // ===== ENTRY METHODS =====

  /**
   * Tìm kiếm entries
   * @param searchRequest - Criteria tìm kiếm
   * @returns Promise<EntrySearchResponse>
   */
  public async searchEntries(
    searchRequest: EntrySearchRequest,
  ): Promise<EntrySearchResponse> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.entryEndpoint}/search`),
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
   * Lấy entry theo ID
   * @param id - Entry ID
   * @returns Promise<Entry>
   */
  public async getEntryById(id: string): Promise<Entry> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.entryEndpoint}/${id}`),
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
   * Tạo entry mới (xe vào)
   * @param entryRequest - Thông tin entry
   * @returns Promise<Entry>
   */
  public async createEntry(entryRequest: EntryCreateRequest): Promise<Entry> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(this.entryEndpoint),
        {
          method: 'POST',
          body: JSON.stringify(entryRequest),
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
   * Xóa entry theo ID
   * @param id - Entry ID
   * @returns Promise<void>
   */
  public async deleteEntry(id: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.entryEndpoint}/${id}`),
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
   * Upload ảnh cho entry
   * @param entryId - Entry ID
   * @param file - File ảnh
   * @param type - Loại ảnh (1: image type)
   * @returns Promise<void>
   */
  public async uploadEntryImage(
    entryId: string,
    file: File,
    type: number,
  ): Promise<void> {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('type', type.toString())

      const response = await this.makeAuthenticatedUpload(
        this.createUrl(`${this.entryEndpoint}/${entryId}/upload/image`),
        formData,
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Cập nhật thông tin entry (chủ yếu dùng cho note)
   * @param entryId - Entry ID
   * @param updates - Object chứa các field cần update
   * @returns Promise<Entry>
   */
  public async updateEntry(
    entryId: string,
    updates: { note?: string },
  ): Promise<Entry> {
    try {
      // Tạo patch operations theo format JSON Patch
      const patchOperations = []

      if (updates.note !== undefined) {
        patchOperations.push({
          op: 'replace',
          path: 'note',
          value: updates.note,
        })
      }

      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.entryEndpoint}/${entryId}`),
        {
          method: 'PATCH',
          body: JSON.stringify(patchOperations),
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

  // ===== EXIT METHODS =====

  /**
   * Tìm kiếm exits
   * @param searchRequest - Criteria tìm kiếm
   * @returns Promise<ExitSearchResponse>
   */
  public async searchExits(
    searchRequest: ExitSearchRequest,
  ): Promise<ExitSearchResponse> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.exitEndpoint}/search`),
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
   * Lấy exit theo ID
   * @param id - Exit ID
   * @returns Promise<Exit>
   */
  public async getExitById(id: string): Promise<Exit> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.exitEndpoint}/${id}`),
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
   * Tạo exit mới (xe ra)
   * @param exitRequest - Thông tin exit
   * @returns Promise<Exit>
   */
  public async createExit(exitRequest: ExitCreateRequest): Promise<Exit> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(this.exitEndpoint),
        {
          method: 'POST',
          body: JSON.stringify(exitRequest),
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
   * Upload ảnh cho exit
   * @param exitId - Exit ID
   * @param file - File ảnh
   * @param type - Loại ảnh (1: image type)
   * @returns Promise<void>
   */
  public async uploadExitImage(
    exitId: string,
    file: File,
    type: number,
  ): Promise<void> {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('type', type.toString())

      const response = await this.makeAuthenticatedUpload(
        this.createUrl(`${this.exitEndpoint}/${exitId}/upload/image`),
        formData,
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
    } catch (error: any) {
      this.handleApiError(error)
    }
  }
}
