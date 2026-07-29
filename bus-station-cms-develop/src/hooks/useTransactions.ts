import { useQuery } from '@tanstack/react-query'
import type {
  TransactionFilter,
  TransactionSearchRequest,
  TransactionSearchResponse,
} from '@/lib/parking-service/types'
import type { Transaction } from '@/lib/parking-service/types/transaction.types'
import { transactionService } from '@/lib/parking-service/services/transaction.service'

/**
 * Query keys cho transaction
 */
export const TRANSACTION_KEYS = {
  all: ['transactions'] as const,
  renewalHistory: (vehicleId: string) =>
    [...TRANSACTION_KEYS.all, 'renewal-history', vehicleId] as const,
}

/**
 * Hook để lấy lịch sử gia hạn của phương tiện
 */
export function useVehicleRenewalHistory(vehicleId: string) {
  return useQuery({
    queryKey: TRANSACTION_KEYS.renewalHistory(vehicleId),
    queryFn: async () => {
      if (!vehicleId) return []
      return await transactionService.getVehicleRenewalHistory(vehicleId)
    },
    enabled: !!vehicleId,
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}

export type { Transaction }

// Interface cho filters transaction trong UI - cập nhật theo thiết kế mới
export interface TransactionFilters {
  pageIndex: number
  pageSize: number
  fromDate?: string
  toDate?: string
  searchKeyword?: string // Từ khóa tìm kiếm trong code, createdBy, description
  method?: '0' | '1' | '2' | '3' // 0: Tiền mặt, 1: Quét QR Vimo, 2: Thẻ ngân hàng, 3: Epass
  targetType?: '0' | '1' | '2' // 0: Thanh toán trước, 1: Thanh toán khi ra, 2: Gia hạn phương tiện
  status?: '0' | '1' | '2' | '3' // 0: Thành công, 1: Đang chờ, 2: Đã huỷ, 3: Thất bại
  creator?: string // Người tạo
  showOnlyPositiveAmount?: boolean // Chỉ hiển thị giao dịch có giá trị lớn hơn 0
}

/**
 * Hook để tìm kiếm transactions với filters
 * @param filters - Filters cho việc tìm kiếm
 * @returns React Query result với transaction data
 */
export function useTransactions(filters: TransactionFilters) {
  return useQuery({
    queryKey: ['transactions', 'search', filters],
    queryFn: async (): Promise<TransactionSearchResponse> => {
      // Sử dụng buildTransactionSearchRequest method từ TransactionService
      const searchRequest = transactionService.buildTransactionSearchRequest({
        pageIndex: filters.pageIndex,
        pageSize: filters.pageSize,
        fromDate: filters.fromDate,
        toDate: filters.toDate,
        searchKeyword: filters.searchKeyword,
        method: filters.method,
        targetType: filters.targetType,
        status: filters.status,
        creator: filters.creator,
        showOnlyPositiveAmount: filters.showOnlyPositiveAmount,
      })

      return await transactionService.searchTransactions(searchRequest)
    },
    enabled: true,
    staleTime: 30000, // Cache trong 30 giây
    refetchOnWindowFocus: false,
  })
}

/**
 * Hook để lấy thống kê doanh thu theo khoảng thời gian
 * @param fromDate - Từ ngày
 * @param toDate - Đến ngày
 * @returns Thống kê doanh thu
 */
export function useRevenueStats(fromDate?: string, toDate?: string) {
  const filters: TransactionFilters = {
    pageIndex: 0,
    pageSize: 1000, // Lấy nhiều record để tính thống kê
    fromDate,
    toDate,
  }

  const { data, isLoading, error } = useTransactions(filters)

  // Tính toán các thống kê doanh thu
  const stats = data?.data
    ? {
        totalTransactions: data.data.length,
        totalRevenue: data.data.reduce(
          (sum, transaction) => sum + (transaction.amount || 0),
          0,
        ),
        revenueByMethod: {
          CASH: data.data
            .filter((t) => t.method === 0)
            .reduce((sum, t) => sum + (t.amount || 0), 0),
          QR: data.data
            .filter((t) => t.method === 1)
            .reduce((sum, t) => sum + (t.amount || 0), 0),
          CARD: data.data
            .filter((t) => t.method === 2)
            .reduce((sum, t) => sum + (t.amount || 0), 0),
          EPASS: data.data
            .filter((t) => t.method === 3)
            .reduce((sum, t) => sum + (t.amount || 0), 0),
        },
        revenueByTargetType: {
          '0': data.data
            .filter((t) => t.targetType === 0)
            .reduce((sum, t) => sum + (t.amount || 0), 0),
          '1': data.data
            .filter((t) => t.targetType === 1)
            .reduce((sum, t) => sum + (t.amount || 0), 0),
          '2': data.data
            .filter((t) => t.targetType === 2)
            .reduce((sum, t) => sum + (t.amount || 0), 0),
        },
        successfulTransactions: data.data.filter((t) => t.status === 0).length,
        pendingTransactions: data.data.filter((t) => t.status === 1).length,
        canceledTransactions: data.data.filter((t) => t.status === 2).length,
        failedTransactions: data.data.filter((t) => t.status === 3).length,
      }
    : null

  return {
    stats,
    isLoading,
    error,
  }
}

/**
 * Hook để tìm kiếm transactions theo targetIds (entryId hoặc exitId)
 * @param targetIds - Danh sách các targetIds cần tìm
 * @returns React Query result với transaction data
 */
export function useTransactionsByTargetIds(
  targetIds: Array<string | null | undefined>,
) {
  // Lọc bỏ các targetIds null/undefined
  const validTargetIds = targetIds.filter((id): id is string => !!id)

  return useQuery({
    queryKey: ['transactions', 'search-by-target-ids', validTargetIds],
    queryFn: async (): Promise<TransactionSearchResponse> => {
      // Xây dựng filter object với OR operator cho targetIds
      const filterObject: TransactionFilter = {
        or: validTargetIds.map((targetId) => ({
          queryType: 'TEXT',
          operation: 'eq',
          queryKey: 'targetId',
          queryValue: targetId,
        })),
      }

      // Xây dựng request theo đúng format API
      const searchRequest: TransactionSearchRequest = {
        paging: false,
        pageIndex: 0,
        pageSize: 1000,
        filter: JSON.stringify(filterObject),
        sorts: 'createdUtc=desc',
      }

      return await transactionService.searchTransactions(searchRequest)
    },
    enabled: validTargetIds.length > 0,
    staleTime: 30000, // Cache trong 30 giây
    refetchOnWindowFocus: false,
  })
}
