import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  BusSchedule,
  CreateBusScheduleRequest,
  SearchBusScheduleParams,
  UpdateBusScheduleRequest,
} from '@/types/bus-schedule.types'
import { busSchedulesService } from '@/lib/bus-schedules-service'

// Hook để lấy danh sách lịch trình xe buýt
export const useBusSchedules = (busId?: string) => {
  return useQuery<Array<BusSchedule>, Error>({
    queryKey: ['bus-schedules', busId],
    queryFn: () => busSchedulesService.getSchedules(busId),
    staleTime: 5 * 60 * 1000, // 5 phút
  })
}

// Hook để lấy chi tiết lịch trình theo ID
export const useBusSchedule = (scheduleId: string) => {
  return useQuery<BusSchedule, Error>({
    queryKey: ['bus-schedule', scheduleId],
    queryFn: () => busSchedulesService.getScheduleById(scheduleId),
    enabled: !!scheduleId,
    staleTime: 5 * 60 * 1000,
  })
}

// Hook để tìm kiếm lịch trình
export const useSearchBusSchedules = (params: SearchBusScheduleParams) => {
  return useQuery<Array<BusSchedule>, Error>({
    queryKey: ['bus-schedules-search', params],
    queryFn: () => busSchedulesService.searchSchedules(params),
    enabled: !!(params.fromPlaceId && params.toPlaceId),
    staleTime: 2 * 60 * 1000, // 2 phút cho search
  })
}

// Hook để lấy danh sách lịch trình hoạt động
export const useActiveBusSchedules = () => {
  return useQuery<Array<BusSchedule>, Error>({
    queryKey: ['bus-schedules-active'],
    queryFn: () => busSchedulesService.getActiveSchedules(),
    staleTime: 5 * 60 * 1000,
  })
}

// Hook để tạo lịch trình mới
export const useCreateBusSchedule = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateBusScheduleRequest) =>
      busSchedulesService.createSchedule(data),
    onSuccess: (data) => {
      // Invalidate và refetch related queries
      queryClient.invalidateQueries({ queryKey: ['bus-schedules'] })

      toast.success('Tạo lịch trình thành công!', {
        description: `Lịch trình ${data.departure_time} đã được thêm`,
      })
    },
    onError: (error) => {
      toast.error('Tạo lịch trình thất bại', {
        description: error.message,
      })
    },
  })
}

// Hook để cập nhật lịch trình
export const useUpdateBusSchedule = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      scheduleId,
      data,
    }: {
      scheduleId: string
      data: UpdateBusScheduleRequest
    }) => busSchedulesService.updateSchedule(scheduleId, data),
    onSuccess: (data) => {
      // Update cache
      queryClient.setQueryData(['bus-schedules', data.id], data)
      queryClient.invalidateQueries({ queryKey: ['bus-schedules'] })
      queryClient.invalidateQueries({ queryKey: ['bus-schedule', data.id] })

      toast.success('Cập nhật lịch trình thành công!')
    },
    onError: (error) => {
      toast.error('Cập nhật lịch trình thất bại', {
        description: error.message,
      })
    },
  })
}

// Hook để xóa lịch trình
export const useDeleteBusSchedule = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (scheduleId: string) =>
      busSchedulesService.deleteSchedule(scheduleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bus-schedules'] })
      toast.success('Xóa lịch trình thành công!')
    },
    onError: (error) => {
      toast.error('Xóa lịch trình thất bại', {
        description: error.message,
      })
    },
  })
}

// Hook để kích hoạt lịch trình
export const useActivateSchedule = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (scheduleId: string) =>
      busSchedulesService.activateSchedule(scheduleId),
    onSuccess: (data) => {
      // Update cache
      queryClient.setQueryData(['bus-schedules', data.id], data)
      queryClient.invalidateQueries({ queryKey: ['bus-schedules'] })
      queryClient.invalidateQueries({ queryKey: ['bus-schedule', data.id] })

      toast.success('Kích hoạt lịch trình thành công!')
    },
    onError: (error) => {
      toast.error('Kích hoạt lịch trình thất bại', {
        description: error.message,
      })
    },
  })
}

// Hook để vô hiệu hóa lịch trình
export const useDeactivateSchedule = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (scheduleId: string) =>
      busSchedulesService.deactivateSchedule(scheduleId),
    onSuccess: (data) => {
      // Update cache
      queryClient.setQueryData(['bus-schedules', data.id], data)
      queryClient.invalidateQueries({ queryKey: ['bus-schedules'] })
      queryClient.invalidateQueries({ queryKey: ['bus-schedule', data.id] })

      toast.success('Vô hiệu hóa lịch trình thành công!')
    },
    onError: (error) => {
      toast.error('Vô hiệu hóa lịch trình thất bại', {
        description: error.message,
      })
    },
  })
}
