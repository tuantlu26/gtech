import { BaseService } from './base-service'
import type { CategoryType, DeviceItem } from '@/mock-store/types'

// Demo data cho các thiết bị
const defaultDevices: Array<DeviceItem> = [
  // Cửa ra vào
  {
    id: 'D001',
    name: 'Cửa chính sảnh',
    areaId: 'main-hall',
    categoryType: 'door',
    status: 'active',
    location: 'Sảnh chính',
    lastUpdate: '2024-01-15',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'D002',
    name: 'Cửa phòng bảo vệ',
    areaId: 'security-room',
    categoryType: 'door',
    status: 'maintenance',
    location: 'Phòng bảo vệ',
    lastUpdate: '2024-01-14',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-14T00:00:00Z',
  },
  {
    id: 'D003',
    name: 'Cửa tầng 2',
    areaId: 'floor-2',
    categoryType: 'door',
    status: 'active',
    location: 'Tầng 2',
    lastUpdate: '2024-01-15',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'D004',
    name: 'Cửa khu bảo trì',
    areaId: 'maintenance-area',
    categoryType: 'door',
    status: 'inactive',
    location: 'Khu bảo trì',
    lastUpdate: '2024-01-13',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-13T00:00:00Z',
  },

  // Thang máy
  {
    id: 'E001',
    name: 'Thang máy chính',
    areaId: 'main-hall',
    categoryType: 'elevator',
    status: 'active',
    location: 'Sảnh chính',
    lastUpdate: '2024-01-15',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'E002',
    name: 'Thang máy tầng 2',
    areaId: 'floor-2',
    categoryType: 'elevator',
    status: 'maintenance',
    location: 'Tầng 2',
    lastUpdate: '2024-01-14',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-14T00:00:00Z',
  },

  // Camera
  {
    id: 'C001',
    name: 'Camera sảnh chính',
    areaId: 'main-hall',
    categoryType: 'camera',
    status: 'active',
    location: 'Sảnh chính',
    lastUpdate: '2024-01-15',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'C002',
    name: 'Camera phòng bảo vệ',
    areaId: 'security-room',
    categoryType: 'camera',
    status: 'active',
    location: 'Phòng bảo vệ',
    lastUpdate: '2024-01-15',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'C003',
    name: 'Camera hành lang T2',
    areaId: 'floor-2',
    categoryType: 'camera',
    status: 'maintenance',
    location: 'Tầng 2',
    lastUpdate: '2024-01-14',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-14T00:00:00Z',
  },
  {
    id: 'C004',
    name: 'Camera bãi đỗ A',
    areaId: 'parking-a',
    categoryType: 'camera',
    status: 'active',
    location: 'Bãi đỗ khu A',
    lastUpdate: '2024-01-15',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'C005',
    name: 'Camera bãi đỗ B',
    areaId: 'parking-b',
    categoryType: 'camera',
    status: 'active',
    location: 'Bãi đỗ khu B',
    lastUpdate: '2024-01-15',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },

  // Phương tiện
  {
    id: 'V001',
    name: 'Xe buýt BKS 29A-12345',
    areaId: 'parking-a',
    categoryType: 'vehicle',
    status: 'active',
    location: 'Bãi đỗ khu A',
    lastUpdate: '2024-01-15',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'V002',
    name: 'Xe buýt BKS 30B-67890',
    areaId: 'parking-b',
    categoryType: 'vehicle',
    status: 'maintenance',
    location: 'Bãi đỗ khu B',
    lastUpdate: '2024-01-14',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-14T00:00:00Z',
  },
  {
    id: 'V003',
    name: 'Xe cứu thương',
    areaId: 'parking-a',
    categoryType: 'vehicle',
    status: 'active',
    location: 'Bãi đỗ khu A',
    lastUpdate: '2024-01-15',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
]

// In-memory store để simulate database
let devicesData: Array<DeviceItem> = JSON.parse(JSON.stringify(defaultDevices))

// Mock API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// API Service functions
export const deviceService = {
  // Lấy tất cả thiết bị
  getDevices: async (): Promise<Array<DeviceItem>> => {
    await delay(300)
    return JSON.parse(JSON.stringify(devicesData))
  },

  // Lấy thiết bị theo category
  getDevicesByCategory: async (
    categoryType: CategoryType,
  ): Promise<Array<DeviceItem>> => {
    await delay(200)
    return devicesData.filter((device) => device.categoryType === categoryType)
  },

  // Lấy thiết bị theo area
  getDevicesByArea: async (areaId: string): Promise<Array<DeviceItem>> => {
    await delay(200)
    return devicesData.filter((device) => device.areaId === areaId)
  },

  // Lấy thiết bị theo category và area
  getDevicesByCategoryAndArea: async (
    categoryType: CategoryType,
    areaId?: string,
  ): Promise<Array<DeviceItem>> => {
    await delay(200)
    let filtered = devicesData.filter(
      (device) => device.categoryType === categoryType,
    )
    if (areaId) {
      filtered = filtered.filter((device) => device.areaId === areaId)
    }
    return filtered
  },

  // Lấy thiết bị theo ID
  getDeviceById: async (id: string): Promise<DeviceItem | null> => {
    await delay(200)
    return devicesData.find((device) => device.id === id) || null
  },

  // Thêm thiết bị mới
  createDevice: async (
    newDevice: Omit<DeviceItem, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<DeviceItem> => {
    await delay(500)

    const device: DeviceItem = {
      ...newDevice,
      id: `${newDevice.categoryType.toUpperCase().charAt(0)}${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    devicesData.push(device)
    return device
  },

  // Cập nhật thiết bị
  updateDevice: async (
    id: string,
    updates: Partial<DeviceItem>,
  ): Promise<DeviceItem | null> => {
    await delay(500)

    const deviceIndex = devicesData.findIndex((device) => device.id === id)
    if (deviceIndex === -1) return null

    devicesData[deviceIndex] = {
      ...devicesData[deviceIndex],
      ...updates,
      id, // Không cho phép thay đổi id
      updatedAt: new Date().toISOString(),
    }

    return devicesData[deviceIndex]
  },

  // Xóa thiết bị
  deleteDevice: async (id: string): Promise<boolean> => {
    await delay(500)

    const deviceIndex = devicesData.findIndex((device) => device.id === id)
    if (deviceIndex === -1) return false

    devicesData.splice(deviceIndex, 1)
    return true
  },

  // Xóa nhiều thiết bị
  deleteDevices: async (ids: Array<string>): Promise<number> => {
    await delay(500)

    let deletedCount = 0
    for (const id of ids) {
      const deviceIndex = devicesData.findIndex((device) => device.id === id)
      if (deviceIndex !== -1) {
        devicesData.splice(deviceIndex, 1)
        deletedCount++
      }
    }
    return deletedCount
  },

  // Tìm kiếm thiết bị
  searchDevices: async (
    query: string,
    categoryType?: CategoryType,
  ): Promise<Array<DeviceItem>> => {
    await delay(300)

    let filtered = devicesData

    if (categoryType) {
      filtered = filtered.filter(
        (device) => device.categoryType === categoryType,
      )
    }

    if (query.trim()) {
      const searchQuery = query.toLowerCase()
      filtered = filtered.filter(
        (device) =>
          device.name.toLowerCase().includes(searchQuery) ||
          device.location.toLowerCase().includes(searchQuery),
      )
    }

    return filtered
  },

  // Reset về data mặc định
  resetDevices: async (): Promise<void> => {
    await delay(300)
    devicesData = JSON.parse(JSON.stringify(defaultDevices))
  },
}

// Định nghĩa type Department giống mock-store/department.ts
export interface Department {
  id: string
  name: string
  parentId?: string | null
  children?: Array<Department>
}

// Service call API /api/v1/devices/departments
class DeviceDepartmentService extends BaseService {
  // Lấy danh sách phòng ban dạng phẳng
  async getDepartments(): Promise<Array<Department>> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/devices/departments`,
    )
    if (!res.ok) throw new Error('Lỗi lấy danh sách phòng ban dạng phẳng')
    return await res.json()
  }

  // Lấy chi tiết phòng ban theo id
  async getDepartmentById(id: string): Promise<Department> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/devices/departments/${id}`,
    )
    if (!res.ok) throw new Error('Không tìm thấy phòng ban')
    return await res.json()
  }

  // Tạo mới phòng ban
  async createDepartment(data: {
    department_name: string
    description: string
    parent_department_id: string | null
    sequence_index: number
  }): Promise<Department> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/devices/departments`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    )
    if (!res.ok) throw new Error('Lỗi tạo phòng ban')
    return await res.json()
  }

  // Cập nhật phòng ban
  async updateDepartment(
    id: string,
    data: { name?: string; parentId?: string | null },
  ): Promise<Department> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/devices/departments/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      },
    )
    if (!res.ok) throw new Error('Lỗi cập nhật phòng ban')
    return await res.json()
  }

  // Xoá phòng ban
  async deleteDepartment(id: string): Promise<void> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/devices/departments/${id}`,
      { method: 'DELETE' },
    )
    if (!res.ok) throw new Error('Lỗi xoá phòng ban')
  }
}

// Export instance
export const deviceDepartmentService = new DeviceDepartmentService()
