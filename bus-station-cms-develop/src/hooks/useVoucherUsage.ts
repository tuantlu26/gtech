import { useQuery } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import type {
  VoucherUsageSearchParams,
  VoucherUsageSearchResponse,
} from '@/lib/parking-service/types'
import { voucherUsageService } from '@/lib/parking-service/services'

// Interface cho filters
export interface VoucherUsageFilters {
  pageIndex?: number
  pageSize?: number
  searchText?: string
  voucherIds?: Array<string> // Thay đổi từ voucherName thành voucherIds
  appliedBy?: Array<string>
  fromDate?: string
  toDate?: string
  minDiscountAmount?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// Interface cho statistics
export interface VoucherUsageStats {
  totalUsedVouchers: number
  totalDiscountAmount: number
}

// Hook chính cho voucher usage
export const useVoucherUsage = (filters: VoucherUsageFilters = {}) => {
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Xây dựng query key
  const queryKey = ['voucher-usage', filters]

  // Query để fetch voucher usage data
  const {
    data: apiResponse,
    isLoading,
    error,
    refetch,
  } = useQuery<VoucherUsageSearchResponse>({
    queryKey,
    queryFn: async () => {
      const searchParams: VoucherUsageSearchParams = {
        pageIndex: filters.pageIndex || 0,
        pageSize: filters.pageSize || 10,
        searchText: filters.searchText || '',
        fromDate: filters.fromDate,
        toDate: filters.toDate,
        sortBy: filters.sortBy || 'd.created_utc',
        sortOrder: filters.sortOrder || 'desc',
        appliedBy: filters.appliedBy || [],
        voucherIds: filters.voucherIds || [], // Thêm voucherIds vào search params
      }

      console.log('searchParams', searchParams)

      if (filters.minDiscountAmount) {
        searchParams.minDiscountAmount = filters.minDiscountAmount
      }

      const result =
        await voucherUsageService.searchVoucherUsageSimple(searchParams)
      return result
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  })

  // Map API response to our expected format
  const voucherUsageData = apiResponse
    ? {
        items: apiResponse.data || [], // Map "data" to "items"
        totalCount: apiResponse.data?.length || 0, // Calculate from data length since API may not provide totalCount
        pageIndex: apiResponse.pageIndex || 0,
        pageSize: apiResponse.pageSize || 10,
        totalPages: Math.ceil(
          (apiResponse.data?.length || 0) / (apiResponse.pageSize || 10),
        ),
        hasNextPage: false, // Calculate based on actual data
        hasPreviousPage: (apiResponse.pageIndex || 0) > 0,
      }
    : undefined

  // Tính toán statistics từ dữ liệu
  const stats: VoucherUsageStats = {
    totalUsedVouchers: voucherUsageData?.totalCount || 0,
    totalDiscountAmount: voucherUsageData?.items
      ? voucherUsageData.items.reduce(
          (sum, item) => sum + (item.amount || 0), // Use "amount" field from API
          0,
        )
      : 0,
  }

  // Refresh function
  const refresh = useCallback(async () => {
    setIsRefreshing(true)
    try {
      await refetch()
    } finally {
      setIsRefreshing(false)
    }
  }, [refetch])

  // Apply filters to data
  const filteredData = voucherUsageData?.items || []

  console.log('📊 Final data mapping result:', {
    originalApiData: apiResponse?.data?.length || 0,
    mappedItems: voucherUsageData?.items?.length || 0,
    finalFilteredItems: filteredData.length,
    totalCount: voucherUsageData?.totalCount,
    appliedFilters: filters,
    sampleMappedItem: voucherUsageData?.items?.[0],
    sampleApiItem: apiResponse?.data?.[0],
  })

  return {
    voucherUsageData: voucherUsageData
      ? {
          ...voucherUsageData,
          items: filteredData,
        }
      : undefined,
    stats,
    isLoading,
    isRefreshing,
    error,
    refresh,
  }
}

// Hook để lấy một voucher usage theo ID
export const useVoucherUsageById = (id: string | null) => {
  return useQuery({
    queryKey: ['voucher-usage', id],
    queryFn: () => voucherUsageService.getVoucherUsageById(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  })
}
