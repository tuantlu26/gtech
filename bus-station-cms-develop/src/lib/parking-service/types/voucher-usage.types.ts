/**
 * Voucher Usage Types
 * Định nghĩa các interface cho việc theo dõi sử dụng voucher
 * Updated to match actual API response structure
 */

// Base voucher usage interface - updated to match actual API response
export interface VoucherUsage {
  id?: string
  voucherTypeName: string // API field: voucherTypeName (not voucherName)
  plateNumber: string
  customerName?: string
  amount: number // API field: amount (not discountAmount)
  discountType: string // API field: discountType
  originalAmount?: number
  createdBy?: string
  createdUtc?: string
  updatedUtc?: string
  accessKeyName?: string // API field: accessKeyName for display

  // Thông tin voucher (có thể không có trong response thực tế)
  voucher?: {
    id: string
    name: string
    type: string
    enabled: boolean
  }

  // Thông tin phương tiện (có thể không có trong response thực tế)
  vehicle?: {
    plateNumber: string
    vehicleType: number
  }

  // Thông tin access key (có thể không có trong response thực tế)
  accessKey?: {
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

  // Thông tin khách hàng (có thể không có trong response thực tế)
  customer?: {
    id: string
    code: string
    name: string
    address: string
    phoneNumber: string
  }
}

// Query filter cho voucher usage search
export interface VoucherUsageQueryFilter {
  queryType: string
  operation: string
  queryKey: string
  queryValue: string
}

// Complex filter structure theo API
export interface VoucherUsageComplexFilter {
  and?: Array<
    VoucherUsageComplexFilter | { or?: Array<VoucherUsageQueryFilter> }
  >
  or?: Array<VoucherUsageQueryFilter>
}

// Search request interface
export interface VoucherUsageSearchRequest {
  queryCriteria: {
    paging: boolean
    pageIndex: number
    pageSize: number
    filter: VoucherUsageComplexFilter
    sorts: string
  }
}

// Search response interface - updated to match actual API response
export interface VoucherUsageSearchResponse {
  data: Array<VoucherUsage> // API uses "data" not "items"
  pageIndex: number
  pageSize: number
  totalCount?: number // May not be in response, calculate from data.length
  totalPages?: number
  hasNextPage?: boolean
  hasPreviousPage?: boolean
}

// Simplified search params for easy usage
export interface VoucherUsageSearchParams {
  pageIndex?: number
  pageSize?: number
  searchText?: string
  voucherId?: string // New field for voucher ID filter
  voucherIds?: Array<string> // Thêm field hỗ trợ multiple voucher IDs
  fromDate?: string
  toDate?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  appliedBy?: Array<string>
  minDiscountAmount?: number
}

// Create request interface (nếu cần)
export interface VoucherUsageCreateRequest {
  voucherId: string
  plateNumber: string
  customerId?: string
  discountAmount: number
  originalAmount: number
}

// Update request interface (nếu cần)
export interface VoucherUsageUpdateRequest {
  id: string
  discountAmount?: number
  notes?: string
}
