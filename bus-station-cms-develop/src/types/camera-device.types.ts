import type { DeviceArea } from './device-area.types'
import type { EncodingDevice } from './encoding-device.types'
import type { CameraType } from '@/components/areas/camera-management/types'

// Camera Brand enum theo API specification mới
export type CameraBrand =
  | 'hikvision'
  | 'dahua'
  | 'axis'
  | 'uniview'
  | 'bosch'
  | 'samsung'

// Camera Status dựa trên is_active và is_streaming
export type CameraStatus = 'online' | 'offline' | 'maintenance'

// Camera entity theo API schema mới
export interface CameraDevice {
  id: string
  name: string
  ip: string
  port: number
  username: string
  password: string
  path: string // RTSP stream path
  brand: CameraBrand
  device_area_id: string | null
  model: string | null
  resolution: string | null
  frame_rate: number | null
  is_active: boolean
  is_streaming: boolean // NEW: trạng thái streaming
  created_at: string
  updated_at: string
  device_area: DeviceArea | null
  encoding_device: EncodingDevice | null
}

// DTO for creating camera - theo API specification mới
export interface CreateCameraDto {
  name: string // required
  ip: string // required
  port?: number // default: 554
  username: string // required
  password: string // required
  path: string // required
  brand?: CameraBrand // default: "hikvision"
  encoding_device_ids?: Array<string> // NEW: Array of encoding device IDs
  device_area_id?: string // optional - can be derived from encoding device
  model?: string
  resolution?: string
  frame_rate?: number
  camera_type?: CameraType
}

// DTO for updating camera - theo API specification mới
export interface UpdateCameraDto {
  name?: string
  ip?: string
  port?: number
  username?: string
  password?: string
  path?: string
  brand?: CameraBrand
  encoding_device_ids?: Array<string> // NEW: Array of encoding device IDs
  device_area_id?: string
  model?: string
  resolution?: string
  frame_rate?: number
}

// Filter parameters cho camera list - theo API specification
export interface CameraFilterParams {
  search?: string // Search term for camera name
  brand?: CameraBrand // Filter by camera brand
  device_area_id?: string // Filter by device area ID
  is_active?: boolean // Filter by active status
  is_streaming?: boolean // Filter by streaming status
  page?: number // Page number (default: 1)
  limit?: number // Items per page (default: 20)
  camera_type?: CameraType
}

// Camera list response theo API specification mới
export interface CameraListResponse {
  cameras: Array<CameraDevice> // cameras array instead of direct array
  total: number
  page: number
  limit: number
  // Note: API không trả về totalPages, chỉ có total, page, limit
}

// Test connection response theo API specification
export interface TestConnectionResponse {
  isConnected: boolean // API trả về object với isConnected boolean
}

// NEW: Stream Response DTO
export interface StreamResponseDto {
  streamUrl: string // HLS stream URL, example: "/hls/camera_213/index.m3u8"
  cameraId: string // Camera ID, example: "camera_213"
  isActive: boolean // Whether stream is active
}

// NEW: Stream Status Response
export interface StreamStatusResponse {
  cameraId: string
  isActive: boolean
  streamUrl?: string
  startedAt?: string
  lastActivity?: string
}

// NEW: Active Streams Response
export interface ActiveStreamsResponse {
  streams: Array<StreamStatusResponse>
  total: number
}

// NEW: Stream Debug Response
export interface StreamDebugResponse {
  cameraId: string
  streamUrl?: string
  isActive: boolean
  ffmpegCommand?: string
  logs: Array<string>
  startedAt?: string
  lastActivity?: string
}

// NEW: Area Assignment DTO
export interface AssignAreaToCameraDto {
  device_area_id: string // Area ID to assign to camera
}

// NEW: Encoding Device Assignment DTO
export interface AssignEncodingDevicesDto {
  encoding_device_ids: Array<string> // Array of encoding device IDs to assign
}

// NEW: Remove Encoding Devices DTO
export interface RemoveEncodingDevicesDto {
  encoding_device_ids: Array<string> // Array of encoding device IDs to remove
}

// NEW: Recording Quality
export type RecordingQuality = 'low' | 'medium' | 'high'

// NEW: Recording Status
export type RecordingStatus = 'recording' | 'stopped' | 'error'

// NEW: Recording Start DTO
export interface StartRecordingDto {
  quality: RecordingQuality
  segmentDuration: number // in seconds
}

// NEW: Recording Info
export interface RecordingInfo {
  id: string
  cameraId: string
  startTime: string
  endTime?: string
  status: RecordingStatus
  quality: RecordingQuality
  segmentDuration: number
  fileSize?: number
  filePath?: string
}

// NEW: Recording List Response
export interface RecordingListResponse {
  recordings: Array<RecordingInfo>
  total: number
  page: number
  limit: number
}

// NEW: Recording Response
export interface RecordingFile {
  fileName: string
  filePath: string
  fileSize: number
  createdAt: string | null
  duration: number | null
  cameraId: string
}

export interface RecordingResponse {
  success: boolean
  data: {
    camera: Array<RecordingFile>
  }
}
