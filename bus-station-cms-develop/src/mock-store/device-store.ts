import type { CategoryType, DeviceItem } from './types'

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

class DeviceStore {
  private devices: Array<DeviceItem> = []

  constructor() {
    this.devices = JSON.parse(JSON.stringify(defaultDevices))
  }

  // Lấy tất cả thiết bị
  getAllDevices(): Array<DeviceItem> {
    return this.devices
  }

  // Lấy thiết bị theo category
  getDevicesByCategory(categoryType: CategoryType): Array<DeviceItem> {
    return this.devices.filter((device) => device.categoryType === categoryType)
  }

  // Lấy thiết bị theo area
  getDevicesByArea(areaId: string): Array<DeviceItem> {
    return this.devices.filter((device) => device.areaId === areaId)
  }

  // Lấy thiết bị theo category và area
  getDevicesByCategoryAndArea(
    categoryType: CategoryType,
    areaId?: string,
  ): Array<DeviceItem> {
    let filtered = this.devices.filter(
      (device) => device.categoryType === categoryType,
    )
    if (areaId) {
      filtered = filtered.filter((device) => device.areaId === areaId)
    }
    return filtered
  }

  // Tìm thiết bị theo ID
  findDeviceById(id: string): DeviceItem | null {
    return this.devices.find((device) => device.id === id) || null
  }

  // Thêm thiết bị mới
  addDevice(
    newDevice: Omit<DeviceItem, 'id' | 'createdAt' | 'updatedAt'>,
  ): DeviceItem {
    const device: DeviceItem = {
      ...newDevice,
      id: `${newDevice.categoryType.toUpperCase().charAt(0)}${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    this.devices.push(device)
    return device
  }

  // Cập nhật thiết bị
  updateDevice(id: string, updates: Partial<DeviceItem>): DeviceItem | null {
    const deviceIndex = this.devices.findIndex((device) => device.id === id)
    if (deviceIndex === -1) return null

    this.devices[deviceIndex] = {
      ...this.devices[deviceIndex],
      ...updates,
      id, // Không cho phép thay đổi id
      updatedAt: new Date().toISOString(),
    }

    return this.devices[deviceIndex]
  }

  // Xóa thiết bị
  deleteDevice(id: string): boolean {
    const deviceIndex = this.devices.findIndex((device) => device.id === id)
    if (deviceIndex === -1) return false

    this.devices.splice(deviceIndex, 1)
    return true
  }

  // Xóa nhiều thiết bị
  deleteDevices(ids: Array<string>): number {
    let deletedCount = 0
    ids.forEach((id) => {
      if (this.deleteDevice(id)) {
        deletedCount++
      }
    })
    return deletedCount
  }

  // Tìm kiếm thiết bị
  searchDevices(query: string, categoryType?: CategoryType): Array<DeviceItem> {
    let filtered = this.devices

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
  }

  // Reset về data mặc định
  reset(): void {
    this.devices = JSON.parse(JSON.stringify(defaultDevices))
  }
}

// Singleton instance
export const deviceStore = new DeviceStore()
export default deviceStore
