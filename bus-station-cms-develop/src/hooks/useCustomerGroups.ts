import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CustomerCollection } from '@/lib/parking-service/types/customer.types'
import { customerService } from '@/lib/parking-service'

// Query keys
const CUSTOMER_GROUPS_QUERY_KEY = 'customerGroups'

// Hook để lấy danh sách nhóm khách hàng
export function useCustomerGroups(params?: {
  page?: number
  limit?: number
  search?: string
  parentId?: string
}) {
  return useQuery({
    queryKey: [
      CUSTOMER_GROUPS_QUERY_KEY,
      params?.page,
      params?.limit,
      params?.search,
      params?.parentId,
    ],
    queryFn: () => customerService.getCustomerGroups(params),
  })
}

// Hook để lấy thông tin chi tiết nhóm khách hàng
export function useCustomerGroup(id: string) {
  return useQuery({
    queryKey: [CUSTOMER_GROUPS_QUERY_KEY, id],
    queryFn: () => customerService.getCustomerGroupById(id),
    enabled: !!id,
  })
}

/**
 * Hook để lấy tất cả customer groups cho select dropdown
 * @returns Query result với danh sách customer groups
 */
export const useCustomerGroupsForSelect = () => {
  return useQuery({
    queryKey: ['customerGroups', 'select'],
    queryFn: async () => {
      const response = await customerService.getAllCustomerGroupsForSelect()
      return response
    },
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}

// Hook để tạo nhóm khách hàng mới
export function useCreateCustomerGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: Omit<CustomerCollection, 'id'>) =>
      customerService.createCustomerGroup(data),
    onSuccess: () => {
      // Invalidate và refetch danh sách nhóm khách hàng
      queryClient.invalidateQueries({ queryKey: [CUSTOMER_GROUPS_QUERY_KEY] })
    },
  })
}

// Hook để cập nhật nhóm khách hàng
export function useUpdateCustomerGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, ...data }: CustomerCollection) =>
      customerService.updateCustomerGroup(id!, data),
    onSuccess: (data) => {
      // Invalidate và refetch danh sách nhóm khách hàng
      queryClient.invalidateQueries({ queryKey: [CUSTOMER_GROUPS_QUERY_KEY] })
      // Update cache của nhóm khách hàng cụ thể
      queryClient.setQueryData([CUSTOMER_GROUPS_QUERY_KEY, data.id], data)
    },
  })
}

// Hook để xóa nhóm khách hàng
export function useDeleteCustomerGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => customerService.deleteCustomerGroup(id),
    onSuccess: () => {
      // Invalidate và refetch danh sách nhóm khách hàng
      queryClient.invalidateQueries({ queryKey: [CUSTOMER_GROUPS_QUERY_KEY] })
    },
  })
}
