// Types cho Encoding Device - Cập nhật theo API thật
import type { CameraDevice } from './camera-device.types'

export interface EncodingDevice {
  id: string
  brand: 'hikvision' | 'dahua' | 'axis' | 'uniview' | 'bosch' | 'samsung'
  access_protocol: 'hikvision_private' | 'onvif' | 'gb28181' | 'rtsp'
  device_address: string
  encrypted_add: boolean
  device_port: number
  mapped_port: boolean
  verify_stream_encryption_key: boolean
  device_name: string
  user_name: string
  password: string
  model?: string
  firmware_version?: string
  serial_number?: string
  mac_address?: string
  is_active: boolean
  is_connected: boolean
  last_connection_test?: string
  created_at: string
  updated_at: string
  device_area_id?: string
  device_area?: DeviceArea
  cameras?: Array<CameraDevice> // Danh sách cameras được assign cho device
}

// Device Area type (referenced in EncodingDevice)
export interface DeviceArea {
  id: string
  name: string
  description?: string
  parent_id?: string
  created_at: string
  updated_at: string
}

// Form data cho việc tạo encoding device mới
export interface CreateEncodingDeviceDto {
  brand: 'hikvision' | 'dahua' | 'axis' | 'uniview' | 'bosch' | 'samsung'
  access_protocol: 'hikvision_private' | 'onvif' | 'gb28181' | 'rtsp'
  device_address: string
  encrypted_add?: boolean
  encryption_key?: string // Khóa mã hóa khi encrypted_add = true
  device_port?: number
  mapped_port?: boolean
  mapped_port_number?: number // Số port mapping khi mapped_port = true
  verify_stream_encryption_key?: boolean
  device_name: string
  user_name: string
  password: string
  device_area_id?: string
  create_area_with_device_name?: boolean
  is_active?: boolean
  camera_ids?: Array<string> // Danh sách camera được gán cho encoding device
}

// Form data cho việc cập nhật encoding device
export interface UpdateEncodingDeviceDto {
  brand?: 'hikvision' | 'dahua' | 'axis' | 'uniview' | 'bosch' | 'samsung'
  access_protocol?: 'hikvision_private' | 'onvif' | 'gb28181' | 'rtsp'
  device_address?: string
  encrypted_add?: boolean
  device_port?: number
  mapped_port?: boolean
  verify_stream_encryption_key?: boolean
  device_name?: string
  user_name?: string
  password?: string
  device_area_id?: string
  create_area_with_device_name?: boolean
  is_active?: boolean
  camera_ids?: Array<string> // Danh sách camera được gán cho encoding device
}

// Query parameters cho API get devices
export interface GetEncodingDevicesParams {
  page?: number
  limit?: number
  search?: string
  brand?: 'hikvision' | 'dahua' | 'axis' | 'uniview' | 'bosch' | 'samsung'
  access_protocol?: 'hikvision_private' | 'onvif' | 'gb28181' | 'rtsp'
  is_connected?: boolean
  is_active?: boolean
  sort_by?: 'device_name' | 'device_address' | 'created_at' | 'updated_at'
  sort_order?: 'ASC' | 'DESC'
}

// Response type cho test connection
export interface TestConnectionResponse {
  connected: boolean
  message: string
}

// Deprecated legacy types để maintain backward compatibility
export interface OnlineDevice {
  deviceAddress: string
  serialNo: string
  devicePort: number
  httpPort?: number
  subnetMask?: string
  gateway?: string
  activated: boolean
  added: boolean
  usedDHCP: boolean
}

// Legacy form type - map sang CreateEncodingDeviceDto
export interface AddEncodingDeviceForm {
  accessProtocol: 'hikvision-private' | 'onvif'
  addingMode: 'ip-domain' | 'ip-segment' | 'port-segment' | 'batch-import'
  deviceAddress: string
  encryptedAdd: boolean
  devicePort: number
  mappedPort: boolean
  verifyStreamEncryptionKey: boolean
  deviceName: string
  userName: string
  password: string
  timeZone: {
    deviceTimeZone: boolean
    getDeviceTimeZone: boolean
    manuallySetTimeZone: boolean
  }
  resourceInfo: {
    addResourceToArea: boolean
    resource: 'all-resources' | 'specified-camera'
    area: 'create-by-device-name' | 'existing-area'
    streamingServer: string
    videoStorage: boolean
    storageLocation: string
    getDeviceRecordingSettings: boolean
  }
}

// Device brands cho select options
export const DEVICE_BRANDS = [
  { value: 'hikvision', label: 'Hikvision' },
  { value: 'dahua', label: 'Dahua' },
  { value: 'axis', label: 'Axis' },
  { value: 'uniview', label: 'Uniview' },
  { value: 'bosch', label: 'Bosch' },
  { value: 'samsung', label: 'Samsung' },
] as const

// Access protocols cho select options
export const ACCESS_PROTOCOLS = [
  { value: 'hikvision_private', label: 'Hikvision Private' },
  { value: 'onvif', label: 'ONVIF' },
  { value: 'gb28181', label: 'GB28181' },
  { value: 'rtsp', label: 'RTSP' },
] as const

// Response type cho assign cameras API
export interface AssignCamerasResponse {
  success: boolean
  message: string
}
