// Base voucher attribute interface
export interface VoucherAttribute {
  code: string
  value: string | number
}

// Base voucher interface
export interface Voucher {
  id: string
  name: string
  enabled: boolean
  attributes: Array<VoucherAttribute>
  createdUtc: string
  updatedUtc: string
  vouchers?: Array<string>
}

// Request interfaces for voucher operations
export interface VoucherCreateRequest {
  name: string
  enabled: boolean
  attributes: Array<VoucherAttribute>
}

export interface VoucherUpdateRequest {
  name?: string
  enabled?: boolean
  attributes?: Array<VoucherAttribute>
}

// Search request interface
export interface VoucherSearchRequest {
  paging: boolean
  pageIndex: number
  pageSize: number
  filter: string | null
  sorts: string
}

export interface VoucherSearchFilter {
  name?: string
  type?: string
  discountType?: string
  identityGroupId?: string
  isActive?: boolean
}

// Search response interface
export interface VoucherSearchResponse {
  items: Array<Voucher>
  totalCount: number
  pageIndex: number
  pageSize: number
}

// Query parameters for search
export interface VoucherQueryParams {
  page?: number
  limit?: number
  search?: string
  type?: string
  discountType?: string
  identityGroupId?: string
  isActive?: boolean
}

// Response interface for list operations
export interface VoucherListResponse {
  vouchers: Array<Voucher>
  total: number
  page: number
  limit: number
  totalPages: number
}

// Form data interface for UI
export interface VoucherFormData {
  name: string
  type: 'REUSEABLE' | 'ONE_TIME'
  discountAmount: number
  identityGroupId: string
  fromDate: string
  toDate: string
  fromTime: string
  toTime: string
}

// ===== VOUCHER REPORT TYPES =====

// Query filter for voucher reports
export interface VoucherReportQueryFilter {
  queryType: 'DATETIME' | 'NUMBER' | 'STRING' | 'GUID' | 'TEXT'
  operation: 'between' | 'equal' | 'greater' | 'less' | 'like' | 'in'
  queryKey: string
  queryValue: string | number
}

// Query criteria for voucher reports
export interface VoucherReportQueryCriteria {
  filter: {
    and: Array<VoucherReportQueryFilter>
  }
}

// Request interface for voucher report summarize
export interface VoucherReportSummarizeRequest {
  category: number
  queryCriteria: VoucherReportQueryCriteria
}

/**
 * Voucher report item trong response
 */
export interface VoucherReportSummaryItem {
  identifier: string // Tên voucher (ví dụ: "100%")
  quantity: number // Số lượng sử dụng
  amount: number // Tổng tiền giảm
  voucherType?: string // Fallback cho tên voucher
  count?: number // Fallback cho số lượng
  discount?: number // Fallback cho tiền giảm
}

/**
 * Response từ API summarize voucher report
 */
export interface VoucherReportSummarizeResponse {
  quantity: number // Tổng số lượng sử dụng
  amount: number // Tổng tiền giảm
  data: Array<VoucherReportSummaryItem>
  totalCount?: number // Fallback cho tổng số lượng
  totalDiscount?: number // Fallback cho tổng tiền giảm
  period?: string
  categoryName?: string
}

// Parameters for creating date range filter
export interface VoucherReportDateRangeParams {
  fromDate: string // Format: YYYY-MM-DD HH:mm:ss
  toDate: string // Format: YYYY-MM-DD HH:mm:ss
  category?: number
  voucherIds?: Array<string> // IDs của các voucher cụ thể (optional) - hỗ trợ multiple selection
}
