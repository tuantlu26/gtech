import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  Bus,
  BusImage,
  CreateBusRequest,
  UpdateBusRequest,
} from '@/types/fleet-bus.types'
import { fleetBusesService } from '@/lib/fleet-buses-service'

// Hook để lấy danh sách xe buýt trong nhà xe
export const useFleetBuses = (fleetId: string) => {
  return useQuery<Array<Bus>, Error>({
    queryKey: ['fleets', fleetId, 'buses'],
    queryFn: () => fleetBusesService.getBuses(fleetId),
    enabled: !!fleetId,
    staleTime: 5 * 60 * 1000, // 5 phút
  })
}

// Hook để lấy chi tiết xe buýt theo ID
export const useFleetBus = (fleetId: string, busId: string) => {
  return useQuery<Bus, Error>({
    queryKey: ['fleets', fleetId, 'buses', busId],
    queryFn: () => fleetBusesService.getBusById(fleetId, busId),
    enabled: !!(fleetId && busId),
    staleTime: 5 * 60 * 1000,
  })
}

// Hook để tạo xe buýt mới
export const useCreateFleetBus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      fleetId,
      data,
    }: {
      fleetId: string
      data: CreateBusRequest
    }) => fleetBusesService.createBus(fleetId, data),
    onSuccess: (data, variables) => {
      // Invalidate and refetch buses list
      queryClient.invalidateQueries({
        queryKey: ['fleets', variables.fleetId, 'buses'],
      })

      toast.success('Tạo xe buýt thành công!', {
        description: `Xe ${data.license_plate || 'mới'} đã được thêm vào nhà xe`,
      })
    },
    onError: (error) => {
      toast.error('Tạo xe buýt thất bại', {
        description: error.message,
      })
    },
  })
}

// Hook để cập nhật xe buýt
export const useUpdateFleetBus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      fleetId,
      busId,
      data,
    }: {
      fleetId: string
      busId: string
      data: UpdateBusRequest
    }) => fleetBusesService.updateBus(fleetId, busId, data),
    onSuccess: (data, variables) => {
      // Update cache for specific bus
      queryClient.setQueryData(
        ['fleets', variables.fleetId, 'buses', variables.busId],
        data,
      )
      // Invalidate buses list
      queryClient.invalidateQueries({
        queryKey: ['fleets', variables.fleetId, 'buses'],
      })

      toast.success('Cập nhật xe buýt thành công!')
    },
    onError: (error) => {
      toast.error('Cập nhật xe buýt thất bại', {
        description: error.message,
      })
    },
  })
}

// Hook để xóa xe buýt
export const useDeleteFleetBus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ fleetId, busId }: { fleetId: string; busId: string }) =>
      fleetBusesService.deleteBus(fleetId, busId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['fleets', variables.fleetId, 'buses'],
      })
      toast.success('Xóa xe buýt thành công!')
    },
    onError: (error) => {
      toast.error('Xóa xe buýt thất bại', {
        description: error.message,
      })
    },
  })
}

// Hook để lấy danh sách ảnh xe buýt
export const useBusImages = (fleetId: string, busId: string) => {
  return useQuery<Array<BusImage>, Error>({
    queryKey: ['fleets', fleetId, 'buses', busId, 'images'],
    queryFn: () => fleetBusesService.getBusImages(fleetId, busId),
    enabled: !!(fleetId && busId),
    staleTime: 5 * 60 * 1000,
  })
}

// Hook để upload ảnh xe buýt
export const useUploadBusImage = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      fleetId,
      busId,
      file,
      generateWebP = true,
    }: {
      fleetId: string
      busId: string
      file: File
      generateWebP?: boolean
    }) => fleetBusesService.uploadBusImage(fleetId, busId, file, generateWebP),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          'fleets',
          variables.fleetId,
          'buses',
          variables.busId,
          'images',
        ],
      })
      toast.success('Upload ảnh thành công!')
    },
    onError: (error) => {
      toast.error('Upload ảnh thất bại', {
        description: error.message,
      })
    },
  })
}

// Hook để xóa ảnh xe buýt
export const useDeleteBusImage = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      fleetId,
      busId,
      imageId,
    }: {
      fleetId: string
      busId: string
      imageId: string
    }) => fleetBusesService.deleteBusImage(fleetId, busId, imageId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          'fleets',
          variables.fleetId,
          'buses',
          variables.busId,
          'images',
        ],
      })
      toast.success('Xóa ảnh thành công!')
    },
    onError: (error) => {
      toast.error('Xóa ảnh thất bại', {
        description: error.message,
      })
    },
  })
}
