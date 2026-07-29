import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  CreateLaneDto,
  LanesQueryParams,
  UpdateLaneDto,
} from '@/types/lane.types'
import { laneService } from '@/lib/parking-service'

/**
 * Hook để lấy danh sách lanes với query parameters
 * @param params Query parameters cho tìm kiếm và phân trang
 * @returns Query result với lanes data
 */
export function useLanes(params: LanesQueryParams = {}) {
  return useQuery({
    queryKey: ['lanes', params],
    queryFn: () => laneService.getLanes(params),
    staleTime: 5 * 60 * 1000, // 5 phút
  })
}

/**
 * Hook để lấy thông tin chi tiết một lane
 * @param id ID của lane
 * @returns Query result với lane data
 */
export function useLane(id: string) {
  return useQuery({
    queryKey: ['lane', id],
    queryFn: () => laneService.getLaneById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 phút
  })
}

/**
 * Hook để tạo mới lane
 * @returns Mutation function và state
 */
export function useCreateLane() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateLaneDto) => laneService.createLane(data),
    onSuccess: () => {
      // Invalidate tất cả queries liên quan đến lanes
      queryClient.invalidateQueries({ queryKey: ['lanes'] })
    },
  })
}

/**
 * Hook để cập nhật lane
 * @returns Mutation function và state
 */
export function useUpdateLane() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLaneDto }) =>
      laneService.updateLane(id, data),
    onSuccess: (_, { id }) => {
      // Invalidate queries liên quan
      queryClient.invalidateQueries({ queryKey: ['lanes'] })
      queryClient.invalidateQueries({ queryKey: ['lane', id] })
    },
  })
}

/**
 * Hook để xóa lane
 * @returns Mutation function và state
 */
export function useDeleteLane() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => laneService.deleteLane(id),
    onSuccess: () => {
      // Invalidate tất cả queries liên quan đến lanes
      queryClient.invalidateQueries({ queryKey: ['lanes'] })
    },
  })
}

/**
 * Hook để toggle trạng thái active/inactive của lane
 * @returns Mutation function và state
 */
export function useToggleLaneStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => laneService.toggleLaneStatus(id),
    onSuccess: (_, id) => {
      // Invalidate queries liên quan
      queryClient.invalidateQueries({ queryKey: ['lanes'] })
      queryClient.invalidateQueries({ queryKey: ['lane', id] })
    },
  })
}

/**
 * Hook để test lane service
 * @returns Query result
 */
export function useTestLaneService() {
  return useQuery({
    queryKey: ['lane-service-test'],
    queryFn: () => laneService.testLaneService(),
    staleTime: 0, // Không cache kết quả test
  })
}
