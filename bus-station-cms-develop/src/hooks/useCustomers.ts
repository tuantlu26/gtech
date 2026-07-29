import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Customer } from '@/lib/parking-service/types/customer.types'
import { customerService } from '@/lib/parking-service'

// Hook để lấy danh sách khách hàng với pagination
export function useCustomers(params?: {
  page?: number
  limit?: number
  search?: string
  paging?: boolean
  customerGroupId?: string
  customerGroupIds?: Array<string>
}) {
  return useQuery({
    queryKey: ['customers', params],
    queryFn: () => customerService.getCustomers(params),
    staleTime: 1000 * 60 * 5, // 5 phút
  })
}

// Hook để lấy customer theo ID
export function useCustomerById(id: string, enabled = true) {
  return useQuery({
    queryKey: ['customer', id],
    queryFn: () => customerService.getCustomerById(id),
    enabled: enabled && Boolean(id),
    staleTime: 0, // Không cache, luôn lấy dữ liệu mới nhất
  })
}

// Hook để lấy tất cả khách hàng cho select options
export function useCustomersForSelect() {
  return useQuery({
    queryKey: ['customers', 'select'],
    queryFn: () => customerService.getCustomers({ paging: false }),
    staleTime: 1000 * 60 * 5, // 5 phút
    select: (data) => data.data, // Chỉ lấy array data
  })
}

// Hook để tạo customer mới
export function useCreateCustomer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (customer: Omit<Customer, 'id'>) =>
      customerService.createCustomer(customer),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      toast.success('Tạo khách hàng thành công!')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi tạo khách hàng')
    },
  })
}

// Hook để cập nhật customer
export function useUpdateCustomer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (customer: Customer) =>
      customerService.updateCustomer(customer.id!, customer),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      queryClient.invalidateQueries({ queryKey: ['customer'] })
      toast.success('Cập nhật khách hàng thành công!')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi cập nhật khách hàng')
    },
  })
}

// Hook để xóa customer
export function useDeleteCustomer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => customerService.deleteCustomer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      toast.success('Xóa khách hàng thành công!')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi xóa khách hàng')
    },
  })
}

// Hook để kiểm tra mã customer đã tồn tại
export function useCheckCustomerCodeExists() {
  return useMutation({
    mutationFn: ({ code, excludeId }: { code: string; excludeId?: string }) =>
      customerService.checkCustomerCodeExists(code, excludeId),
  })
}
