import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CategoryType, DeviceItem } from '@/mock-store/types'
import type { Department } from '@/lib/device-service'
import { deviceDepartmentService, deviceService } from '@/lib/device-service'

// Query keys
export const deviceKeys = {
  all: ['devices'] as const,
  lists: () => [...deviceKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) =>
    [...deviceKeys.lists(), { filters }] as const,
  details: () => [...deviceKeys.all, 'detail'] as const,
  detail: (id: string) => [...deviceKeys.details(), id] as const,
  byCategory: (category: CategoryType) =>
    [...deviceKeys.all, 'category', category] as const,
  byArea: (areaId: string) => [...deviceKeys.all, 'area', areaId] as const,
  byCategoryAndArea: (category: CategoryType, areaId?: string) =>
    [...deviceKeys.all, 'categoryArea', category, areaId] as const,
  search: (query: string, category?: CategoryType) =>
    [...deviceKeys.all, 'search', query, category] as const,
}

// Hook để lấy tất cả devices
export function useDevices() {
  return useQuery({
    queryKey: deviceKeys.lists(),
    queryFn: deviceService.getDevices,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook để lấy device theo ID
export function useDevice(id: string) {
  return useQuery({
    queryKey: deviceKeys.detail(id),
    queryFn: () => deviceService.getDeviceById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })
}

// Hook để lấy devices theo category
export function useDevicesByCategory(categoryType: CategoryType) {
  return useQuery({
    queryKey: deviceKeys.byCategory(categoryType),
    queryFn: () => deviceService.getDevicesByCategory(categoryType),
    staleTime: 5 * 60 * 1000,
  })
}

// Hook để lấy devices theo area
export function useDevicesByArea(areaId: string) {
  return useQuery({
    queryKey: deviceKeys.byArea(areaId),
    queryFn: () => deviceService.getDevicesByArea(areaId),
    enabled: !!areaId,
    staleTime: 5 * 60 * 1000,
  })
}

// Hook để lấy devices theo category và area
export function useDevicesByCategoryAndArea(
  categoryType: CategoryType,
  areaId?: string,
) {
  return useQuery({
    queryKey: deviceKeys.byCategoryAndArea(categoryType, areaId),
    queryFn: () =>
      deviceService.getDevicesByCategoryAndArea(categoryType, areaId),
    staleTime: 5 * 60 * 1000,
  })
}

// Hook để search devices
export function useSearchDevices(query: string, categoryType?: CategoryType) {
  return useQuery({
    queryKey: deviceKeys.search(query, categoryType),
    queryFn: () => deviceService.searchDevices(query, categoryType),
    enabled: !!query.trim(),
    staleTime: 2 * 60 * 1000, // 2 minutes cho search
  })
}

// Hook để tạo device mới
export function useCreateDevice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deviceService.createDevice,
    onSuccess: () => {
      // Invalidate tất cả device queries
      queryClient.invalidateQueries({ queryKey: deviceKeys.all })
    },
  })
}

// Hook để cập nhật device
export function useUpdateDevice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string
      updates: Partial<DeviceItem>
    }) => deviceService.updateDevice(id, updates),
    onSuccess: (data, variables) => {
      // Invalidate tất cả device queries
      queryClient.invalidateQueries({ queryKey: deviceKeys.all })
      // Cập nhật cache cho device cụ thể
      if (data) {
        queryClient.setQueryData(deviceKeys.detail(variables.id), data)
      }
    },
  })
}

// Hook để xóa device
export function useDeleteDevice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deviceService.deleteDevice,
    onSuccess: () => {
      // Invalidate tất cả device queries
      queryClient.invalidateQueries({ queryKey: deviceKeys.all })
    },
  })
}

// Hook để xóa nhiều devices
export function useDeleteDevices() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deviceService.deleteDevices,
    onSuccess: () => {
      // Invalidate tất cả device queries
      queryClient.invalidateQueries({ queryKey: deviceKeys.all })
    },
  })
}

// Hook để reset devices về mặc định
export function useResetDevices() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deviceService.resetDevices,
    onSuccess: () => {
      // Invalidate tất cả device queries
      queryClient.invalidateQueries({ queryKey: deviceKeys.all })
    },
  })
}

// Hook lấy danh sách phòng ban dạng phẳng
export function useDeviceDepartments() {
  // Sử dụng React Query để fetch API flat
  return useQuery<Array<Department>, Error>({
    queryKey: ['device-departments'],
    queryFn: () => deviceDepartmentService.getDepartments(),
    staleTime: 5 * 60 * 1000, // 5 phút
  })
}

// Hook tạo phòng ban mới
export function useCreateDeviceDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      department_name: string
      description: string
      parent_department_id: string | null
      sequence_index: number
    }) => deviceDepartmentService.createDepartment(data),
    onSuccess: () => {
      // Sau khi tạo thành công, refetch danh sách phòng ban
      queryClient.invalidateQueries({ queryKey: ['device-departments'] })
    },
  })
}

// Hook cập nhật phòng ban
export function useUpdateDeviceDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: { name?: string; parentId?: string | null }
    }) => deviceDepartmentService.updateDepartment(id, data),
    onSuccess: () => {
      // Sau khi cập nhật thành công, refetch danh sách phòng ban
      queryClient.invalidateQueries({ queryKey: ['device-departments'] })
    },
  })
}

// Hook xoá phòng ban
export function useDeleteDeviceDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deviceDepartmentService.deleteDepartment(id),
    onSuccess: () => {
      // Sau khi xoá thành công, refetch danh sách phòng ban
      queryClient.invalidateQueries({ queryKey: ['device-departments'] })
    },
  })
}
