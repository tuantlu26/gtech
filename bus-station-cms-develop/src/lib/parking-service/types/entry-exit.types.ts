// Định nghĩa các type cho entry/exit management trong hệ thống parking

// Entry types
export interface Entry {
  id?: string
  plateNumber: string
  amount?: number
  exited?: boolean
  createdBy?: string
  createdUtc?: string
  updatedUtc?: string
  note?: string // Thêm field note để lưu ghi chú
  images?: Array<{
    type: number
    base64: string
  }>
  accessKey?: {
    id: string
    name: string
    code: string
    type: number
    expiredUtc: string
    status: number
    collection: {
      id: string
      name: string
      code: string
      enabled: boolean
      vehicleType: number
    }
  }
  device?: {
    id: string
    name: string
    code: string
    type: number
    enabled: boolean
  }
  customer?: {
    id: string
    code: string
    name: string
    address: string
    phoneNumber: string
    collection: {
      code: string
    }
  }
  openBarrier?: boolean
  charge?: number
  discountAmount?: number
  // Legacy fields for backward compatibility
  deviceId?: string
  accessKeyId?: string
}

export interface EntryCreateRequest {
  deviceId: string
  accessKeyId: string
  plateNumber: string
  ignoreValidator: boolean
}

export interface EntrySearchRequest {
  paging: boolean
  pageIndex: number
  pageSize: number
  filter?: string // JSON string format
  sorts?: string
}

export interface EntrySearchResponse {
  data: Array<Entry>
  totalCount: number
  pageIndex: number
  pageSize: number
  additionalData?: {
    summary?: Array<{
      vehicleType: number
      count: number
    }>
  }
}

// Exit types
export interface Exit {
  id: string
  plateNumber: string
  amount: number
  discountAmount: number
  createdBy: string
  createdUtc: string
  updatedUtc: string
  note?: string // Thêm field note để lưu ghi chú
  images: Array<{
    type: number
    base64: string
  }>
  entry: {
    id: string
    plateNumber: string
    amount: number
    exited: boolean
    createdBy: string
    createdUtc: string
    updatedUtc: string
    images: Array<{
      type: number
      base64: string
    }>
    device: {
      id: string
      name: string
      code: string
      type: number
      enabled: boolean
    }
    openBarrier: boolean
    charge: number
    discountAmount: number
  }
  accessKey: {
    id: string
    name: string
    code: string
    type: number
    status: number
    collection: {
      id: string
      name: string
      code: string
      enabled: boolean
      vehicleType: number
    }
  }
  device: {
    id: string
    name: string
    code: string
    type: number
    enabled: boolean
  }
  customer: {
    id: string
    code: string
    name: string
    address: string
    phoneNumber: string
  }
  openBarrier: boolean
}

export interface ExitCreateRequest {
  deviceId: string
  accessKeyId: string
  plateNumber: string
  ignoreValidator: boolean
  note?: string // Ghi chú khi tạo vé ra
}

export interface ExitSearchRequest {
  paging: boolean
  pageIndex: number
  pageSize: number
  filter?: string // JSON string format
  sorts?: string
}

export interface ExitSearchResponse {
  data: Array<Exit>
  totalCount: number
  pageIndex: number
  pageSize: number
  additionalData?: {
    totalAmount?: number
    totalDiscountAmount?: number
    totalPrepaid?: number
  }
}

// Upload image types
export interface ImageUploadRequest {
  file: File
  type: number // 1: image type
}
