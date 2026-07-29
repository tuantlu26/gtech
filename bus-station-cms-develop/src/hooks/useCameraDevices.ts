import { useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDebounce } from './useDebounce'
import type {
  AssignAreaToCameraDto,
  AssignEncodingDevicesDto,
  CameraDevice,
  CameraFilterParams,
  CameraStatus,
  CreateCameraDto,
  RemoveEncodingDevicesDto,
  UpdateCameraDto,
} from '@/types/camera-device.types'
import type { CameraType } from '@/components/areas/camera-management/types'
import { cameraDevicesService } from '@/lib/camera-devices-service'

// ===== BASIC CAMERA QUERIES =====

// Hook để lấy tất cả cameras với filtering và pagination
export const useCameras = (params: CameraFilterParams = {}) => {
  return useQuery({
    queryKey: ['cameras', params],
    queryFn: async () => {
      const response = await cameraDevicesService.getCameras(params)
      return response
    },
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}

// Hook để lấy cameras theo area ID
export const useCamerasByArea = (areaId?: string | null) => {
  return useQuery({
    queryKey: ['cameras-by-area', areaId],
    queryFn: () => cameraDevicesService.getCamerasByDeviceArea(areaId!),
    enabled: !!areaId,
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}

// Hook để lấy cameras theo encoding device ID
export const useCamerasByEncodingDevice = (encodingDeviceId?: string) => {
  return useQuery({
    queryKey: ['cameras-by-encoding-device', encodingDeviceId],
    queryFn: () =>
      cameraDevicesService.getCamerasByEncodingDevice(encodingDeviceId!),
    enabled: !!encodingDeviceId,
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}

// Hook để lấy camera theo ID
export const useCameraById = (cameraId?: string) => {
  return useQuery({
    queryKey: ['camera', cameraId],
    queryFn: () => cameraDevicesService.getCameraById(cameraId!),
    enabled: !!cameraId,
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}

// ===== CAMERA CRUD MUTATIONS =====

export const useCameraCRUD = () => {
  const queryClient = useQueryClient()

  // Tạo camera mới
  const createCameraMutation = useMutation({
    mutationFn: (data: CreateCameraDto) =>
      cameraDevicesService.createCamera(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] })
      queryClient.invalidateQueries({ queryKey: ['cameras-by-area'] })
    },
  })

  // Cập nhật camera
  const updateCameraMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCameraDto }) =>
      cameraDevicesService.updateCamera(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] })
      queryClient.invalidateQueries({ queryKey: ['cameras-by-area'] })
      queryClient.invalidateQueries({ queryKey: ['camera'] })
    },
  })

  // Xóa camera
  const deleteCameraMutation = useMutation({
    mutationFn: (id: string) => cameraDevicesService.deleteCamera(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] })
      queryClient.invalidateQueries({ queryKey: ['cameras-by-area'] })
    },
  })

  // Xóa nhiều cameras
  const deleteCamerasMutation = useMutation({
    mutationFn: (ids: Array<string>) => cameraDevicesService.deleteCameras(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] })
      queryClient.invalidateQueries({ queryKey: ['cameras-by-area'] })
    },
  })

  // Test connection
  const testConnectionMutation = useMutation({
    mutationFn: (id: string) => cameraDevicesService.testCameraConnection(id),
  })

  return {
    createCamera: createCameraMutation.mutateAsync,
    updateCamera: updateCameraMutation.mutateAsync,
    deleteCamera: deleteCameraMutation.mutateAsync,
    deleteCameras: deleteCamerasMutation.mutateAsync,
    testConnection: testConnectionMutation.mutateAsync,
    createCameraMutation,
    updateCameraMutation,
    deleteCameraMutation,
    deleteCamerasMutation,
    testConnectionMutation,
  }
}

// ===== CAMERA AREA MANAGEMENT =====

export const useCameraAreaManagement = () => {
  const queryClient = useQueryClient()

  // Assign area to camera
  const assignAreaMutation = useMutation({
    mutationFn: ({
      id,
      areaData,
    }: {
      id: string
      areaData: AssignAreaToCameraDto
    }) => cameraDevicesService.assignAreaToCamera(id, areaData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] })
      queryClient.invalidateQueries({ queryKey: ['cameras-by-area'] })
      queryClient.invalidateQueries({ queryKey: ['camera'] })
    },
  })

  return {
    assignArea: assignAreaMutation.mutateAsync,
    assignAreaMutation,
  }
}

// ===== CAMERA ENCODING DEVICE MANAGEMENT =====

export const useCameraEncodingDevices = () => {
  const queryClient = useQueryClient()

  // Get related encoding devices for camera
  const useRelatedEncodingDevices = (cameraId?: string) =>
    useQuery({
      queryKey: ['camera-related-encoding-devices', cameraId],
      queryFn: () => cameraDevicesService.getRelatedEncodingDevices(cameraId!),
      enabled: !!cameraId,
    })

  // Get encoding devices assigned to camera
  const useEncodingDevicesForCamera = (cameraId?: string) =>
    useQuery({
      queryKey: ['camera-encoding-devices', cameraId],
      queryFn: () =>
        cameraDevicesService.getEncodingDevicesForCamera(cameraId!),
      enabled: !!cameraId,
    })

  // Assign encoding devices to camera
  const assignEncodingDevicesMutation = useMutation({
    mutationFn: ({
      id,
      devicesData,
    }: {
      id: string
      devicesData: AssignEncodingDevicesDto
    }) => cameraDevicesService.assignEncodingDevices(id, devicesData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] })
      queryClient.invalidateQueries({
        queryKey: ['camera-related-encoding-devices'],
      })
      queryClient.invalidateQueries({ queryKey: ['camera-encoding-devices'] })
    },
  })

  // Remove encoding devices from camera
  const removeEncodingDevicesMutation = useMutation({
    mutationFn: ({
      id,
      devicesData,
    }: {
      id: string
      devicesData: RemoveEncodingDevicesDto
    }) => cameraDevicesService.removeEncodingDevices(id, devicesData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] })
      queryClient.invalidateQueries({
        queryKey: ['camera-related-encoding-devices'],
      })
      queryClient.invalidateQueries({ queryKey: ['camera-encoding-devices'] })
    },
  })

  return {
    useRelatedEncodingDevices,
    useEncodingDevicesForCamera,
    assignEncodingDevices: assignEncodingDevicesMutation.mutateAsync,
    removeEncodingDevices: removeEncodingDevicesMutation.mutateAsync,
    assignEncodingDevicesMutation,
    removeEncodingDevicesMutation,
  }
}

// ===== CAMERA STREAMING MANAGEMENT =====

export const useCameraStreaming = () => {
  const queryClient = useQueryClient()

  // Get stream status for camera
  const useStreamStatus = (cameraId?: string) =>
    useQuery({
      queryKey: ['camera-stream-status', cameraId],
      queryFn: () => cameraDevicesService.getStreamStatus(cameraId!),
      enabled: !!cameraId,
      refetchInterval: 5000, // Refresh every 5 seconds
    })

  // Get stream debug info for camera
  const useStreamDebug = (cameraId?: string) =>
    useQuery({
      queryKey: ['camera-stream-debug', cameraId],
      queryFn: () => cameraDevicesService.getStreamDebug(cameraId!),
      enabled: !!cameraId,
    })

  // Get all active streams
  const useActiveStreams = () =>
    useQuery({
      queryKey: ['active-streams'],
      queryFn: () => cameraDevicesService.getActiveStreams(),
      refetchInterval: 10000, // Refresh every 10 seconds
    })

  // Start camera stream
  const startStreamMutation = useMutation({
    mutationFn: (id: string) => cameraDevicesService.startStream(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['camera-stream-status'] })
      queryClient.invalidateQueries({ queryKey: ['active-streams'] })
    },
  })

  // Stop camera stream
  const stopStreamMutation = useMutation({
    mutationFn: (id: string) => cameraDevicesService.stopStream(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['camera-stream-status'] })
      queryClient.invalidateQueries({ queryKey: ['active-streams'] })
    },
  })

  // Force stop camera stream
  const forceStopStreamMutation = useMutation({
    mutationFn: (id: string) => cameraDevicesService.forceStopStream(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['camera-stream-status'] })
      queryClient.invalidateQueries({ queryKey: ['active-streams'] })
    },
  })

  // Stop all streams
  const stopAllStreamsMutation = useMutation({
    mutationFn: () => cameraDevicesService.stopAllStreams(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['camera-stream-status'] })
      queryClient.invalidateQueries({ queryKey: ['active-streams'] })
    },
  })

  return {
    useStreamStatus,
    useStreamDebug,
    useActiveStreams,
    startStream: startStreamMutation.mutateAsync,
    stopStream: stopStreamMutation.mutateAsync,
    forceStopStream: forceStopStreamMutation.mutateAsync,
    stopAllStreams: stopAllStreamsMutation.mutateAsync,
    startStreamMutation,
    stopStreamMutation,
    forceStopStreamMutation,
    stopAllStreamsMutation,
  }
}

// ===== UTILITY FUNCTIONS =====

// Hàm tính toán status từ is_active và is_streaming
export const getComputedCameraStatus = (device: CameraDevice): CameraStatus => {
  if (!device.is_active) return 'offline'
  if (device.is_streaming) return 'online'
  return 'maintenance'
}

// Hàm tạo location display
export const getCameraLocationDisplay = (device: CameraDevice): string => {
  if (device.device_area?.area_name) {
    return device.device_area.area_name
  }
  if (device.device_area_id) {
    return `Area ${device.device_area_id}`
  }
  if (device.model) {
    return device.model
  }
  return 'Không xác định'
}

// ===== HOOK WITH FILTERING AND PAGINATION =====

interface UseCameraDevicesWithFiltersParams {
  selectedAreaId?: string | null
  cameraType?: CameraType
}

export const useCameraDevicesWithFilters = (
  params?: UseCameraDevicesWithFiltersParams,
) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<CameraStatus | null>(null)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const isInitialMount = useRef(true)

  // Debounce search term để tránh gọi API liên tục khi user đang typing
  const debouncedSearchTerm = useDebounce(searchTerm, 500)

  // Reset page về 1 khi search term thay đổi (không đợi debounce)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }
    setPage(1)
  }, [searchTerm])

  // Tạo API filter params từ local state
  const apiParams = useMemo<CameraFilterParams>(() => {
    const filters: CameraFilterParams = {
      page,
      limit,
    }

    // Thêm search term đã debounce
    if (debouncedSearchTerm) {
      filters.search = debouncedSearchTerm
    }

    // Thêm device area filter
    if (params?.selectedAreaId) {
      filters.device_area_id = params.selectedAreaId
    }

    if (params?.cameraType) {
      filters.camera_type = params.cameraType
    }

    // Thêm status filter - convert CameraStatus to API params
    if (filterStatus === 'offline') {
      filters.is_active = false
    } else if (filterStatus === 'online') {
      filters.is_active = true
      filters.is_streaming = true
    } else if (filterStatus === 'maintenance') {
      filters.is_active = true
      filters.is_streaming = false
    }

    return filters
  }, [debouncedSearchTerm, filterStatus, page, limit, params?.selectedAreaId])

  // Gọi API với filter params
  const camerasQuery = useCameras(apiParams)
  const cameraListResponse = camerasQuery.data

  // Transform data với computed fields
  const transformedDevices = useMemo(() => {
    if (!cameraListResponse?.cameras) return []

    return cameraListResponse.cameras.map((device) => ({
      ...device,
      // Computed status dựa trên is_active và is_streaming
      status: getComputedCameraStatus(device),
      // Tạo location từ device_area.name hoặc device_area_id hoặc fallback
      location: getCameraLocationDisplay(device),
    }))
  }, [cameraListResponse?.cameras])

  // Tính toán pagination từ API response
  const totalCameras = cameraListResponse?.total || 0
  const totalPages = Math.ceil(totalCameras / limit)

  const handleFilterStatusChange = (status: CameraStatus | null) => {
    setFilterStatus(status)
    setPage(1) // Reset về trang đầu khi filter
  }

  const handleSearchChange = (term: string) => {
    setSearchTerm(term)
    // Page sẽ được reset trong useEffect khi search term thay đổi
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit)
    setPage(1) // Reset về trang đầu khi thay đổi limit
  }

  return {
    // Data
    cameraDevices: transformedDevices,
    filteredDevices: transformedDevices,
    allFilteredDevices: transformedDevices,
    totalCameras,

    // Pagination
    page,
    limit,
    totalPages,

    // Loading states
    isLoading: camerasQuery.isLoading,
    error: camerasQuery.error,

    // Filter states
    searchTerm,
    filterStatus,

    // Handlers
    handleFilterStatusChange,
    handleSearchChange,
    handlePageChange,
    handleLimitChange,
    refetch: camerasQuery.refetch,
  }
}

// ===== LEGACY HOOK FOR BACKWARD COMPATIBILITY =====

interface UseCameraDevicesParams {
  selectedAreaId?: string | null
}

export const useCameraDevices = (params?: UseCameraDevicesParams) => {
  // Sử dụng các hook mới
  const camerasWithFilters = useCameraDevicesWithFilters(params)
  const cameraCRUD = useCameraCRUD()
  const cameraAreaManagement = useCameraAreaManagement()
  const cameraEncodingDevices = useCameraEncodingDevices()
  const cameraStreaming = useCameraStreaming()

  // Helper functions để transform data theo format cũ
  const handleCreateDevice = async (deviceData: CreateCameraDto) => {
    return cameraCRUD.createCamera(deviceData)
  }

  const handleUpdateDevice = async (deviceData: CameraDevice) => {
    // Chỉ gửi những field được phép lên API theo UpdateCameraDto specification
    const updateData: UpdateCameraDto = {
      name: deviceData.name,
      ip: deviceData.ip,
      port: deviceData.port,
      username: deviceData.username,
      password: deviceData.password,
      path: deviceData.path,
      brand: deviceData.brand,
      device_area_id: deviceData.device_area_id ?? undefined,
      model: deviceData.model ?? undefined,
      resolution: deviceData.resolution ?? undefined,
      frame_rate: deviceData.frame_rate ?? undefined,
    }

    return cameraCRUD.updateCamera({ id: deviceData.id, data: updateData })
  }

  const handleDeleteDevices = async (ids: Array<string>) => {
    return cameraCRUD.deleteCameras(ids)
  }

  const handleTestConnection = async (id: string) => {
    return cameraCRUD.testConnection(id)
  }

  const handleAssignArea = async (
    id: string,
    areaData: AssignAreaToCameraDto,
  ) => {
    return cameraAreaManagement.assignArea({ id, areaData })
  }

  const handleAssignEncodingDevices = async (
    id: string,
    devicesData: AssignEncodingDevicesDto,
  ) => {
    return cameraEncodingDevices.assignEncodingDevices({ id, devicesData })
  }

  const handleRemoveEncodingDevices = async (
    id: string,
    devicesData: RemoveEncodingDevicesDto,
  ) => {
    return cameraEncodingDevices.removeEncodingDevices({ id, devicesData })
  }

  const handleStartStream = async (id: string) => {
    return cameraStreaming.startStream(id)
  }

  const handleStopStream = async (id: string) => {
    return cameraStreaming.stopStream(id)
  }

  const handleForceStopStream = async (id: string) => {
    return cameraStreaming.forceStopStream(id)
  }

  const handleStopAllStreams = async () => {
    return cameraStreaming.stopAllStreams()
  }

  return {
    // Data từ filtering hook
    ...camerasWithFilters,

    // CRUD handlers
    handleCreateDevice,
    handleUpdateDevice,
    handleDeleteDevices,
    handleTestConnection,

    // Area management
    handleAssignArea,

    // Encoding device management
    handleAssignEncodingDevices,
    handleRemoveEncodingDevices,
    getRelatedEncodingDevicesQuery:
      cameraEncodingDevices.useRelatedEncodingDevices,
    getEncodingDevicesForCameraQuery:
      cameraEncodingDevices.useEncodingDevicesForCamera,

    // Streaming
    handleStartStream,
    handleStopStream,
    handleForceStopStream,
    handleStopAllStreams,
    getStreamStatusQuery: cameraStreaming.useStreamStatus,
    getStreamDebugQuery: cameraStreaming.useStreamDebug,
    getActiveStreamsQuery: cameraStreaming.useActiveStreams,

    // Mutations (để các component có thể access loading states)
    createDeviceMutation: cameraCRUD.createCameraMutation,
    updateDeviceMutation: cameraCRUD.updateCameraMutation,
    deleteDevicesMutation: cameraCRUD.deleteCamerasMutation,
    testConnectionMutation: cameraCRUD.testConnectionMutation,
    assignAreaMutation: cameraAreaManagement.assignAreaMutation,
    assignEncodingDevicesMutation:
      cameraEncodingDevices.assignEncodingDevicesMutation,
    removeEncodingDevicesMutation:
      cameraEncodingDevices.removeEncodingDevicesMutation,
    startStreamMutation: cameraStreaming.startStreamMutation,
    stopStreamMutation: cameraStreaming.stopStreamMutation,
    forceStopStreamMutation: cameraStreaming.forceStopStreamMutation,
    stopAllStreamsMutation: cameraStreaming.stopAllStreamsMutation,
  }
}

// Hook để lấy cameras theo device area ID
export const useCamerasByDeviceArea = (deviceAreaId: string | null) => {
  return useQuery({
    queryKey: ['cameras-by-device-area', deviceAreaId],
    queryFn: () => {
      if (!deviceAreaId) {
        return Promise.resolve([])
      }
      return cameraDevicesService.getCamerasByDeviceArea(deviceAreaId)
    },
    enabled: !!deviceAreaId, // Chỉ gọi API khi có deviceAreaId
    staleTime: 5 * 60 * 1000, // 5 phút
  })
}
