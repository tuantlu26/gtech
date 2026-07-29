import { BaseParkingService } from './base-parking.service'
import type {
  AccessKey,
  AccessKeyCollection,
  AccessKeyCollectionSearchRequest,
  AccessKeyCollectionSearchResponse,
  AccessKeyPatchRequest,
  AccessKeySearchRequest,
  AccessKeySearchResponse,
} from '../types'

/**
 * Service xử lý quản lý access key collections và access keys trong hệ thống parking
 * Sử dụng auto re-authenticate mechanism từ BaseParkingService
 */
export class AccessKeyService extends BaseParkingService {
  private readonly collectionEndpoint = '/access-key-collections'
  private readonly accessKeyEndpoint = '/access-keys'

  // ===== FILTER BUILDING METHODS =====

  /**
   * Tạo AccessKeySearchRequest từ filters đơn giản
   * @param filters - Filter parameters từ UI
   * @returns AccessKeySearchRequest
   */
  public buildSearchRequest(filters: {
    page?: number
    limit?: number
    search?: string
    collectionId?: string
    type?: string
    status?: string
    fromDate?: string
    toDate?: string
    paging?: boolean
    pageIndex?: number
    pageSize?: number
    tab?: string
  }): AccessKeySearchRequest {
    const andConditions: Array<any> = []

    // Mặc định lọc các record chưa bị xóa
    const deletedFilter = this.createBooleanFilter(false, 'deleted')
    if (deletedFilter) andConditions.push(deletedFilter)

    // Filter theo search term - tìm kiếm trong nhiều fields
    if (filters.search) {
      const searchFilter = this.createTextSearchFilter(filters.search, [
        { queryKey: 'name' },
        { queryKey: 'code' },
        { queryKey: 'customer.name' },
        { queryKey: 'customer.phoneNumber' },
        { queryKey: 'customer.address' },
      ])
      if (searchFilter) andConditions.push(searchFilter)
    }

    // Filter theo collection ID
    if (filters.collectionId) {
      const collectionFilter = this.createGuidFilter(
        filters.collectionId,
        'collectionId',
        'in',
      )
      if (collectionFilter) andConditions.push(collectionFilter)
    }

    // Filter theo loại
    if (filters.type) {
      const typeFilter = this.createTextFilter(filters.type, 'type')
      if (typeFilter) andConditions.push(typeFilter)
    }

    // Filter theo trạng thái
    if (filters.status) {
      const statusFilter = this.createTextFilter(filters.status, 'status')
      if (statusFilter) andConditions.push(statusFilter)
    }

    // Filter theo tab (assigned/unassigned)
    if (filters.tab === 'assigned') {
      // Đã gán phương tiện: json_array_length(metrics_json) >= 1
      const assignedFilter = this.createNumberFilter(
        1,
        'json_array_length(metrics_json)',
        'gte',
      )
      if (assignedFilter) andConditions.push(assignedFilter)
    } else if (filters.tab === 'unassigned') {
      // Chưa gán phương tiện: json_array_length(COALESCE(metrics_json, '[]'::json)) = 0
      const unassignedFilter = this.createNumberFilter(
        0,
        "json_array_length(COALESCE(metrics_json, '[]'::json))",
        'eq',
      )
      if (unassignedFilter) andConditions.push(unassignedFilter)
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
    let filterObject: any = null
    if (andConditions.length > 0) {
      filterObject = { and: andConditions }
    }

    return {
      paging: filters.paging ?? false,
      pageIndex: filters.pageIndex ?? (filters.page || 1) - 1,
      pageSize: filters.pageSize ?? (filters.limit || 10),
      filter: filterObject,
      sorts: 'updatedUtc=desc',
    }
  }

  // ===== ACCESS KEY COLLECTION METHODS =====

  /**
   * Tìm kiếm access key collections
   * @param searchRequest - Criteria tìm kiếm
   * @returns Promise<AccessKeyCollectionSearchResponse>
   */
  public async searchAccessKeyCollections(
    searchRequest: AccessKeyCollectionSearchRequest,
  ): Promise<AccessKeyCollectionSearchResponse> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.collectionEndpoint}/search`),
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
   * Lấy access key collection theo ID
   * @param id - Access key collection ID
   * @returns Promise<AccessKeyCollection>
   */
  public async getAccessKeyCollectionById(
    id: string,
  ): Promise<AccessKeyCollection> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.collectionEndpoint}/${id}`),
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
   * Tạo access key collection mới
   * @param collection - Thông tin access key collection
   * @returns Promise<AccessKeyCollection>
   */
  public async createAccessKeyCollection(
    collection: AccessKeyCollection,
  ): Promise<AccessKeyCollection> {
    const response = await this.makeAuthenticatedRequest(
      this.createUrl(this.collectionEndpoint),
      {
        method: 'POST',
        body: JSON.stringify(collection),
      },
    )

    if (!response.ok) {
      // Sử dụng handleApiErrorAsync để extract response body chứa errorCode
      await this.handleApiErrorAsync(response, 'identity-group')
    }

    return await response.json()
  }

  /**
   * Cập nhật access key collection
   * @param id - Access key collection ID
   * @param collection - Thông tin access key collection cập nhật
   * @returns Promise<AccessKeyCollection>
   */
  public async updateAccessKeyCollection(
    id: string,
    collection: AccessKeyCollection,
  ): Promise<AccessKeyCollection> {
    const response = await this.makeAuthenticatedRequest(
      this.createUrl(`${this.collectionEndpoint}/${id}`),
      {
        method: 'PUT',
        body: JSON.stringify(collection),
      },
    )

    if (!response.ok) {
      // Sử dụng handleApiErrorAsync để extract response body chứa errorCode
      await this.handleApiErrorAsync(response)
    }

    return await response.json()
  }

  /**
   * Cập nhật một phần access key collection (patch)
   * @param id - Access key collection ID
   * @param operations - Patch operations
   * @returns Promise<void>
   */
  public async patchAccessKeyCollection(
    id: string,
    operations: Array<{ op: string; path: string; value: any }>,
  ): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      this.createUrl(`${this.collectionEndpoint}/${id}`),
      {
        method: 'PATCH',
        body: JSON.stringify(operations),
      },
    )

    if (!response.ok) {
      // Sử dụng handleApiErrorAsync để extract response body chứa errorCode
      await this.handleApiErrorAsync(response, 'identity-group')
    }
  }

  /**
   * Xóa access key collection
   * @param id - Access key collection ID
   * @returns Promise<void>
   */
  public async deleteAccessKeyCollection(id: string): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      this.createUrl(`${this.collectionEndpoint}/${id}`),
      {
        method: 'DELETE',
      },
    )

    if (!response.ok) {
      // Sử dụng handleApiErrorAsync để extract response body chứa errorCode
      await this.handleApiErrorAsync(response, 'identity-group')
    }
  }

  // ===== ACCESS KEY METHODS =====

  /**
   * Tìm kiếm access keys với format giống web demo
   * @param searchRequest - Criteria tìm kiếm
   * @returns Promise<AccessKeySearchResponse>
   */
  public async searchAccessKeys(
    searchRequest: AccessKeySearchRequest,
  ): Promise<AccessKeySearchResponse> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.accessKeyEndpoint}/search`),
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
   * Lấy access key theo ID
   * @param id - Access key ID
   * @returns Promise<AccessKey>
   */
  public async getAccessKeyById(id: string): Promise<AccessKey> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.accessKeyEndpoint}/${id}`),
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
   * Tạo access key mới
   * @param accessKey - Thông tin access key
   * @returns Promise<AccessKey>
   */
  public async createAccessKey(accessKey: AccessKey): Promise<AccessKey> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(this.accessKeyEndpoint),
        {
          method: 'POST',
          body: JSON.stringify(accessKey),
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
   * Cập nhật access key
   * @param id - Access key ID
   * @param accessKey - Thông tin access key cập nhật
   * @returns Promise<AccessKey>
   */
  public async updateAccessKey(
    id: string,
    accessKey: AccessKey,
  ): Promise<AccessKey> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.accessKeyEndpoint}/${id}`),
        {
          method: 'PUT',
          body: JSON.stringify(accessKey),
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
   * Cập nhật một phần access keys (patch) theo format web demo
   * @param patchRequest - Patch request data
   * @returns Promise<void>
   */
  public async patchAccessKeys(
    patchRequest: AccessKeyPatchRequest,
  ): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(this.accessKeyEndpoint), // Sử dụng endpoint /access-keys theo web demo
        {
          method: 'PATCH',
          body: JSON.stringify(patchRequest),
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
   * Xóa access key
   * @param id - Access key ID
   * @returns Promise<void>
   */
  public async deleteAccessKey(id: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.accessKeyEndpoint}/${id}`),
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
   * Lấy danh sách access keys theo collection ID (theo format web demo)
   * @param collectionId - Collection ID để filter
   * @returns Promise<Array<AccessKey>>
   */
  public async getAccessKeysByCollectionId(
    collectionId: string,
  ): Promise<Array<AccessKey>> {
    try {
      // Sử dụng format API giống hệt web demo
      const searchRequest = {
        paging: true,
        pageIndex: 0,
        pageSize: 1000, // Lấy nhiều để hiển thị đầy đủ trong dropdown
        filter: {
          and: [
            {
              and: [
                {
                  queryType: 'GUID',
                  operation: 'in',
                  queryKey: 'collectionId',
                  queryValue: collectionId,
                },
                {
                  queryType: 'TEXT',
                  operation: 'neq',
                  queryKey: 'type',
                  queryValue: 'VEHICLE',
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

      // console.log(
      //   'getAccessKeysByCollectionId request:',
      //   JSON.stringify(searchRequest, null, 2),
      // )

      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.accessKeyEndpoint}/search`),
        {
          method: 'POST',
          body: JSON.stringify(searchRequest),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      // console.log('getAccessKeysByCollectionId response:', result)
      return result.data || []
    } catch (error: any) {
      this.handleApiError(error)
    }
  }
}

// Export singleton instance
export const accessKeyService = new AccessKeyService()
