import type {
  CustomerCollection,
  CustomerCollectionSearchResponse,
} from '@/lib/parking-service/types/customer.types'

// Mock data cho customer groups
const mockCustomerGroups: Array<CustomerCollection> = [
  {
    id: '1',
    name: 'Khách hàng VIP',
    code: 'VIP',
    autoRenewal: 365,
    created_utc: '2024-01-15T08:00:00Z',
    updated_utc: '2024-01-15T08:00:00Z',
  },
  {
    id: '2',
    name: 'Khách hàng thường',
    code: 'REGULAR',
    autoRenewal: 180,
    created_utc: '2024-01-20T08:00:00Z',
    updated_utc: '2024-01-20T08:00:00Z',
  },
  {
    id: '3',
    name: 'Khách hàng VIP Plus',
    code: 'VIP_PLUS',
    parentId: '1',
    autoRenewal: 730,
    created_utc: '2024-02-01T08:00:00Z',
    updated_utc: '2024-02-01T08:00:00Z',
  },
  {
    id: '4',
    name: 'Khách hàng doanh nghiệp',
    code: 'ENTERPRISE',
    autoRenewal: 365,
    created_utc: '2024-02-10T08:00:00Z',
    updated_utc: '2024-02-10T08:00:00Z',
  },
  {
    id: '5',
    name: 'Khách hàng đối tác',
    code: 'PARTNER',
    parentId: '4',
    autoRenewal: 1095,
    created_utc: '2024-02-15T08:00:00Z',
    updated_utc: '2024-02-15T08:00:00Z',
  },
  {
    id: '6',
    name: 'Khách hàng học sinh',
    code: 'STUDENT',
    parentId: '2',
    autoRenewal: 90,
    created_utc: '2024-03-01T08:00:00Z',
    updated_utc: '2024-03-01T08:00:00Z',
  },
]

// Utility functions để simulate API behavior
export const customerGroupsStore = {
  // Lấy danh sách với filtering và pagination
  getCustomerGroups: (params?: {
    page?: number
    limit?: number
    search?: string
    parentId?: string
  }): CustomerCollectionSearchResponse => {
    let filteredData = [...mockCustomerGroups]

    // Filter by search
    if (params?.search) {
      const searchTerm = params.search.toLowerCase()
      filteredData = filteredData.filter((group) =>
        group.name.toLowerCase().includes(searchTerm),
      )
    }

    // Filter by parentId
    if (params?.parentId) {
      filteredData = filteredData.filter(
        (group) => group.parentId === params.parentId,
      )
    }

    // Pagination
    const page = params?.page || 1
    const limit = params?.limit || 10
    const totalCount = filteredData.length
    const pageIndex = page - 1
    const startIndex = pageIndex * limit
    const endIndex = startIndex + limit
    const data = filteredData.slice(startIndex, endIndex)

    return {
      data,
      totalCount,
      pageIndex,
      pageSize: limit,
    }
  },

  // Lấy theo ID
  getCustomerGroupById: (id: string): CustomerCollection | null => {
    return mockCustomerGroups.find((group) => group.id === id) || null
  },

  // Tạo mới (simulate)
  createCustomerGroup: (
    data: Omit<CustomerCollection, 'id' | 'created_utc' | 'updated_utc'>,
  ): CustomerCollection => {
    const newGroup: CustomerCollection = {
      ...data,
      id: String(Date.now()), // Simple ID generation
      created_utc: new Date().toISOString(),
      updated_utc: new Date().toISOString(),
    }

    mockCustomerGroups.push(newGroup)
    return newGroup
  },

  // Cập nhật (simulate)
  updateCustomerGroup: (
    id: string,
    data: Partial<CustomerCollection>,
  ): CustomerCollection | null => {
    const index = mockCustomerGroups.findIndex((group) => group.id === id)
    if (index === -1) return null

    const updated = {
      ...mockCustomerGroups[index],
      ...data,
      updated_utc: new Date().toISOString(),
    }

    mockCustomerGroups[index] = updated
    return updated
  },

  // Xóa (simulate)
  deleteCustomerGroup: (id: string): boolean => {
    const index = mockCustomerGroups.findIndex((group) => group.id === id)
    if (index === -1) return false

    // Check if has children
    const hasChildren = mockCustomerGroups.some(
      (group) => group.parentId === id,
    )
    if (hasChildren) {
      throw new Error('Không thể xóa nhóm khách hàng có nhóm con')
    }

    mockCustomerGroups.splice(index, 1)
    return true
  },

  // Lấy tất cả để làm dropdown
  getAllForSelect: (): Array<CustomerCollection> => {
    return [...mockCustomerGroups]
  },
}
