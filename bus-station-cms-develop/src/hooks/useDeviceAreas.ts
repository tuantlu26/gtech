import React from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  AssignDevicesDto,
  CreateDeviceAreaDto,
  UpdateDeviceAreaDto,
} from '@/types/device-area.types'
import { deviceAreaService } from '@/lib/device-area-service'

// Query keys
const DEVICE_AREAS_KEYS = {
  all: ['device-areas'] as const,
  lists: () => [...DEVICE_AREAS_KEYS.all, 'list'] as const,
  list: (filters: string) =>
    [...DEVICE_AREAS_KEYS.lists(), { filters }] as const,
  details: () => [...DEVICE_AREAS_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...DEVICE_AREAS_KEYS.details(), id] as const,
  hierarchy: (id: string) =>
    [...DEVICE_AREAS_KEYS.all, 'hierarchy', id] as const,
  children: (parentId: string) =>
    [...DEVICE_AREAS_KEYS.all, 'children', parentId] as const,
  sync: (deviceId: string) =>
    [...DEVICE_AREAS_KEYS.all, 'sync', deviceId] as const,
}

/**
 * Hook để lấy tất cả device areas
 */
export function useDeviceAreas() {
  return useQuery({
    queryKey: DEVICE_AREAS_KEYS.lists(),
    queryFn: () => deviceAreaService.getAll(),
    staleTime: 5 * 60 * 1000, // 5 phút
  })
}

/**
 * Hook để lấy device area theo ID
 */
export function useDeviceArea(id: string) {
  return useQuery({
    queryKey: DEVICE_AREAS_KEYS.detail(id),
    queryFn: () => deviceAreaService.getById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })
}

/**
 * Hook để lấy hierarchy path của area
 */
export function useDeviceAreaHierarchy(id: string) {
  return useQuery({
    queryKey: DEVICE_AREAS_KEYS.hierarchy(id),
    queryFn: () => deviceAreaService.getHierarchy(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })
}

/**
 * Hook để lấy các area con
 */
export function useDeviceAreaChildren(parentId: string) {
  return useQuery({
    queryKey: DEVICE_AREAS_KEYS.children(parentId),
    queryFn: () => deviceAreaService.getChildren(parentId),
    enabled: !!parentId,
    staleTime: 5 * 60 * 1000,
  })
}

/**
 * Hook để lấy trạng thái đồng bộ với thiết bị
 */
export function useDeviceAreaSync(deviceId: string) {
  return useQuery({
    queryKey: DEVICE_AREAS_KEYS.sync(deviceId),
    queryFn: () => deviceAreaService.getSyncStatus(deviceId),
    enabled: !!deviceId,
    staleTime: 30 * 1000, // 30 giây - cần fresh hơn vì sync status thay đổi thường xuyên
  })
}

/**
 * Hook để tạo device area mới
 */
export function useCreateDeviceArea() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateDeviceAreaDto) => deviceAreaService.create(data),
    onSuccess: () => {
      // Invalidate và refetch danh sách areas
      queryClient.invalidateQueries({ queryKey: DEVICE_AREAS_KEYS.lists() })

      // Nếu có parent, invalidate children của parent đó
      queryClient.invalidateQueries({ queryKey: DEVICE_AREAS_KEYS.all })
    },
  })
}

/**
 * Hook để cập nhật device area
 */
export function useUpdateDeviceArea() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDeviceAreaDto }) =>
      deviceAreaService.update(id, data),
    onSuccess: (updatedArea) => {
      // Invalidate danh sách areas
      queryClient.invalidateQueries({ queryKey: DEVICE_AREAS_KEYS.lists() })

      // Update cache cho area cụ thể
      queryClient.setQueryData(
        DEVICE_AREAS_KEYS.detail(updatedArea.id),
        updatedArea,
      )

      // Invalidate hierarchy và children
      queryClient.invalidateQueries({
        queryKey: DEVICE_AREAS_KEYS.hierarchy(updatedArea.id),
      })
      if (updatedArea.parent_area_id) {
        queryClient.invalidateQueries({
          queryKey: DEVICE_AREAS_KEYS.children(updatedArea.parent_area_id),
        })
      }
    },
  })
}

/**
 * Hook để xóa device area
 */
export function useDeleteDeviceArea() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deviceAreaService.delete(id),
    onSuccess: (_, deletedId) => {
      // Invalidate tất cả queries liên quan
      queryClient.invalidateQueries({ queryKey: DEVICE_AREAS_KEYS.all })

      // Xóa cache chi tiết của area đã xóa
      queryClient.removeQueries({
        queryKey: DEVICE_AREAS_KEYS.detail(deletedId),
      })
    },
  })
}

/**
 * Hook để retry sync errors
 */
export function useRetryDeviceAreaSync() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (deviceId: string) =>
      deviceAreaService.retrySyncErrors(deviceId),
    onSuccess: (_, deviceId) => {
      // Invalidate sync status sau khi retry
      queryClient.invalidateQueries({
        queryKey: DEVICE_AREAS_KEYS.sync(deviceId),
      })
    },
  })
}

/**
 * Hook để assign devices (encoding devices + cameras) to area
 */
export function useAssignDevicesToArea() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      areaId,
      data,
    }: {
      areaId: string
      data: AssignDevicesDto
    }) => deviceAreaService.assignDevices(areaId, data),
    onSuccess: () => {
      // Invalidate relevant queries sau khi assign
      queryClient.invalidateQueries({ queryKey: ['encoding-devices'] })
      queryClient.invalidateQueries({ queryKey: ['camera-devices'] })
      queryClient.invalidateQueries({ queryKey: ['cameras'] })
      queryClient.invalidateQueries({ queryKey: ['cameras-by-device-area'] })
    },
  })
}

/**
 * Hook để build tree structure từ flat areas
 */
export function useDeviceAreaTree() {
  const { data: areas = [], ...query } = useDeviceAreas()

  const tree = React.useMemo(() => {
    return deviceAreaService.buildTree(areas)
  }, [areas])

  return {
    ...query,
    data: tree,
    flatAreas: areas,
  }
}

/**
 * Hook để tìm kiếm areas
 */
export function useSearchDeviceAreas(searchQuery: string) {
  const { data: areas = [], ...query } = useDeviceAreas()

  const filteredAreas = React.useMemo(() => {
    if (!searchQuery.trim()) return areas
    return deviceAreaService.searchByName(searchQuery, areas)
  }, [areas, searchQuery])

  return {
    ...query,
    data: filteredAreas,
  }
}

/**
 * Hook để lấy thống kê areas
 */
export function useDeviceAreaStats() {
  const { data: areas = [], ...query } = useDeviceAreas()

  const stats = React.useMemo(() => {
    return deviceAreaService.getAreaStats(areas)
  }, [areas])

  return {
    ...query,
    stats,
  }
}

/**
 * Hook helpers để làm việc với device area tree
 */
export function useDeviceAreaHelpers() {
  const queryClient = useQueryClient()

  return {
    // Invalidate tất cả cache
    invalidateAll: () => {
      queryClient.invalidateQueries({ queryKey: DEVICE_AREAS_KEYS.all })
    },

    // Invalidate cache của một area cụ thể
    invalidateArea: (id: string) => {
      queryClient.invalidateQueries({ queryKey: DEVICE_AREAS_KEYS.detail(id) })
    },

    // Prefetch area details
    prefetchArea: (id: string) => {
      queryClient.prefetchQuery({
        queryKey: DEVICE_AREAS_KEYS.detail(id),
        queryFn: () => deviceAreaService.getById(id),
        staleTime: 5 * 60 * 1000,
      })
    },

    // Prefetch children
    prefetchChildren: (parentId: string) => {
      queryClient.prefetchQuery({
        queryKey: DEVICE_AREAS_KEYS.children(parentId),
        queryFn: () => deviceAreaService.getChildren(parentId),
        staleTime: 5 * 60 * 1000,
      })
    },
  }
}

// Export các utility functions
export { deviceAreaService }
