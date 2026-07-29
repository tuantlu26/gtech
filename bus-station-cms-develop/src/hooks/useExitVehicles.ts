import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from './useAuth'
import type {
  Exit,
  ExitSearchRequest,
} from '@/lib/parking-service/types/entry-exit.types'
import { EntryExitService } from '@/lib/parking-service/services/entry-exit.service'

// Query keys
const EXIT_VEHICLES_QUERY_KEY = 'exit-vehicles'

// Service instance
const entryExitService = new EntryExitService()

// Helper function để convert ISO date string sang format API
function formatDateForApi(isoString: string): string {
  try {
    const date = new Date(isoString)
    return date.toISOString().slice(0, 19).replace('T', ' ')
  } catch {
    return isoString // Trả về original nếu không parse được
  }
}

// Filter interface cho Exit search
export interface ExitVehicleFilters {
  keyword?: string // Tìm kiếm theo biển số
  vehicleType?: string // Loại xe (all, car, motorbike, bicycle)
  deviceId?: string // Lọc theo device (làn)
  occurrence?: string // Lần (deprecated, sử dụng deviceId thay thế)
  creator?: string // Người tao
  customerGroup?: string // Nhóm khách hàng (deprecated - use customerGroupIds)
  customerGroupIds?: Array<string> // Nhóm khách hàng (multiple selection)
  identityGroup?: string // Nhóm định danh
  feeAmount?: string // Phí
  hasVoucherDiscount?: boolean // Có voucher giảm giá
  isPrepaid?: boolean // Trả trước
  fromDate?: string // Từ ngày
  toDate?: string // Đến ngày
  pageIndex?: number
  pageSize?: number
}

/**
 * Create ExitSearchRequest từ ExitVehicleFilters
 */
function mapFiltersToExitSearchRequest(
  filters: ExitVehicleFilters,
): ExitSearchRequest {
  // Tạo main filter conditions theo format API demo
  const mainConditions: Array<any> = []
  const andConditions: Array<any> = []

  // Filter theo keyword - sử dụng OR với nhiều fields như API demo
  if (filters.keyword) {
    mainConditions.push({
      or: [
        {
          queryType: 'TEXT',
          operation: 'contains',
          queryKey: 'plateNumber',
          queryValue: filters.keyword,
        },
        {
          queryType: 'TEXT',
          operation: 'contains',
          queryKey: 'accessKey.code',
          queryValue: filters.keyword,
        },
        {
          queryType: 'TEXT',
          operation: 'contains',
          queryKey: 'accessKey.name',
          queryValue: filters.keyword,
        },
        {
          queryType: 'TEXT',
          operation: 'contains',
          queryKey: 'note',
          queryValue: filters.keyword,
        },
      ],
    })
  }

  // Filter theo nhóm định danh - sử dụng GUID và operation "in"
  if (filters.identityGroup) {
    andConditions.push({
      queryType: 'GUID',
      operation: 'in',
      queryKey: 'accessKey.collectionId',
      queryValue: filters.identityGroup,
    })
  }

  // Filter theo nhóm khách hàng - hỗ trợ multiple selection
  if (filters.customerGroupIds && filters.customerGroupIds.length > 0) {
    andConditions.push({
      queryType: 'GUID',
      operation: 'in',
      queryKey: 'customer.collectionId',
      queryValue: filters.customerGroupIds.join(','),
    })
  } else if (filters.customerGroup) {
    // Backward compatibility - single selection
    andConditions.push({
      queryType: 'GUID',
      operation: 'in',
      queryKey: 'customer.collectionId',
      queryValue: filters.customerGroup,
    })
  }

  // Filter theo device - sử dụng GUID và operation "in"
  if (filters.deviceId) {
    andConditions.push({
      queryType: 'GUID',
      operation: 'in',
      queryKey: 'device.id',
      queryValue: filters.deviceId,
    })
  }

  // Filter theo người tạo - sử dụng operation "in"
  if (filters.creator) {
    andConditions.push({
      queryType: 'TEXT',
      operation: 'in',
      queryKey: 'createdBy',
      queryValue: filters.creator,
    })
  }

  // Filter theo loại xe - sử dụng TEXT type
  if (filters.vehicleType && filters.vehicleType !== 'all') {
    let vehicleTypeNumber = '0' // Default
    switch (filters.vehicleType) {
      case '1':
        vehicleTypeNumber = '1'
        break
      case '2':
        vehicleTypeNumber = '2'
        break
      case '3':
        vehicleTypeNumber = '3'
        break
    }
    andConditions.push({
      queryType: 'TEXT',
      operation: 'eq',
      queryKey: 'accessKey.collection.vehicleType',
      queryValue: vehicleTypeNumber,
    })
  }

  // Filter theo phí
  if (filters.feeAmount) {
    andConditions.push({
      queryType: 'NUMBER',
      operation: 'eq',
      queryKey: 'amount',
      queryValue: filters.feeAmount,
    })
  }

  // Filter theo voucher giảm giá
  if (filters.hasVoucherDiscount) {
    andConditions.push({
      queryType: 'NUMBER',
      operation: 'gt',
      queryKey: 'discountAmount',
      queryValue: '0',
    })
  }

  // Filter theo trả trước
  if (filters.isPrepaid) {
    andConditions.push({
      queryType: 'NUMBER',
      operation: 'gt',
      queryKey: 'entry.amount',
      queryValue: '0',
    })
  }

  // Filter theo khoảng thời gian - mặc định từ 17:00 hôm qua đến 16:59 hôm nay
  let fromDate: string
  let toDate: string

  if (filters.fromDate || filters.toDate) {
    // User đã chọn dates
    fromDate = filters.fromDate
      ? formatDateForApi(filters.fromDate)
      : '2020-01-01 00:00:00'
    toDate = filters.toDate
      ? formatDateForApi(filters.toDate)
      : '2030-12-31 23:59:59'
  } else {
    // Sử dụng range mặc định giống demo: từ 17:00 hôm qua đến 16:59 hôm nay
    const now = new Date()
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000)

    // Set 17:00 hôm qua
    yesterday.setHours(17, 0, 0, 0)
    fromDate = yesterday.toISOString().slice(0, 19).replace('T', ' ')

    // Set 16:59 hôm nay
    now.setHours(16, 59, 59, 999)
    toDate = now.toISOString().slice(0, 19).replace('T', ' ')
  }

  andConditions.push({
    queryType: 'DATETIME',
    operation: 'between',
    queryKey: 'createdUtc',
    queryValue: `[${fromDate}, ${toDate}]`,
  })

  // Thêm and conditions vào main conditions nếu có
  if (andConditions.length > 0) {
    mainConditions.push({ and: andConditions })
  }

  // Tạo filter object theo format API demo
  const filterObj =
    mainConditions.length > 0 ? { and: mainConditions } : undefined

  return {
    paging: true,
    pageIndex: filters.pageIndex || 0,
    pageSize: filters.pageSize || 10,
    filter: filterObj ? JSON.stringify(filterObj) : undefined,
    sorts: 'createdUtc=desc', // Thêm sorting như API demo
  }
}

// Hook để lấy danh sách xe đã ra
export function useExitVehicles(filters?: ExitVehicleFilters) {
  const { parkingAuth } = useAuth()

  return useQuery({
    queryKey: [EXIT_VEHICLES_QUERY_KEY, 'exit', filters],
    queryFn: async () => {
      const searchRequest = mapFiltersToExitSearchRequest(filters || {})
      const response = await entryExitService.searchExits(searchRequest)

      return {
        data: response.data, // Sử dụng trực tiếp Exit[] từ API
        total: response.totalCount,
        page: response.pageIndex,
        limit: response.pageSize,
        additionalData: response.additionalData, // Include financial stats
      }
    },
    enabled: !!parkingAuth.token,
  })
}

// Hook để lấy chi tiết exit
export function useExitVehicle(id: string) {
  const { parkingAuth } = useAuth()

  return useQuery({
    queryKey: [EXIT_VEHICLES_QUERY_KEY, id],
    queryFn: async (): Promise<Exit> => {
      return await entryExitService.getExitById(id)
    },
    enabled: !!parkingAuth.token && !!id,
  })
}

// Hook để tạo exit mới
export function useCreateExit() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      deviceId: string
      accessKeyId: string
      plateNumber: string
      ignoreValidator?: boolean
      note?: string
    }) => {
      return await entryExitService.createExit({
        deviceId: data.deviceId,
        accessKeyId: data.accessKeyId,
        plateNumber: data.plateNumber,
        ignoreValidator: data.ignoreValidator || false,
        note: data.note,
      })
    },
    onSuccess: () => {
      // Invalidate exit queries để refresh data
      queryClient.invalidateQueries({ queryKey: [EXIT_VEHICLES_QUERY_KEY] })
    },
    onError: (error) => {
      console.error('Error creating exit:', error)
    },
  })
}

// Hook để upload ảnh cho exit
export function useUploadExitImage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: { exitId: string; file: File; type: number }) => {
      return await entryExitService.uploadExitImage(
        data.exitId,
        data.file,
        data.type,
      )
    },
    onSuccess: (_, variables) => {
      // Invalidate specific exit query
      queryClient.invalidateQueries({
        queryKey: [EXIT_VEHICLES_QUERY_KEY, variables.exitId],
      })
    },
    onError: (error) => {
      console.error('Error uploading exit image:', error)
    },
  })
}
