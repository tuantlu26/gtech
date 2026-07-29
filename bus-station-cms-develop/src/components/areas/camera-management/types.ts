import type { CameraStatus } from '@/types/camera-device.types'

// Camera type options
export type CameraType = 'ip_camera_with_recorder' | 'normal_camera'

export const CAMERA_TYPE_OPTIONS: Array<{ value: CameraType; label: string }> =
  [
    { value: 'normal_camera', label: 'Camera trong thiết bị mã hoá' },
    { value: 'ip_camera_with_recorder', label: 'Camera đơn' },
  ]

// Camera status options
export const STATUS_OPTIONS: Array<{ value: CameraStatus; label: string }> = [
  { value: 'online', label: 'Hoạt động' },
  { value: 'offline', label: 'Offline' },
  { value: 'maintenance', label: 'Bảo trì' },
]

// Props interface for shared components
export interface CameraTableProps {
  selectedAreaId: string | null
  setSearchTerm: (term: string) => void
  cameraType: CameraType
  onTotalChange?: (total: number) => void
}

export interface CameraFilterProps {
  searchTerm: string
  filterStatus: CameraStatus | null
  onSearchChange: (value: string) => void
  onStatusChange: (value: CameraStatus | null) => void
}
