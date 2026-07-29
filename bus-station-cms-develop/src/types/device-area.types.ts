// Device Area types based on API spec

export interface DeviceArea {
  id: string
  area_name: string
  description?: string
  parent_area_id?: string
  hierarchy_path: Array<string>
  sequence_index: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateDeviceAreaDto {
  area_name: string
  description?: string
  parent_area_id?: string
  sequence_index?: number
}

export interface UpdateDeviceAreaDto {
  area_name?: string
  description?: string
  parent_area_id?: string
  sequence_index?: number
}

// DTO cho assign devices to area
export interface AssignDevicesDto {
  encoding_device_ids: Array<string>
  camera_ids: Array<string>
}

export interface DeviceAreaSync {
  id: string
  device_area_id: string
  external_id: string
  external_guid?: string
  external_data?: Record<string, any>
  sync_status: 'pending' | 'synced' | 'error' | 'conflict'
  device_id: string
  last_sync_at: string
  sync_error?: string
  created_at: string
  updated_at: string
}

// Thêm các type liên quan đến tree structure
export interface DeviceAreaNode extends DeviceArea {
  children?: Array<DeviceAreaNode>
  level?: number
  isExpanded?: boolean
  isSelected?: boolean
}

export interface DeviceAreaTreeProps {
  areas: Array<DeviceAreaNode>
  selectedAreaId?: string
  onAreaSelect?: (area: DeviceArea) => void
  onAreaExpand?: (areaId: string) => void
  onAreaCollapse?: (areaId: string) => void
  showActions?: boolean
  onCreateArea?: (parentId?: string) => void
  onEditArea?: (area: DeviceArea) => void
  onDeleteArea?: (area: DeviceArea) => void
}
