import { useQuery } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import type {
  BlacklistedVehicleFilters,
} from '@/types/blacklisted-vehicle.types'
import { blacklistedVehicleService } from '@/lib/blacklisted-vehicle-service'

/**
 * Hook để quản lý data và state cho blacklisted vehicles
 * Sử dụng React Query để cache và manage API calls
 */
export const useBlacklistedVehicles = () => {
  // State để quản lý filters
  const [filters, setFilters] = useState<BlacklistedVehicleFilters>({
    searchTerm: '',
    pageIndex: 0,
    pageSize: 10,
  })

  // Query để fetch data từ API
  const {
    data: blacklistedData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['blacklisted-vehicles', filters],
    queryFn: () => blacklistedVehicleService.searchBlacklistedVehicles(filters),
    enabled: true, // Luôn enabled để tự động fetch khi filters thay đổi
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  // Utility functions để update filters
  const updateFilters = useCallback((newFilters: Partial<BlacklistedVehicleFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters({
      searchTerm: '',
      pageIndex: 0,
      pageSize: 10,
    })
  }, [])

  // Pagination helpers
  const goToPage = useCallback((page: number) => {
    // Convert 1-based UI page to 0-based API pageIndex
    setFilters(prev => ({ ...prev, pageIndex: page - 1 }))
  }, [])

  const setPageSize = useCallback((size: number) => {
    setFilters(prev => ({ ...prev, pageSize: size, pageIndex: 0 }))
  }, [])

  const setSearchTerm = useCallback((term: string) => {
    setFilters(prev => {
      // Only reset to page 1 if the search term actually changed
      if (prev.searchTerm === term) {
        return prev // No change needed
      }
      return { ...prev, searchTerm: term, pageIndex: 0 }
    })
  }, [])



  return {
    // Data
    blacklistedVehicles: blacklistedData?.data || [],
    totalCount: blacklistedData?.totalCount || 0,
    totalPages: blacklistedData?.totalPage || 0,
    // Convert 0-based API pageIndex to 1-based UI page
    currentPage: (blacklistedData?.pageIndex || 0) + 1,
    pageSize: blacklistedData?.pageSize || 10,

    // Loading states
    isLoading,
    error,

    // Filter states
    filters,

    // Actions
    updateFilters,
    resetFilters,
    refetch: useCallback(() => refetch(), [refetch]),

    // Pagination actions
    goToPage,
    setPageSize,
    setSearchTerm,
  }
}

/**
 * Hook để get detail của một blacklisted vehicle
 * @param id - ID của vehicle
 */
export const useBlacklistedVehicleDetail = (id: string) => {
  return useQuery({
    queryKey: ['blacklisted-vehicle-detail', id],
    queryFn: () => blacklistedVehicleService.getBlacklistedVehicleById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })
}