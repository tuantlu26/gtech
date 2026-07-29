// Interface chính cho Voucher
export interface Voucher {
  id: string
  name: string
  enabled: boolean
  attributes: Array<VoucherAttribute>
  createdUtc: string
  updatedUtc: string
  vouchers?: Array<string>
}

// Interface cho voucher attribute
export interface VoucherAttribute {
  code: string
  value: string | number
}

// Interface cho voucher response từ API
export interface VoucherResponse {
  vouchers: Array<Voucher>
  total: number
  page: number
  limit: number
  totalPages: number
}

// DTO cho tạo mới Voucher theo API mới
export interface CreateVoucherDto {
  name: string
  enabled: boolean
  attributes: Array<VoucherAttribute>
}

// DTO cho cập nhật Voucher theo API mới
export interface UpdateVoucherDto {
  name?: string
  enabled?: boolean
  attributes?: Array<VoucherAttribute>
}

// Form data cho voucher modal - bổ sung các field mới
export interface VoucherFormData {
  name: string
  type: 'REUSEABLE' | 'NON_REUSEABLE' // Cập nhật theo API
  discountType: 'cash' | 'time' // Hình thức giảm giá
  discountAmount: number // Giảm theo số tiền hoặc thời gian
  quantity?: number // Số lượng phát hành - chỉ cho NON_REUSEABLE
  identityGroupIds: Array<string> // Mảng ID nhóm định danh
  fromDate: string
  toDate: string
  fromTime: string // Khung thời gian sử dụng trong ngày
  toTime: string
}

// Response cho danh sách Vouchers
export interface VouchersResponse {
  vouchers: Array<Voucher>
  total: number
  page: number
  limit: number
  totalPages: number
}

// Query parameters cho tìm kiếm Vouchers
export interface VouchersQueryParams {
  search?: string
  type?: 'multiple' | 'one_time'
  discountType?: 'paid_amount' | 'parking_time'
  identityGroupId?: string
  isActive?: boolean
  page?: number
  limit?: number
}
