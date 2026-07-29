import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  CreateEncodingDeviceDto,
  GetEncodingDevicesParams,
  OnlineDevice,
  UpdateEncodingDeviceDto,
} from '@/types/encoding-device.types'
import { encodingDeviceService } from '@/lib/encoding-device-service'

// Query keys
export const encodingDeviceKeys = {
  all: ['encodingDevices'] as const,
  lists: () => [...encodingDeviceKeys.all, 'list'] as const,
  list: (params: GetEncodingDevicesParams) =>
    [...encodingDeviceKeys.lists(), params] as const,
  details: () => [...encodingDeviceKeys.all, 'detail'] as const,
  detail: (id: string) => [...encodingDeviceKeys.details(), id] as const,
  onlineDevices: () => [...encodingDeviceKeys.all, 'online'] as const,
}

// Hook để lấy danh sách encoding devices với filtering
export const useEncodingDevices = (params: GetEncodingDevicesParams = {}) => {
  return useQuery({
    queryKey: encodingDeviceKeys.list(params),
    queryFn: () => encodingDeviceService.getEncodingDevices(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook để lấy encoding device theo ID
export const useEncodingDevice = (id: string) => {
  return useQuery({
    queryKey: encodingDeviceKeys.detail(id),
    queryFn: () => encodingDeviceService.getEncodingDeviceById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook để lấy danh sách online devices (legacy compatibility)
export const useOnlineDevices = () => {
  return useQuery({
    queryKey: encodingDeviceKeys.onlineDevices(),
    queryFn: encodingDeviceService.getOnlineDevices,
    staleTime: 30 * 1000, // 30 seconds
  })
}

// Hook để tạo encoding device mới
export const useCreateEncodingDevice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateEncodingDeviceDto) =>
      encodingDeviceService.createEncodingDevice(data),
    onSuccess: () => {
      // Invalidate và refetch encoding devices list
      queryClient.invalidateQueries({ queryKey: encodingDeviceKeys.lists() })
    },
  })
}

// Hook để thêm encoding device (legacy compatibility)
export const useAddEncodingDevice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: encodingDeviceService.addEncodingDevice,
    onSuccess: () => {
      // Invalidate và refetch encoding devices list
      queryClient.invalidateQueries({ queryKey: encodingDeviceKeys.lists() })
    },
  })
}

// Hook để cập nhật encoding device
export const useUpdateEncodingDevice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEncodingDeviceDto }) =>
      encodingDeviceService.updateEncodingDevice(id, data),
    onSuccess: (updatedDevice) => {
      // Invalidate và refetch encoding devices list
      queryClient.invalidateQueries({ queryKey: encodingDeviceKeys.lists() })
      // Update cached device detail
      queryClient.setQueryData(
        encodingDeviceKeys.detail(updatedDevice.id),
        updatedDevice,
      )
    },
  })
}

// Hook để xóa encoding device
export const useDeleteEncodingDevice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => encodingDeviceService.deleteEncodingDevice(id),
    onSuccess: () => {
      // Invalidate và refetch encoding devices list
      queryClient.invalidateQueries({ queryKey: encodingDeviceKeys.lists() })
    },
  })
}

// Hook để xóa nhiều encoding devices cùng lúc
export const useDeleteEncodingDevices = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ids: Array<string>) =>
      encodingDeviceService.deleteEncodingDevices(ids),
    onSuccess: () => {
      // Invalidate và refetch encoding devices list
      queryClient.invalidateQueries({ queryKey: encodingDeviceKeys.lists() })
    },
  })
}

// Hook để test connection với device
export const useTestDeviceConnection = () => {
  return useMutation({
    mutationFn: (id: string) => encodingDeviceService.testDeviceConnection(id),
  })
}

// Hook để assign area cho device
export const useAssignAreaToDevice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, areaId }: { id: string; areaId: string }) =>
      encodingDeviceService.assignAreaToDevice(id, areaId),
    onSuccess: (updatedDevice) => {
      // Invalidate và refetch encoding devices list
      queryClient.invalidateQueries({ queryKey: encodingDeviceKeys.lists() })
      // Update cached device detail
      queryClient.setQueryData(
        encodingDeviceKeys.detail(updatedDevice.id),
        updatedDevice,
      )
    },
  })
}

// Hook để remove area từ device
export const useRemoveAreaFromDevice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => encodingDeviceService.removeAreaFromDevice(id),
    onSuccess: (updatedDevice) => {
      // Invalidate và refetch encoding devices list
      queryClient.invalidateQueries({ queryKey: encodingDeviceKeys.lists() })
      // Update cached device detail
      queryClient.setQueryData(
        encodingDeviceKeys.detail(updatedDevice.id),
        updatedDevice,
      )
    },
  })
}

// Hook để assign cameras vào encoding device
export const useAssignCamerasToDevice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      deviceId,
      cameraIds,
    }: {
      deviceId: string
      cameraIds: Array<string>
    }) => encodingDeviceService.assignCamerasToDevice(deviceId, cameraIds),
    onSuccess: () => {
      // Invalidate relevant queries sau khi assign cameras
      queryClient.invalidateQueries({ queryKey: encodingDeviceKeys.lists() })
      queryClient.invalidateQueries({ queryKey: ['camera-devices'] })
    },
  })
}

// Hook để refresh online devices (legacy compatibility)
export const useRefreshOnlineDevices = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: encodingDeviceService.refreshOnlineDevices,
    onSuccess: (data) => {
      // Cập nhật cache với data mới
      queryClient.setQueryData(encodingDeviceKeys.onlineDevices(), data)
    },
  })
}

// Hook để thêm device từ online devices list (legacy compatibility)
export const useAddFromOnlineDevice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      onlineDevice,
      deviceName,
    }: {
      onlineDevice: OnlineDevice
      deviceName: string
    }) => encodingDeviceService.addFromOnlineDevice(onlineDevice, deviceName),
    onSuccess: () => {
      // Invalidate và refetch cả encoding devices list và online devices list
      queryClient.invalidateQueries({ queryKey: encodingDeviceKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: encodingDeviceKeys.onlineDevices(),
      })
    },
  })
}

// Hook để health check
export const useEncodingDevicesHealthCheck = () => {
  return useQuery({
    queryKey: [...encodingDeviceKeys.all, 'health'],
    queryFn: encodingDeviceService.healthCheck,
    staleTime: 60 * 1000, // 1 minute
    retry: 1,
  })
}
