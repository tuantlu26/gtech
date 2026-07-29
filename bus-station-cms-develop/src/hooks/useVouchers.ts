import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  VoucherAttribute,
  VoucherCreateRequest,
  VoucherQueryParams,
  VoucherUpdateRequest,
} from '@/lib/parking-service/types'
import type { VoucherFormData } from '@/types/voucher.types'
import { voucherService } from '@/lib/parking-service/services/voucher.service'

// Hook để lấy danh sách vouchers
export const useVouchers = (params: VoucherQueryParams) => {
  return useQuery({
    queryKey: ['vouchers', params],
    queryFn: async () => {
      // Sử dụng buildSearchRequest thay vì buildSearchParams (method không tồn tại)
      const searchRequest = voucherService.buildSearchRequest(params)

      const apiResponse = await voucherService.searchVouchers(searchRequest)
      const response: any = apiResponse // Cast for debugging

      // Transform API response to match expected interface
      let items = []
      let totalCount = 0
      let pageIndex = 0
      let pageSize = 10

      // Try different response structures
      if (response.items && Array.isArray(response.items)) {
        items = response.items
        totalCount = response.totalCount || 0
        pageIndex = response.pageIndex || 0
        pageSize = response.pageSize || 10
      } else if (response.data && Array.isArray(response.data)) {
        items = response.data
        totalCount =
          response.total || response.totalCount || response.data.length
        pageIndex = response.page || response.pageIndex || 0
        pageSize = response.limit || response.pageSize || 10
      } else if (response.result && Array.isArray(response.result)) {
        items = response.result
        totalCount =
          response.totalCount || response.total || response.result.length
        pageIndex = response.pageIndex || response.page || 0
        pageSize = response.pageSize || response.limit || 10
      } else if (Array.isArray(response)) {
        // Direct array response
        items = response
        totalCount = response.length
        pageIndex = 0
        pageSize = response.length
      } else {
        console.warn('🚀 ===== Unknown response structure:', response)
        items = []
        totalCount = 0
        pageIndex = 0
        pageSize = 10
      }

      const result = {
        vouchers: items,
        total: totalCount,
        page: pageIndex + 1,
        limit: pageSize,
        totalPages: Math.ceil(totalCount / pageSize),
      }

      return result
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  })
}

// Hook để lấy voucher theo ID
export const useVoucher = (id: string) => {
  return useQuery({
    queryKey: ['voucher', id],
    queryFn: () => voucherService.getVoucherById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })
}

// Hook để tạo voucher mới
export const useCreateVoucher = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: VoucherFormData) => {
      const voucherData = transformFormDataToCreateRequest(data)
      await voucherService.validateVoucherData(voucherData)
      return voucherService.createVoucher(voucherData)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vouchers'] })
      toast.success('Tạo voucher thành công!')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Có lỗi xảy ra khi tạo voucher')
    },
  })
}

// Hook để cập nhật voucher
export const useUpdateVoucher = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: VoucherFormData }) => {
      const voucherData = transformFormDataToUpdateRequest(data)
      await voucherService.validateVoucherData(voucherData)
      return voucherService.updateVoucher(id, voucherData)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vouchers'] })
      queryClient.invalidateQueries({ queryKey: ['voucher'] })
      toast.success('Cập nhật voucher thành công!')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Có lỗi xảy ra khi cập nhật voucher')
    },
  })
}

// Hook để xóa voucher
export const useDeleteVoucher = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => voucherService.deleteVoucher(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vouchers'] })
      toast.success('Xóa voucher thành công!')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Có lỗi xảy ra khi xóa voucher')
    },
  })
}

// Hook để toggle trạng thái voucher
export const useToggleVoucherStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      voucherService.toggleVoucherStatus(id, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vouchers'] })
      queryClient.invalidateQueries({ queryKey: ['voucher'] })
      toast.success('Cập nhật trạng thái voucher thành công!')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Có lỗi xảy ra khi cập nhật trạng thái')
    },
  })
}

// Utility functions để transform data
function transformFormDataToCreateRequest(
  formData: VoucherFormData,
): VoucherCreateRequest {
  const attributes = []

  // Thêm discount amount hoặc time dựa vào discountType
  if (formData.discountType === 'cash') {
    attributes.push({ code: 'cash', value: formData.discountAmount || 0 })
  } else {
    // discountType === 'time'
    attributes.push({ code: 'time', value: formData.discountAmount || 0 })
  }

  // Thêm các attribute khác
  attributes.push(
    { code: 'to_time_of_day', value: (formData.toTime || '23:59') + ':59' },
    { code: 'from_time_of_day', value: (formData.fromTime || '00:00') + ':00' },
    {
      code: 'to_date',
      value: formData.toDate
        ? new Date(formData.toDate).toISOString()
        : new Date().toISOString(),
    },
    {
      code: 'from_date',
      value: formData.fromDate
        ? new Date(formData.fromDate).toISOString()
        : new Date().toISOString(),
    },
    {
      code: 'collection_ids',
      value: JSON.stringify(formData.identityGroupIds),
    },
    { code: 'type', value: formData.type },
  )

  // Thêm quantity nếu là NON_REUSEABLE
  if (formData.type === 'NON_REUSEABLE' && formData.quantity !== undefined) {
    attributes.push({ code: 'quantity', value: formData.quantity })
  }

  return {
    name: formData.name,
    enabled: true,
    attributes,
  }
}

function transformFormDataToUpdateRequest(
  formData: VoucherFormData,
): VoucherUpdateRequest {
  const attributes = []

  // Thêm discount amount hoặc time dựa vào discountType
  if (formData.discountType === 'cash') {
    attributes.push({ code: 'cash', value: formData.discountAmount || 0 })
  } else {
    // discountType === 'time'
    attributes.push({ code: 'time', value: formData.discountAmount || 0 })
  }

  // Thêm các attribute khác
  attributes.push(
    { code: 'to_time_of_day', value: (formData.toTime || '23:59') + ':59' },
    { code: 'from_time_of_day', value: (formData.fromTime || '00:00') + ':00' },
    {
      code: 'to_date',
      value: formData.toDate
        ? new Date(formData.toDate).toISOString()
        : new Date().toISOString(),
    },
    {
      code: 'from_date',
      value: formData.fromDate
        ? new Date(formData.fromDate).toISOString()
        : new Date().toISOString(),
    },
    {
      code: 'collection_ids',
      value: JSON.stringify(formData.identityGroupIds),
    },
    { code: 'type', value: formData.type },
  )

  // Thêm quantity nếu là NON_REUSEABLE
  if (formData.type === 'NON_REUSEABLE' && formData.quantity !== undefined) {
    attributes.push({ code: 'quantity', value: formData.quantity })
  }

  return {
    name: formData.name,
    enabled: true,
    attributes,
  }
}

// Utility function để transform voucher sang form data
export function transformVoucherToFormData(voucher: any): VoucherFormData {
  // Lấy giá trị từ attributes
  const getAttribute = (code: string): string => {
    const attr = voucher.attributes?.find(
      (a: VoucherAttribute) => a.code === code,
    )
    return attr ? String(attr.value) : ''
  }

  // Parse collection_ids từ JSON string
  const collectionIds = getAttribute('collection_ids')
  let identityGroupIds: Array<string> = []
  try {
    const parsed = JSON.parse(collectionIds)
    identityGroupIds = Array.isArray(parsed) ? parsed : []
  } catch (e) {
    console.warn('Failed to parse collection_ids:', collectionIds)
  }

  // Parse dates và xử lý format
  const fromDate = getAttribute('from_date')
  const toDate = getAttribute('to_date')

  // Xác định discount type và amount - kiểm tra attribute tồn tại thay vì kiểm tra empty string
  const cashAttr = voucher.attributes?.find(
    (a: VoucherAttribute) => a.code === 'cash',
  )
  const timeAttr = voucher.attributes?.find(
    (a: VoucherAttribute) => a.code === 'time',
  )

  const discountType = cashAttr ? 'cash' : 'time'
  const discountAmount = Number(cashAttr?.value || timeAttr?.value) || 0

  return {
    name: voucher.name || '',
    type: getAttribute('type') as 'REUSEABLE' | 'NON_REUSEABLE',
    discountType: discountType,
    discountAmount,
    quantity: Number(getAttribute('quantity')) || undefined,
    identityGroupIds,
    fromDate: fromDate ? fromDate.split('T')[0] : '', // Lấy phần date
    toDate: toDate ? toDate.split('T')[0] : '', // Lấy phần date
    fromTime: getAttribute('from_time_of_day') || '00:00',
    toTime: getAttribute('to_time_of_day') || '23:59',
  }
}
