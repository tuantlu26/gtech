// Interface cho request API revenue summary
export interface RevenueSummaryRequest {
  category: number // 0: nhóm định danh, 1: làn, 2: người dùng, 3: phí gửi xe
  queryCriteria: {
    filter: {
      and: Array<{
        queryType: 'DATETIME' | 'BOOLEAN' | 'TEXT' | 'NUMBER' | 'GUID'
        operation: 'between' | 'eq' | 'gte' | 'lte' | 'in'
        queryKey: string
        queryValue: string | boolean | number
      }>
    }
  }
}

// Interface cho response API revenue summary - updated to match actual API response
export interface RevenueSummaryResponse {
  data: Array<RevenueSummaryData>
  totalCount: number
  totalDiscountCount: number
  totalEntryAmount: number
  totalExitAmount: number
  // Có thể có thêm các fields khác từ API
  [key: string]: any
}

// Dữ liệu chi tiết cho từng dòng trong bảng - updated to match actual API response
export interface RevenueSummaryData {
  // Cột chính từ API thực tế
  identifier: string // API trả về "identifier" thay vì "id"
  additionalIdentifier?: string // Thông tin bổ sung
  count: number // API trả về "count"

  // Legacy fields để backward compatibility
  id?: string // Mapping từ identifier
  name?: string // Mapping từ identifier hoặc additionalIdentifier

  // Thông tin tổng quan - có thể cần mapping
  totalCount?: number // Mapping từ count
  totalAmount?: number
  discountAmount?: number
  actualAmount?: number

  // Phân loại theo thời điểm thanh toán - có thể không có trong API response thực tế
  prePayment?: {
    cash: number // Tiền mặt
    qrVimo: number // Quét QR Vimo
    card: number // Thẻ ngân hàng
    epass: number // EPASS
  }

  exitPayment?: {
    cash: number // Tiền mặt
    qrVimo: number // Quét QR Vimo
    card: number // Thẻ ngân hàng
    epass: number // EPASS
  }

  // Dữ liệu bổ sung tùy theo category
  additionalData?: {
    // Cho nhóm định danh
    groupType?: string
    customerCount?: number

    // Cho làn
    laneCode?: string
    laneType?: string

    // Cho người dùng
    userRole?: string
    department?: string

    // Cho phí gửi xe
    feeType?: string
    vehicleType?: string
  }

  // Category information for processing
  category?: number // API category
  uiCategory?: number // UI category để phân biệt giữa các tab

  // Nested rows support (for USER tab)
  isParentRow?: boolean // Parent row (user name)
  isChildRow?: boolean // Child row (lane name)
  parentId?: string // Parent identifier for child rows

  // Flexible để handle thêm fields từ API
  [key: string]: any
}

// Interface cho filters UI
export interface RevenueSummaryFilters {
  category: number
  fromDate?: string
  toDate?: string
  searchText?: string
  groupId?: string
  laneId?: string
  userId?: string
  feeType?: string
  createdBy?: Array<string> // Thay đổi thành array để hỗ trợ multi select
}

// Enum cho category UI
export enum RevenueSummaryCategory {
  IDENTITY_GROUP = 0, // Theo nhóm định danh
  LANE = 1, // Theo làn
  USER = 2, // Theo người dùng
  PARKING_FEE = 3, // Theo phí gửi xe (UI index)
}

// Labels cho category
export const REVENUE_SUMMARY_CATEGORY_LABELS = {
  [RevenueSummaryCategory.IDENTITY_GROUP]: 'Theo nhóm định danh',
  [RevenueSummaryCategory.LANE]: 'Theo làn',
  [RevenueSummaryCategory.USER]: 'Theo người dùng',
  [RevenueSummaryCategory.PARKING_FEE]: 'Theo phí gửi xe',
}

// Mapping từ UI category sang API category
export function getApiCategory(uiCategory: RevenueSummaryCategory): number {
  switch (uiCategory) {
    case RevenueSummaryCategory.IDENTITY_GROUP:
      return 0
    case RevenueSummaryCategory.LANE:
      return 1
    case RevenueSummaryCategory.USER:
      return 2
    case RevenueSummaryCategory.PARKING_FEE:
      return 0 // Theo curl mẫu, tab "Theo phí gửi xe" cũng dùng category=0 như nhóm định danh
    default:
      return 0
  }
}
