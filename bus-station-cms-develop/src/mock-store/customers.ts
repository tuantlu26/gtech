import type {
  Customer,
  CustomerSearchResponse,
} from '@/lib/parking-service/types/customer.types'

// Mock data cho customers
const mockCustomers: Array<Customer> = [
  {
    id: '1',
    name: 'Nguyễn Văn An',
    code: 'KH001',
    phoneNumber: '0901234567',
    address: '123 Đường ABC, Quận 1, TP.HCM',
    collectionId: '1',
    createdUtc: '2024-01-15T08:30:00Z',
    updatedUtc: '2024-01-15T08:30:00Z',
  },
  {
    id: '2',
    name: 'Trần Thị Bình',
    code: 'KH002',
    phoneNumber: '0902345678',
    address: '456 Đường DEF, Quận 2, TP.HCM',
    collectionId: '2',
    createdUtc: '2024-01-16T09:00:00Z',
    updatedUtc: '2024-01-16T09:00:00Z',
  },
  {
    id: '3',
    name: 'Lê Minh Cường',
    code: 'KH003',
    phoneNumber: '0903456789',
    address: '789 Đường GHI, Quận 3, TP.HCM',
    collectionId: '3',
    createdUtc: '2024-02-01T10:15:00Z',
    updatedUtc: '2024-02-01T10:15:00Z',
  },
  {
    id: '4',
    name: 'Công ty TNHH ABC',
    code: 'KH004',
    phoneNumber: '0904567890',
    address: '101 Đường JKL, Quận 4, TP.HCM',
    collectionId: '4',
    createdUtc: '2024-02-10T11:30:00Z',
    updatedUtc: '2024-02-10T11:30:00Z',
  },
  {
    id: '5',
    name: 'Nguyễn Thị Diệu',
    code: 'KH005',
    phoneNumber: '0905678901',
    address: '202 Đường MNO, Quận 5, TP.HCM',
    collectionId: '5',
    createdUtc: '2024-02-15T14:00:00Z',
    updatedUtc: '2024-02-15T14:00:00Z',
  },
  {
    id: '6',
    name: 'Phạm Văn Em',
    code: 'KH006',
    phoneNumber: '0906789012',
    address: '303 Đường PQR, Quận 6, TP.HCM',
    collectionId: '6',
    createdUtc: '2024-03-01T15:30:00Z',
    updatedUtc: '2024-03-01T15:30:00Z',
  },
  {
    id: '7',
    name: 'Vũ Thị Giang',
    code: 'KH007',
    phoneNumber: '0907890123',
    address: '404 Đường STU, Quận 7, TP.HCM',
    collectionId: '1',
    createdUtc: '2024-03-05T16:00:00Z',
    updatedUtc: '2024-03-05T16:00:00Z',
  },
  {
    id: '8',
    name: 'Hoàng Minh Hạnh',
    code: 'KH008',
    phoneNumber: '0908901234',
    address: '505 Đường VWX, Quận 8, TP.HCM',
    collectionId: '2',
    createdUtc: '2024-03-10T17:15:00Z',
    updatedUtc: '2024-03-10T17:15:00Z',
  },
  {
    id: '9',
    name: 'Đỗ Văn Inh',
    code: 'KH009',
    phoneNumber: '0909012345',
    address: '606 Đường YZ, Quận 9, TP.HCM',
    collectionId: '3',
    createdUtc: '2024-03-15T18:30:00Z',
    updatedUtc: '2024-03-15T18:30:00Z',
  },
  {
    id: '10',
    name: 'Bùi Thị Kim',
    code: 'KH010',
    phoneNumber: '0910123456',
    address: '707 Đường ABC, Quận 10, TP.HCM',
    collectionId: '4',
    createdUtc: '2024-03-20T19:00:00Z',
    updatedUtc: '2024-03-20T19:00:00Z',
  },
]

// Utility functions để simulate API behavior
export const customersStore = {
  // Lấy danh sách với filtering và pagination
  getCustomers: (params?: {
    page?: number
    limit?: number
    search?: string
    customerGroupId?: string
  }): CustomerSearchResponse => {
    let filteredData = [...mockCustomers]

    // Filter by search (tìm theo tên, mã, SĐT)
    if (params?.search) {
      const searchTerm = params.search.toLowerCase()
      filteredData = filteredData.filter(
        (customer) =>
          customer.name.toLowerCase().includes(searchTerm) ||
          customer.code.toLowerCase().includes(searchTerm) ||
          customer.phoneNumber?.toLowerCase().includes(searchTerm) ||
          customer.address?.toLowerCase().includes(searchTerm),
      )
    }

    // Filter by customer group
    if (params?.customerGroupId) {
      filteredData = filteredData.filter(
        (customer) => customer.collectionId === params.customerGroupId,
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
  getCustomerById: (id: string): Customer | null => {
    return mockCustomers.find((customer) => customer.id === id) || null
  },

  // Kiểm tra mã khách hàng tồn tại
  checkCustomerCodeExists: (code: string, excludeId?: string): boolean => {
    return mockCustomers.some(
      (customer) => customer.code === code && customer.id !== excludeId,
    )
  },

  // Tạo mới (simulate)
  createCustomer: (
    data: Omit<Customer, 'id' | 'createdUtc' | 'updatedUtc'>,
  ): Customer => {
    // Check if code already exists
    if (customersStore.checkCustomerCodeExists(data.code)) {
      throw new Error('Mã khách hàng đã tồn tại')
    }

    const newCustomer: Customer = {
      ...data,
      id: String(Date.now()), // Simple ID generation
      createdUtc: new Date().toISOString(),
      updatedUtc: new Date().toISOString(),
    }

    mockCustomers.push(newCustomer)
    return newCustomer
  },

  // Cập nhật (simulate)
  updateCustomer: (id: string, data: Partial<Customer>): Customer | null => {
    const index = mockCustomers.findIndex((customer) => customer.id === id)
    if (index === -1) return null

    // Check if code exists (excluding current record)
    if (data.code && customersStore.checkCustomerCodeExists(data.code, id)) {
      throw new Error('Mã khách hàng đã tồn tại')
    }

    const updated = {
      ...mockCustomers[index],
      ...data,
      updatedUtc: new Date().toISOString(),
    }

    mockCustomers[index] = updated
    return updated
  },

  // Xóa (simulate)
  deleteCustomer: (id: string): boolean => {
    const index = mockCustomers.findIndex((customer) => customer.id === id)
    if (index === -1) return false

    mockCustomers.splice(index, 1)
    return true
  },
}
