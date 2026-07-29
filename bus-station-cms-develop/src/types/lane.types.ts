// Enum types cho Lane
export enum LaneType {
  ENTRY = 'entry',
  EXIT = 'exit',
  KIOSK_ENTRY = 'kiosk_entry',
  KIOSK_EXIT = 'kiosk_exit',
}

export enum BlackLicensePlateRule {
  ALLOW = 'allow',
  NOT_ALLOW = 'not_allow',
}

export enum AutoOpenBarrierRule {
  WHEN_VALID = 'when_valid',
  NEVER = 'never',
  ALWAYS = 'always',
  WHEN_REGISTERED_VALID = 'when_registered_valid',
}

// Interface chính cho Lane
export interface Lane {
  id: string
  name: string
  code: string
  computerMachine: string
  type: LaneType
  blackLicensePlateRule?: BlackLicensePlateRule
  autoOpenBarrierRule?: AutoOpenBarrierRule
  islandLane?: string
  useLoop: boolean
  displayLedBoard: boolean
  minimumTimeBetweenAccess?: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// DTO cho tạo mới Lane
export interface CreateLaneDto {
  name: string
  code: string
  computerMachine: string
  type: LaneType
  blackLicensePlateRule?: BlackLicensePlateRule
  autoOpenBarrierRule?: AutoOpenBarrierRule
  islandLane?: string
  useLoop?: boolean
  displayLedBoard?: boolean
  minimumTimeBetweenAccess?: number
}

// DTO cho cập nhật Lane
export interface UpdateLaneDto {
  name?: string
  code?: string
  computerMachine?: string
  type?: LaneType
  blackLicensePlateRule?: BlackLicensePlateRule
  autoOpenBarrierRule?: AutoOpenBarrierRule
  islandLane?: string
  useLoop?: boolean
  displayLedBoard?: boolean
  minimumTimeBetweenAccess?: number
}

// Response cho danh sách Lanes
export interface LanesResponse {
  lanes: Array<Lane>
  total: number
  page: number
  limit: number
  totalPages: number
}

// Query parameters cho tìm kiếm Lanes
export interface LanesQueryParams {
  search?: string
  type?: LaneType
  page?: number
  limit?: number
}
