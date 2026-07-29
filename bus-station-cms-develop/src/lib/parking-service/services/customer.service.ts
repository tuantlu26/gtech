import { BaseParkingService } from './base-parking.service'
import type {
  Customer,
  CustomerCollection,
  CustomerCollectionSearchResponse,
  CustomerSearchRequest,
  CustomerSearchResponse,
} from '../types'

/**
 * Service xử lý quản lý customer collections và customers trong hệ thống parking
 * Sử dụng singleton pattern và authenticated requests
 */
export class CustomerService extends BaseParkingService {
  private static instance: CustomerService | null = null
  private readonly collectionEndpoint = '/customer-collections'
  private readonly customerEndpoint = '/customers'

  /**
   * Singleton pattern để đảm bảo chỉ có một instance
   */
  static getInstance(): CustomerService {
    if (!CustomerService.instance) {
      CustomerService.instance = new CustomerService()
    }
    return CustomerService.instance
  }

  // ===== CUSTOMER COLLECTION METHODS (Customer Groups) =====

  /**
   * Lấy danh sách customer collections với pagination theo format web demo
   * @param params - Query parameters
   * @returns Promise<CustomerCollectionSearchResponse>
   */
  async getCustomerGroups(params?: {
    page?: number
    limit?: number
    search?: string
    parentId?: string
  }): Promise<CustomerCollectionSearchResponse> {
    try {
      // Sử dụng buildCustomerGroupSearchRequest để tạo request
      const searchRequest = this.buildCustomerGroupSearchRequest(params || {})

      const url = this.createUrl(`${this.collectionEndpoint}/search`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(searchRequest),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Failed to get customer groups: ${JSON.stringify(error)}`,
        )
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy danh sách nhóm khách hàng: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Lấy customer collection theo ID
   * @param id - Customer collection ID
   * @returns Promise<CustomerCollection>
   */
  async getCustomerGroupById(id: string): Promise<CustomerCollection> {
    try {
      const url = this.createUrl(`${this.collectionEndpoint}/${id}`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'GET',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Failed to get customer group: ${JSON.stringify(error)}`,
        )
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy thông tin nhóm khách hàng: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Tạo customer collection mới
   * @param collection - Thông tin customer collection
   * @returns Promise<CustomerCollection>
   */
  async createCustomerGroup(
    collection: CustomerCollection,
  ): Promise<CustomerCollection> {
    try {
      const url = this.createUrl(this.collectionEndpoint)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(collection),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Failed to create customer group: ${JSON.stringify(error)}`,
        )
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi tạo nhóm khách hàng: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Cập nhật customer collection
   * @param id - Customer collection ID
   * @param collection - Thông tin customer collection cập nhật
   * @returns Promise<CustomerCollection>
   */
  async updateCustomerGroup(
    id: string,
    collection: CustomerCollection,
  ): Promise<CustomerCollection> {
    try {
      const url = this.createUrl(`${this.collectionEndpoint}/${id}`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'PUT',
        body: JSON.stringify(collection),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Failed to update customer group: ${JSON.stringify(error)}`,
        )
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi cập nhật nhóm khách hàng: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Xóa customer collection
   * @param id - Customer collection ID
   * @returns Promise<void>
   */
  async deleteCustomerGroup(id: string): Promise<void> {
    try {
      const url = this.createUrl(`${this.collectionEndpoint}/${id}`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Failed to delete customer group: ${JSON.stringify(error)}`,
        )
      }
    } catch (error) {
      throw new Error(
        `Lỗi khi xóa nhóm khách hàng: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Lấy tất cả customer collections cho dropdown select theo format web demo
   * @returns Promise<Array<CustomerCollection>>
   */
  async getAllCustomerGroupsForSelect(): Promise<Array<CustomerCollection>> {
    try {
      // Sử dụng buildCustomerGroupSearchRequest để tạo request
      const searchRequest = this.buildCustomerGroupSearchRequest({
        search: '', // Empty search để lấy tất cả
        paging: false,
        pageIndex: 1,
        pageSize: 1000, // Large number to get all
      })

      const url = this.createUrl(`${this.collectionEndpoint}/search`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(searchRequest),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Failed to get customer groups for select: ${JSON.stringify(error)}`,
        )
      }

      const result: CustomerCollectionSearchResponse = await response.json()
      return result.data
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy danh sách nhóm khách hàng cho select: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  // ===== FILTER BUILDING METHODS =====

  /**
   * Tạo CustomerGroupSearchRequest từ filters đơn giản
   * @param filters - Filter parameters từ UI
   * @returns CustomerGroupSearchRequest
   */
  public buildCustomerGroupSearchRequest(filters: {
    page?: number
    limit?: number
    search?: string
    parentId?: string
    paging?: boolean
    pageIndex?: number
    pageSize?: number
  }) {
    const andConditions: Array<any> = []

    // Mặc định lọc các record chưa bị xóa
    const deletedFilter = this.createBooleanFilter(false, 'cc.deleted')
    if (deletedFilter) andConditions.push(deletedFilter)

    // Filter search theo name và code
    if (filters.search) {
      const searchFilter = {
        or: [
          {
            queryType: 'TEXT',
            operation: 'contains',
            queryKey: 'cc.name',
            queryValue: filters.search,
          },
          {
            queryType: 'TEXT',
            operation: 'contains',
            queryKey: 'cc.code',
            queryValue: filters.search,
          },
        ],
      }
      andConditions.push(searchFilter)
    }

    // Thêm filter parent nếu có
    if (filters.parentId) {
      andConditions.push({
        queryType: 'TEXT',
        operation: 'eq',
        queryKey: 'cc.parentId',
        queryValue: filters.parentId,
      })
    }

    return {
      paging: filters.paging ?? false,
      filter: {
        and: andConditions,
      },
      sorts: 'cc.created_utc=desc',
      pageIndex: filters.pageIndex ?? (filters.page || 1),
      pageSize: filters.pageSize ?? (filters.limit || 1),
    }
  }

  /**
   * Tạo CustomerSearchRequest từ filters đơn giản
   * @param filters - Filter parameters từ UI
   * @returns CustomerSearchRequest
   */
  public buildSearchRequest(filters: {
    page?: number
    limit?: number
    search?: string
    customerGroupId?: string
    customerGroupIds?: Array<string>
    fromDate?: string
    toDate?: string
    paging?: boolean
    pageIndex?: number
    pageSize?: number
  }): CustomerSearchRequest {
    const andConditions: Array<any> = []

    // Mặc định lọc các record chưa bị xóa
    const deletedFilter = this.createBooleanFilter(false, 'deleted')
    if (deletedFilter) andConditions.push(deletedFilter)

    // Filter theo search term - tìm kiếm trong nhiều fields
    if (filters.search) {
      const searchFilter = this.createTextSearchFilter(filters.search, [
        { queryKey: 'name' },
        { queryKey: 'code' },
        { queryKey: 'phoneNumber' },
        { queryKey: 'address' },
      ])
      if (searchFilter) andConditions.push(searchFilter)
    }

    // Filter theo single customer group ID (backward compatibility)
    if (filters.customerGroupId) {
      const groupFilter = this.createGuidFilter(
        filters.customerGroupId,
        'collectionId',
        'eq',
      )
      if (groupFilter) andConditions.push(groupFilter)
    }

    // Filter theo multiple customer group IDs
    if (filters.customerGroupIds && filters.customerGroupIds.length > 0) {
      const groupFilter = this.createGuidFilter(
        filters.customerGroupIds,
        'collectionId',
        'in',
      )
      if (groupFilter) andConditions.push(groupFilter)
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
      paging: filters.paging ?? false,
      pageIndex: filters.pageIndex ?? (filters.page || 1) - 1,
      pageSize: filters.pageSize ?? (filters.limit || 10),
      filter: filterString || undefined,
      sorts: 'createdUtc=desc;updatedUtc=desc',
    }
  }

  // ===== CUSTOMER METHODS =====

  /**
   * Lấy danh sách customers với pagination
   * @param params - Query parameters
   * @returns Promise<CustomerSearchResponse>
   */
  async getCustomers(params?: {
    page?: number
    limit?: number
    search?: string
    paging?: boolean
    customerGroupId?: string
    customerGroupIds?: Array<string>
  }): Promise<CustomerSearchResponse> {
    try {
      // Sử dụng buildSearchRequest method để tạo request
      const searchRequest = this.buildSearchRequest(params || {})

      const url = this.createUrl(`${this.customerEndpoint}/search`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(searchRequest),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to get customers: ${JSON.stringify(error)}`)
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy danh sách khách hàng: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Lấy customer theo ID
   * @param id - Customer ID
   * @returns Promise<Customer>
   */
  async getCustomerById(id: string): Promise<Customer> {
    try {
      const url = this.createUrl(`${this.customerEndpoint}/${id}`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'GET',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to get customer: ${JSON.stringify(error)}`)
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy thông tin khách hàng: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Tạo customer mới
   * @param customer - Thông tin customer
   * @returns Promise<Customer>
   */
  async createCustomer(customer: Customer): Promise<Customer> {
    try {
      const url = this.createUrl(this.customerEndpoint)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(customer),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to create customer: ${JSON.stringify(error)}`)
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi tạo khách hàng: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Cập nhật customer
   * @param id - Customer ID
   * @param customer - Thông tin customer cập nhật
   * @returns Promise<Customer>
   */
  async updateCustomer(id: string, customer: Customer): Promise<Customer> {
    try {
      const url = this.createUrl(`${this.customerEndpoint}/${id}`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'PUT',
        body: JSON.stringify(customer),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to update customer: ${JSON.stringify(error)}`)
      }

      return response.json()
    } catch (error) {
      throw new Error(
        `Lỗi khi cập nhật khách hàng: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Xóa customer
   * @param id - Customer ID
   * @returns Promise<void>
   */
  async deleteCustomer(id: string): Promise<void> {
    try {
      const url = this.createUrl(`${this.customerEndpoint}/${id}`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to delete customer: ${JSON.stringify(error)}`)
      }
    } catch (error) {
      throw new Error(
        `Lỗi khi xóa khách hàng: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  /**
   * Kiểm tra mã customer đã tồn tại
   * @param code - Mã customer cần kiểm tra
   * @param excludeId - ID customer được loại trừ khỏi kiểm tra (dùng cho update)
   * @returns Promise<boolean>
   */
  async checkCustomerCodeExists(
    code: string,
    excludeId?: string,
  ): Promise<boolean> {
    try {
      const searchRequest: CustomerSearchRequest = {
        paging: true,
        pageIndex: 0,
        pageSize: 1,
        filter: {
          and: [
            {
              field: 'code',
              operator: 'eq',
              value: code,
            },
          ],
        },
      }

      // Nếu có excludeId thì loại trừ record đó khỏi kết quả tìm kiếm
      if (excludeId) {
        searchRequest.filter = {
          and: [
            ...searchRequest.filter.and,
            {
              field: 'id',
              operator: 'ne',
              value: excludeId,
            },
          ],
        }
      }

      const url = this.createUrl(`${this.customerEndpoint}/search`)
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(searchRequest),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(
          `Failed to check customer code: ${JSON.stringify(error)}`,
        )
      }

      const result: CustomerSearchResponse = await response.json()
      return result.totalCount > 0
    } catch (error) {
      throw new Error(
        `Lỗi khi kiểm tra mã khách hàng: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }
}

// Export singleton instance
export const customerService = CustomerService.getInstance()
