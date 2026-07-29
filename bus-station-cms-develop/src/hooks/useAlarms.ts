import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AlarmQueryParams } from '@/lib/parking-service/types'
import { alarmService } from '@/lib/parking-service/services'
import { CustomerService } from '@/lib/parking-service/services/customer.service'

// Interface cho access-key collection trong warning events (đúng endpoint)
interface IdentityGroupForWarning {
  id: string
  name: string
  code: string
  vehicleType: number
  enabled: boolean
  attributes: Array<{
    id: string
    collectionId: string
    code: string
    value: string
  }>
  // Computed properties từ attributes
  type?: string // VIP, MONTHLY, daily
  vehicleTypeLabel?: string // Ô tô, Xe máy
}

/**
 * Hook để tìm kiếm alarms với phân trang và bộ lọc
 * @param params Query parameters cho filtering và pagination
 * @returns Query result với danh sách alarms
 */
export const useAlarms = (params: AlarmQueryParams = {}) => {
  // Sử dụng params từ UI, không cần thêm default date range ở đây nữa
  // vì đã được xử lý trong UI component
  const finalParams = params

  return useQuery({
    queryKey: ['alarms', finalParams],
    queryFn: () => alarmService.searchAlarms(finalParams),
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}

/**
 * Hook để lấy thông tin chi tiết một alarm theo ID
 * @param alarmId ID của alarm cần lấy thông tin
 * @returns Query result với thông tin alarm
 */
export const useAlarmDetail = (alarmId: string) => {
  return useQuery({
    queryKey: ['alarm', alarmId],
    queryFn: () => alarmService.getAlarmById(alarmId),
    enabled: !!alarmId,
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}

/**
 * Hook để test alarm service connection
 * @returns Mutation result
 */
export const useTestAlarmService = () => {
  return useMutation({
    mutationFn: () => alarmService.testService(),
  })
}

/**
 * Hook để invalidate alarm queries
 * @returns Function để invalidate queries
 */
export const useInvalidateAlarms = () => {
  const queryClient = useQueryClient()

  return {
    invalidateAlarms: () => {
      queryClient.invalidateQueries({ queryKey: ['alarms'] })
    },
    invalidateAlarmDetail: (alarmId: string) => {
      queryClient.invalidateQueries({ queryKey: ['alarm', alarmId] })
    },
  }
}

/**
 * Hook riêng để lấy danh sách Nhóm định danh cho warning events
 * API format giống web demo: pageSize = 1
 */
export const useIdentityGroupsForWarningEvents = () => {
  return useQuery({
    queryKey: ['identityGroups', 'warning-events'],
    queryFn: async () => {
      const customerService = CustomerService.getInstance()

      // Request body đơn giản như web demo cho access-key-collections
      const requestBody = {
        paging: false,
        filter: null,
        sorts: 'updatedUtc=desc;createdUtc=desc',
      }

      // Sử dụng method protected từ CustomerService cho access-key-collections
      const url = (customerService as any).createUrl(
        '/access-key-collections/search',
      )
      const response = await (customerService as any).makeAuthenticatedRequest(
        url,
        {
          method: 'POST',
          body: JSON.stringify(requestBody),
        },
      )

      if (!response.ok) {
        throw new Error('Failed to fetch identity groups')
      }

      const data = await response.json()

      // Map data từ API response (access-key-collections)
      const identityGroups: Array<IdentityGroupForWarning> = (
        data.data || []
      ).map((item: any) => {
        // Extract type từ attributes array
        const typeAttribute = item.attributes?.find(
          (attr: any) => attr.code === 'type',
        )
        const type = typeAttribute?.value || 'daily'

        // Map vehicle type number sang label
        const vehicleTypeLabel =
          item.vehicleType === 0
            ? 'Ô tô'
            : item.vehicleType === 1
              ? 'Xe máy'
              : 'Xe đạp'

        return {
          id: item.id,
          name: item.name,
          code: item.code,
          vehicleType: item.vehicleType,
          enabled: item.enabled,
          attributes: item.attributes || [],
          type,
          vehicleTypeLabel,
        }
      })

      return identityGroups
    },
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}
