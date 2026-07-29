// Định nghĩa các type cho transaction management trong hệ thống parking

export interface Transaction {
  id?: string
  targetType: 0 | 1 | 2 // 0: Thanh toán trước, 1: Thanh toán khi ra, 2: Gia hạn phương tiện
  targetId: string
  provider?: 'NONE' | 'MOMO' | 'VNPAY' | 'ZALOPAY'
  method: 0 | 1 | 2 | 3 // 0: Tiền mặt, 1: Quét QR Vimo, 2: Thẻ ngân hàng, 3: Epass
  amount: number
  status?: 0 | 1 | 2 | 3 // 0: Thành công, 1: Đang chờ, 2: Đã huỷ, 3: Thất bại
  code?: string
  description?: string
  createdBy?: string
  createdUtc?: string
  updatedUtc?: string
}

export interface TransactionCreateRequest {
  targetType: '0' | '1' | '2' // 0: Thanh toán trước, 1: Thanh toán khi ra, 2: Gia hạn phương tiện
  TargetId: string
  Provider?: 'NONE' | 'MOMO' | 'VNPAY' | 'ZALOPAY'
  Method: '0' | '1' | '2' | '3' // 0: Tiền mặt, 1: Quét QR Vimo, 2: Thẻ ngân hàng, 3: Epass
  Amount: number
}

// Constants để mapping giữa string literals và string numbers
export const TRANSACTION_TARGET_TYPE = {
  ENTRY: '0', // Thanh toán trước
  EXIT: '1', // Thanh toán khi ra
  EXTEND: '2', // Gia hạn phương tiện
} as const

export const TRANSACTION_STATUS = {
  SUCCESS: '0', // Thành công
  PENDING: '1', // Đang chờ
  CANCELLED: '2', // Đã huỷ
  FAILED: '3', // Thất bại
} as const

export const TRANSACTION_METHOD = {
  CASH: '0', // Tiền mặt
  QR: '1', // Quét QR Vimo
  CARD: '2', // Thẻ ngân hàng
  WALLET: '3', // Epass
} as const

// Reverse mapping để convert từ string numbers về string literals
export const TRANSACTION_TARGET_TYPE_REVERSE = {
  '0': 'ENTRY',
  '1': 'EXIT',
  '2': 'EXTEND',
} as const

export const TRANSACTION_STATUS_REVERSE = {
  '0': 'SUCCESS',
  '1': 'PENDING',
  '2': 'CANCELLED',
  '3': 'FAILED',
} as const

export const TRANSACTION_METHOD_REVERSE = {
  '0': 'CASH',
  '1': 'QR',
  '2': 'CARD',
  '3': 'WALLET',
} as const

// Interface cho filter condition
export interface TransactionFilterCondition {
  queryType: 'DATETIME' | 'TEXT' | 'NUMBER' | 'BOOLEAN'
  operation: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'between' | 'contains'
  queryKey: string
  queryValue: string | number | boolean
}

// Interface cho filter object
export interface TransactionFilter {
  and?: Array<TransactionFilterCondition | TransactionFilter>
  or?: Array<TransactionFilterCondition | TransactionFilter>
}

// Interface cho search request - phù hợp với API format
export interface TransactionSearchRequest {
  paging: boolean
  pageIndex: number
  pageSize: number
  filter: string // JSON string của TransactionFilter
  sorts?: string
}

export interface TransactionSearchResponse {
  data: Array<Transaction>
  totalCount: number
  pageIndex?: number
  pageSize?: number
  durationInMilliseconds?: number
  totalPage?: number
  summary?: Array<any>
  additionalData?: {
    summary?: Array<{
      status?: number
      amount?: number
      count?: number
      [key: string]: any // Allow additional properties
    }>
    status?: number
    amount?: number
    count?: number
    revenueByMethod?: {
      CASH?: number
      QR?: number
      CARD?: number
      EPASS?: number
    }
    transactionsByStatus?: {
      SUCCESS?: number
      PENDING?: number
      CANCELLED?: number
      FAILED?: number
    }
  }
}
