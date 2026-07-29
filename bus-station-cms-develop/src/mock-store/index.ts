// Export types
// Category configurations
import { Camera } from 'lucide-react'
import type { CategoryConfig } from './types'

export type {
  DeviceItem,
  CategoryType,
  DeviceStatus,
  CategoryConfig,
} from './types'

// Export stores
export { default as deviceStore } from './device-store'
export { departmentStore } from './department'

export type { Department } from './department'
export type { Employee } from './employee'
export { customerGroupsStore } from './customer-groups'
export { customersStore } from './customers'

export const categoryConfigs: Array<CategoryConfig> = [
  // { key: 'door', label: 'Cửa ra vào', icon: DoorOpen, color: 'bg-blue-500' },
  { key: 'camera', label: 'Camera', icon: Camera, color: 'bg-purple-500' },
]
