// Alarm types for parking service
export interface Alarm extends Record<string, unknown> {
  id: string
  code: string
  plateNumber: string
  note?: string
  createdBy: string
  createdUtc: string
  updatedUtc: string
  device: {
    id: string
    name: string
    code: string
    type: number
    enabled: boolean
  }
  accessKey: {
    id: string
    name: string
    code: string
    type: number
    expiredUtc: string
    status: number
    customer: {
      id: string
      code: string
      name: string
      address: string
      phoneNumber: string
    }
    collection: {
      id: string
      name: string
      code: string
      enabled: boolean
      vehicleType: number
    }
  }
  images: Array<{
    type: number
    base64?: string
    url?: string
  }>
}

export interface AlarmSearchRequest {
  paging: boolean
  pageIndex: number
  pageSize: number
  filter?: string
}

export interface AlarmSearchResponse {
  items: Array<Alarm>
  totalItems: number
  totalPages: number
  currentPage: number
  pageSize: number
}

export interface AlarmFilterCondition {
  queryType: 'TEXT' | 'NUMBER' | 'DATE' | 'DATETIME' | 'GUID' | 'BOOLEAN'
  operation:
    | 'eq'
    | 'ne'
    | 'lt'
    | 'lte'
    | 'gt'
    | 'gte'
    | 'contains'
    | 'in'
    | 'between'
  queryKey: string
  queryValue: string | number | boolean
}

// Support for nested filter structure like web demo
export interface AlarmNestedFilter {
  and?: Array<AlarmFilterCondition | AlarmNestedFilter>
  or?: Array<AlarmFilterCondition | AlarmNestedFilter>
}

export interface AlarmQueryParams {
  search?: string
  deviceId?: string
  createdBy?: string
  collectionId?: string
  accessKeyGroupId?: string // Thực tế filter theo accessKey.collectionId (identity groups)
  code?: string
  plateNumber?: string
  fromDate?: string
  toDate?: string
  vehicleType?: number
  laneId?: string
  customerGroupId?: string // Nhóm khách hàng (deprecated - use customerGroupIds)
  customerGroupIds?: Array<string> // Nhóm khách hàng (multiple selection)
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface AlarmFilter {
  and?: Array<AlarmFilterCondition | AlarmFilter>
  or?: Array<AlarmFilterCondition | AlarmFilter>
}

// Constants cho loại cảnh báo theo index từ ảnh
export const ALARM_TYPES = {
  0: {
    label: 'Mã thẻ không có trong hệ thống',
    color: 'bg-pink-100 text-pink-800',
  },
  1: { label: 'Thẻ/Xe không hợp lệ', color: 'bg-red-100 text-red-800' },
  2: { label: 'Định danh bị khoá', color: 'bg-yellow-100 text-yellow-800' },
  3: {
    label: 'Phương tiện hết hạn sử dụng',
    color: 'bg-orange-100 text-orange-800',
  },
  4: {
    label: 'Nhóm định danh không được sử dụng làn',
    color: 'bg-cyan-100 text-cyan-800',
  },
  5: {
    label: 'Biển số khác với biển đăng ký',
    color: 'bg-green-100 text-green-800',
  },
  6: { label: 'Biển số vào ra không khớp', color: 'bg-blue-100 text-blue-800' },
  7: { label: 'Biển số đen', color: 'bg-purple-100 text-purple-800' },
  8: { label: 'Mở barrie bằng bàn phím', color: 'bg-blue-100 text-blue-800' },
  9: { label: 'Mở barrie bằng nút nhấn', color: 'bg-pink-100 text-pink-800' },
  10: { label: 'Ghi vé', color: 'bg-red-100 text-red-800' },
  11: { label: 'Xe đã vào bãi', color: 'bg-orange-100 text-orange-800' },
  12: { label: 'Xe chưa vào bãi', color: 'bg-green-100 text-green-800' },
  13: { label: 'Xe đè vòng loop', color: 'bg-red-100 text-red-800' },
  14: {
    label: 'Xóa sự kiện xe đang trong bãi',
    color: 'bg-red-100 text-red-800',
  },
  15: {
    label: 'Nợ thẻ',
    color: 'bg-green-100 text-green-800',
  },
} as const

// Constants cho loại phương tiện
export const VEHICLE_TYPES = {
  ALL: -1,
  CAR: 0,
  MOTORBIKE: 1,
  BICYCLE: 2,
} as const

export const VEHICLE_TYPE_LABELS = {
  [VEHICLE_TYPES.ALL]: 'Tất cả',
  [VEHICLE_TYPES.CAR]: 'Xe ô tô',
  [VEHICLE_TYPES.MOTORBIKE]: 'Xe máy',
  [VEHICLE_TYPES.BICYCLE]: 'Xe đạp',
} as const

// Constants cho người tạo
export const CREATED_BY_OPTIONS = {
  MOBILE: 'Mobile Application',
  SYSTEM: 'System',
  MANUAL: 'Manual',
} as const

export const CREATED_BY_LABELS = {
  [CREATED_BY_OPTIONS.MOBILE]: 'Ứng dụng di động',
  [CREATED_BY_OPTIONS.SYSTEM]: 'Hệ thống',
  [CREATED_BY_OPTIONS.MANUAL]: 'Thủ công',
} as const
