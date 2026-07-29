import { useQuery } from '@tanstack/react-query'
import type { Voucher } from '@/lib/parking-service/types'
import { VoucherService } from '@/lib/parking-service/services'

/**
 * Hook để lấy danh sách voucher types cho dropdown filter
 * Sử dụng VoucherService từ parking-service
 */
export const useVoucherTypes = () => {
  const voucherService = new VoucherService()

  const {
    data: voucherTypes,
    isLoading,
    error,
    refetch,
  } = useQuery<Array<Voucher>>({
    queryKey: ['voucher-types'],
    queryFn: async () => {
      const result = await voucherService.getAllVoucherTypes()
      return result
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
  })

  // Transform voucher types to dropdown options
  const voucherOptions =
    voucherTypes?.map((voucher) => ({
      value: voucher.id,
      label: voucher.name,
      code: voucher.id, // Sử dụng ID làm code tạm thời
      voucher: voucher, // Bao gồm toàn bộ voucher data
    })) || []

  return {
    voucherTypes,
    voucherOptions,
    isLoading,
    error,
    refetch,
  }
}

/**
 * Hook để lấy danh sách voucher types formatted cho MultiSelect component
 * Trả về format { id, name } phù hợp với MultiSelect
 */
export const useVoucherTypesForMultiSelect = () => {
  const { voucherTypes, isLoading, error, refetch } = useVoucherTypes()

  // Transform voucher types to MultiSelect format
  const voucherOptionsForMultiSelect =
    voucherTypes?.map((voucher) => ({
      id: voucher.id,
      name: voucher.name,
    })) || []

  return {
    voucherTypes,
    voucherOptionsForMultiSelect,
    isLoading,
    error,
    refetch,
  }
}

/**
 * Hook để fetch users từ parking-service
 * Sử dụng VoucherService từ parking-service (vì có method getAllUsers)
 */
export function useUsers() {
  // Tạo instance của VoucherService
  const voucherService = new VoucherService()

  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      try {
        // Sử dụng method getAllUsers từ VoucherService
        const result = await voucherService.getAllUsers()

        // Transform data thành format cho dropdown
        const options = result.map((user: any) => {
          // Sử dụng đúng fields từ API response
          const label =
            user.upn || // Username như "admin"
            user.group?.name || // Group name như "Administrator"
            user.id || // ID làm fallback
            'Unknown User'

          // Sử dụng upn (username) làm value để gửi lên API, không phải ID
          const value = user.upn || user.id

          return {
            value,
            label,
          }
        })

        return options
      } catch (error) {
        console.error('❌ useUsers - Error:', error)
        throw error
      }
    },
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}
