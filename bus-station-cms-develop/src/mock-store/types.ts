// Types chung cho mock store

export interface DeviceItem {
  id: string
  name: string
  areaId: string
  categoryType: CategoryType
  status: DeviceStatus
  location: string
  lastUpdate: string
  createdAt: string
  updatedAt: string
}

export type CategoryType = 'door' | 'elevator' | 'camera' | 'vehicle'

export type DeviceStatus = 'active' | 'inactive' | 'maintenance'

export interface CategoryConfig {
  key: CategoryType
  label: string
  icon: any
  color: string
}
