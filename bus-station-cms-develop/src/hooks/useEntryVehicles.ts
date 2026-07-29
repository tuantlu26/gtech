import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from './useAuth'
import type {
  Entry,
  EntrySearchRequest,
} from '@/lib/parking-service/types/entry-exit.types'
import { EntryExitService } from '@/lib/parking-service/services/entry-exit.service'

// Query keys
const ENTRY_VEHICLES_QUERY_KEY = 'entry-vehicles'

// Service instance
const entryExitService = new EntryExitService()

// Filter interface cho Entry search - sử dụng trực tiếp từ API
export interface EntryVehicleFilters {
  keyword?: string // Tìm kiếm theo biển số
  deviceId?: string // Lọc theo device
  accessKeyId?: string // Lọc theo access key
  exited?: boolean | string // Lọc theo trạng thái (đã ra/chưa ra)
  fromDate?: string // Từ ngày
  toDate?: string // Đến ngày
  entryType?: string // Loại lần: entry/exit
  createdBy?: string // Người tạo
  vehicleType?: string // Loại phương tiện: 1/2
  hasPrepaid?: boolean | string // Có áp dụng trả trước
  customerGroupId?: string // Nhóm khách hàng (deprecated - use customerGroupIds)
  customerGroupIds?: Array<string> // Nhóm khách hàng (multiple selection)
  accessKeyCollectionId?: string // Nhóm định danh
  pageIndex?: number
  pageSize?: number
}

/**
 * Create EntrySearchRequest từ EntryVehicleFilters
 */
function mapFiltersToEntrySearchRequest(
  filters: EntryVehicleFilters,
): EntrySearchRequest {
  // Sử dụng buildEntrySearchRequest method từ EntryExitService
  return entryExitService.buildEntrySearchRequest({
    keyword: filters.keyword,
    deviceId: filters.deviceId,
    accessKeyId: filters.accessKeyId,
    exited: filters.exited,
    fromDate: filters.fromDate,
    toDate: filters.toDate,
    vehicleType: filters.vehicleType,
    customerGroupIds: filters.customerGroupIds,
    customerGroupId: filters.customerGroupId,
    accessKeyCollectionId: filters.accessKeyCollectionId,
    createdBy: filters.createdBy,
    pageIndex: filters.pageIndex,
    pageSize: filters.pageSize,
  })
}

// Hook để lấy danh sách xe đang gửi (entries chưa exit)
export function useParkingVehicles(filters?: EntryVehicleFilters) {
  const { parkingAuth } = useAuth()

  return useQuery({
    queryKey: [ENTRY_VEHICLES_QUERY_KEY, 'parking', filters],
    queryFn: async () => {
      // Tự động thêm filter exited: false và vehicleType: "1" cho xe đang gửi
      const parkingFilters = {
        ...filters,
        exited: false, // Buộc phải là false để chỉ lấy xe đang gửi
        // vehicleType: filters?.vehicleType || '1', // Mặc định lấy xe máy (type=1) giống demo
      }

      const searchRequest = mapFiltersToEntrySearchRequest(parkingFilters)
      const response = await entryExitService.searchEntries(searchRequest)

      return {
        data: response.data, // Sử dụng trực tiếp Entry[] từ API
        total: response.totalCount,
        page: response.pageIndex,
        limit: response.pageSize,
        additionalData: response.additionalData, // Include stats data
      }
    },
    enabled: !!parkingAuth.token,
  })
}

// Hook để lấy danh sách xe vào bãi (tất cả entries - bao gồm cả đã ra và chưa ra)
export function useEntryVehicles(filters?: EntryVehicleFilters) {
  const { parkingAuth } = useAuth()

  return useQuery({
    queryKey: [ENTRY_VEHICLES_QUERY_KEY, 'entry', filters],
    queryFn: async () => {
      // Sử dụng filters người dùng truyền vào (có thể có exited filter hoặc không)
      const searchRequest = mapFiltersToEntrySearchRequest(filters || {})
      const response = await entryExitService.searchEntries(searchRequest)

      return {
        data: response.data, // Sử dụng trực tiếp Entry[] từ API
        total: response.totalCount,
        page: response.pageIndex,
        limit: response.pageSize,
        additionalData: response.additionalData, // Include stats data
      }
    },
    enabled: !!parkingAuth.token,
  })
}

// Hook để lấy chi tiết entry
export function useEntryVehicle(id: string) {
  const { parkingAuth } = useAuth()

  return useQuery({
    queryKey: [ENTRY_VEHICLES_QUERY_KEY, id],
    queryFn: async (): Promise<Entry> => {
      return await entryExitService.getEntryById(id)
    },
    enabled: !!parkingAuth.token && !!id,
  })
}

// Hook để tạo entry mới
export function useCreateEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      deviceId: string
      accessKeyId: string
      plateNumber: string
      ignoreValidator?: boolean
    }) => {
      return await entryExitService.createEntry({
        deviceId: data.deviceId,
        accessKeyId: data.accessKeyId,
        plateNumber: data.plateNumber,
        ignoreValidator: data.ignoreValidator || false,
      })
    },
    onSuccess: () => {
      // Invalidate các query liên quan
      queryClient.invalidateQueries({ queryKey: [ENTRY_VEHICLES_QUERY_KEY] })
    },
  })
}

// Hook để upload ảnh cho entry
export function useUploadEntryImage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: { entryId: string; file: File; type: number }) => {
      return await entryExitService.uploadEntryImage(
        data.entryId,
        data.file,
        data.type,
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ENTRY_VEHICLES_QUERY_KEY] })
    },
  })
}

/**
 * Hook lấy thông tin chi tiết entry theo ID
 * @param entryId - ID của entry cần lấy chi tiết
 * @returns Query result với data entry chi tiết
 */
export function useEntryById(entryId: string | null) {
  return useQuery({
    queryKey: ['entry', entryId],
    queryFn: () => {
      if (!entryId) throw new Error('Entry ID is required')
      return entryExitService.getEntryById(entryId)
    },
    enabled: !!entryId,
    staleTime: 0, // Không cache, luôn lấy dữ liệu mới nhất
    gcTime: 1000 * 60 * 10, // 10 phút
  })
}

/**
 * Hook để cập nhật thông tin entry (chủ yếu dùng cho note)
 * @returns Mutation object để update entry
 */
export function useUpdateEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: { entryId: string; note: string }) => {
      return await entryExitService.updateEntry(data.entryId, {
        note: data.note,
      })
    },
    onSuccess: () => {
      // Invalidate các query liên quan để refresh data
      queryClient.invalidateQueries({ queryKey: [ENTRY_VEHICLES_QUERY_KEY] })
      queryClient.invalidateQueries({ queryKey: ['entry'] })
    },
  })
}

/**
 * Hook xóa entry theo ID
 * @returns Mutation hook để xóa entry
 */
export function useDeleteEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      return await entryExitService.deleteEntry(id)
    },
    onSuccess: () => {
      // Invalidate các query liên quan để refresh data
      queryClient.invalidateQueries({ queryKey: [ENTRY_VEHICLES_QUERY_KEY] })
    },
  })
}
