import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  ArrivalTimeInfo,
  BusDropoff,
  CreateBusDropoffRequest,
  UpdateBusDropoffRequest,
} from '@/types/bus-dropoff.types'
import { busDropoffsService } from '@/lib/bus-dropoffs-service'

// Hook lấy danh sách điểm dừng theo lịch trình
export const useBusDropoffs = (
  busId: string,
  scheduleId: string,
  departureDate?: string,
) => {
  return useQuery<Array<BusDropoff>, Error>({
    queryKey: ['bus-dropoffs', busId, scheduleId, departureDate],
    queryFn: () =>
      busDropoffsService.getDropoffs(busId, scheduleId, departureDate),
    enabled: !!(busId && scheduleId),
    staleTime: 5 * 60 * 1000, // 5 phút
  })
}

// Hook lấy chi tiết điểm dừng
export const useBusDropoff = (
  busId: string,
  scheduleId: string,
  dropoffId: string,
) => {
  return useQuery<BusDropoff, Error>({
    queryKey: ['bus-dropoffs', busId, scheduleId, dropoffId],
    queryFn: () =>
      busDropoffsService.getDropoffById(busId, scheduleId, dropoffId),
    enabled: !!(busId && scheduleId && dropoffId),
    staleTime: 5 * 60 * 1000,
  })
}

// Hook tạo điểm dừng mới
export const useCreateBusDropoff = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      busId,
      scheduleId,
      data,
    }: {
      busId: string
      scheduleId: string
      data: CreateBusDropoffRequest
    }) => busDropoffsService.createDropoff(busId, scheduleId, data),
    onSuccess: (data) => {
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['bus-dropoffs'] })

      // Toast notification
      console.log(
        `Điểm dừng tại ${data.arrival_place?.name || data.location_name || 'vị trí mới'} đã được thêm`,
      )
    },
    onError: (error) => {
      toast.error('Tạo điểm dừng thất bại', {
        description: error.message,
      })
    },
  })
}

// Hook cập nhật điểm dừng
export const useUpdateBusDropoff = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      busId,
      scheduleId,
      dropoffId,
      data,
    }: {
      busId: string
      scheduleId: string
      dropoffId: string
      data: UpdateBusDropoffRequest
    }) => busDropoffsService.updateDropoff(busId, scheduleId, dropoffId, data),
    onSuccess: (data, variables) => {
      // Update cache cho điểm dừng cụ thể
      queryClient.setQueryData(
        [
          'bus-dropoffs',
          variables.busId,
          variables.scheduleId,
          variables.dropoffId,
        ],
        data,
      )
      // Invalidate danh sách
      queryClient.invalidateQueries({
        queryKey: ['bus-dropoffs', variables.busId, variables.scheduleId],
      })

      toast.success('Cập nhật điểm dừng thành công!')
    },
    onError: (error) => {
      toast.error('Cập nhật điểm dừng thất bại', {
        description: error.message,
      })
    },
  })
}

// Hook xóa điểm dừng
export const useDeleteBusDropoff = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      busId,
      scheduleId,
      dropoffId,
    }: {
      busId: string
      scheduleId: string
      dropoffId: string
    }) => {
      await busDropoffsService.deleteDropoff(busId, scheduleId, dropoffId)
    },
    onSuccess: (_, { busId, scheduleId }) => {
      // Invalidate các query liên quan
      queryClient.invalidateQueries({
        queryKey: ['bus-dropoffs', busId, scheduleId],
      })
      queryClient.invalidateQueries({ queryKey: ['schedules'] })
      toast.success('Xóa điểm dừng thành công!')
    },
    onError: (error) => {
      toast.error('Xóa điểm dừng thất bại', {
        description: error.message,
      })
    },
  })
}

// Hook để cập nhật thứ tự điểm dừng
export const useUpdateDropoffsOrder = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      busId,
      scheduleId,
      dropoffOrders,
    }: {
      busId: string
      scheduleId: string
      dropoffOrders: Array<string>
    }) => {
      return busDropoffsService.updateDropoffsOrder(
        busId,
        scheduleId,
        dropoffOrders,
      )
    },
    onSuccess: (_, { busId, scheduleId }) => {
      // Invalidate các query liên quan
      queryClient.invalidateQueries({
        queryKey: ['bus-dropoffs', busId, scheduleId],
      })
      queryClient.invalidateQueries({ queryKey: ['schedules'] })
      toast.success('Cập nhật thứ tự điểm dừng thành công!')
    },
    onError: (error) => {
      toast.error('Cập nhật thứ tự điểm dừng thất bại', {
        description: error.message,
      })
    },
  })
}

// Hook tính toán thời gian đến
export const useCalculateArrivalTime = (
  busId: string,
  scheduleId: string,
  dropoffId: string,
  departureDate: string,
) => {
  return useQuery<ArrivalTimeInfo, Error>({
    queryKey: [
      'bus-dropoffs',
      'arrival-time',
      busId,
      scheduleId,
      dropoffId,
      departureDate,
    ],
    queryFn: () =>
      busDropoffsService.calculateArrivalTime(
        busId,
        scheduleId,
        dropoffId,
        departureDate,
      ),
    enabled: !!(busId && scheduleId && dropoffId && departureDate),
    staleTime: 10 * 60 * 1000, // 10 phút vì thời gian đến ít thay đổi
  })
}
