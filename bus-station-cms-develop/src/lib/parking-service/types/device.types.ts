// Định nghĩa các type cho device management trong hệ thống parking

export interface DeviceParent {
  id: string
  name: string
  code: string
  type: number
  enabled: boolean
}

export interface DeviceAttribute {
  id: string
  deviceId: string
  code: string
  value: string
}

export interface Device {
  id: string
  name: string
  code: string
  type: number
  enabled: boolean
  parent?: DeviceParent
  attributes: Array<DeviceAttribute>
  createdUtc?: string
  updatedUtc?: string
}

export interface DeviceSearchRequest {
  paging?: boolean
  filter?: string
  sorts?: string
  pageIndex?: number
  pageSize?: number
}

export interface DeviceSearchResponse {
  durationInMillisecond: number
  totalCount: number
  totalPage: number
  pageSize: number
  pageIndex: number
  data: Array<Device>
  additionalData?: any
}

export interface DevicePatchOperation {
  op: 'replace' | 'add' | 'remove'
  path: string
  value: any
}

// Enum cho lane type
export enum LaneType {
  ENTRY = '0',
  EXIT = '1',
}

// Enum cho device type
export enum DeviceType {
  AREA = 1,
  CAMERA = 2,
  CONTROL_UNIT = 3,
  LANE = 4,
  DISPLAY = 5,
}

// Helper type cho lane device
export interface LaneDevice extends Device {
  type: DeviceType.LANE
  laneType: LaneType
}
