import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import * as React from 'react'
import type {
  CreateVehicleRequest,
  UpdateVehicleRequest,
  VehicleFilterForm,
  VehicleQueryParams,
} from '@/lib/parking-service/types/vehicle.types'
import { vehicleService } from '@/lib/parking-service'
import { accessKeyService } from '@/lib/parking-service/services/access-key.service'

// Hook để tìm kiếm vehicles với filters
export function useVehiclesWithFilters(filters: VehicleFilterForm) {
  // Tạo stable query key bằng cách serialize các giá trị quan trọng
  const queryKey = React.useMemo(() => {
    const {
      pageIndex,
      pageSize,
      keyword,
      status,
      vehicleType,
      collectionId,
      customerGroupIds,
      activateFrom,
      activateTo,
      expiryFrom,
      expiryTo,
      updatedFrom,
      updatedTo,
    } = filters

    return [
      'vehicles',
      'filters',
      {
        pageIndex,
        pageSize,
        keyword,
        status,
        vehicleType,
        collectionId,
        customerGroupIds: customerGroupIds?.sort(), // Sort array để đảm bảo stable
        activateFrom,
        activateTo,
        expiryFrom,
        expiryTo,
        updatedFrom,
        updatedTo,
      },
    ]
  }, [filters])

  return useQuery({
    queryKey,
    queryFn: () => vehicleService.getVehiclesWithFilters(filters),
    staleTime: 1000 * 60 * 5, // 5 phút
  })
}

// Hook để lấy vehicles theo query params
export function useVehicles(params: VehicleQueryParams) {
  return useQuery({
    queryKey: ['vehicles', params],
    queryFn: () => vehicleService.getVehicles(params),
    staleTime: 1000 * 60 * 5, // 5 phút
  })
}

// Hook để lấy vehicle theo ID
export function useVehicleById(id: string, enabled = true) {
  return useQuery({
    queryKey: ['vehicle', id],
    queryFn: () => accessKeyService.getAccessKeyById(id),
    enabled: enabled && Boolean(id),
    staleTime: 0, // Không cache, luôn lấy dữ liệu mới nhất
  })
}

// Hook để tìm kiếm vehicle theo biển số
export function useVehicleByLicensePlate(licensePlate: string, enabled = true) {
  return useQuery({
    queryKey: ['vehicle', 'license-plate', licensePlate],
    queryFn: () => vehicleService.getVehicleByLicensePlate(licensePlate),
    enabled: enabled && Boolean(licensePlate),
    staleTime: 1000 * 60 * 5, // 5 phút
  })
}

// Hook để lấy vehicle stats từ existing data
export function useVehicleStats() {
  return useQuery({
    queryKey: ['vehicles', 'stats'],
    queryFn: async () => {
      // Sử dụng existing method để tính stats
      const allVehicles = await vehicleService.getVehicles({
        pageIndex: 0,
        pageSize: 1000,
      })
      const vehicles = allVehicles.data

      return {
        total: vehicles.length,
        active: vehicles.filter((v) => v.status === 1).length,
        inactive: vehicles.filter((v) => v.status === 0).length,
        inParking: vehicles.filter((v) => v.status === 1).length, // Giả sử status 1 là đang trong bãi
      }
    },
    staleTime: 1000 * 60 * 2, // 2 phút
  })
}

// Hook để lấy vehicles của một customer
export function useVehiclesByCustomer(customerId: string, enabled = true) {
  return useQuery({
    queryKey: ['vehicles', 'customer', customerId],
    queryFn: async () => {
      // Tự format filter vì accessKeyService.buildSearchRequest không hỗ trợ customerId
      // Nhưng đảm bảo có filter deleted=false
      const searchRequest = {
        paging: false,
        pageIndex: 0,
        pageSize: 100,
        filter: {
          and: [
            {
              queryType: 'BOOLEAN',
              operation: 'eq',
              queryKey: 'deleted',
              queryValue: false,
            },
            {
              queryType: 'GUID',
              operation: 'eq',
              queryKey: 'customerId',
              queryValue: customerId,
            },
          ],
        },
        sorts: 'updatedUtc=desc',
      }

      return accessKeyService.searchAccessKeys(searchRequest)
    },
    enabled: enabled && Boolean(customerId),
    staleTime: 1000 * 60 * 5, // 5 phút
  })
}

// Hook để tạo vehicle mới
export function useCreateVehicle() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (vehicle: CreateVehicleRequest) =>
      vehicleService.createVehicle(vehicle),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] })
      toast.success('Tạo phương tiện thành công!')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi tạo phương tiện')
    },
  })
}

// Hook để cập nhật vehicle
export function useUpdateVehicle() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateVehicleRequest }) =>
      vehicleService.updateVehicle(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] })
      queryClient.invalidateQueries({ queryKey: ['vehicle'] })
      toast.success('Cập nhật phương tiện thành công!')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi cập nhật phương tiện')
    },
  })
}

// Hook để xóa vehicle
export function useDeleteVehicle() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => vehicleService.deleteVehicle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] })
      toast.success('Xóa phương tiện thành công!')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi xóa phương tiện')
    },
  })
}

// Hook để kích hoạt vehicle
export function useActivateVehicle() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (vehicleId: string) =>
      vehicleService.activateVehicle(vehicleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] })
      toast.success('Kích hoạt phương tiện thành công!')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi kích hoạt phương tiện')
    },
  })
}

// Hook để hủy kích hoạt vehicle
export function useDeactivateVehicle() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (vehicleId: string) =>
      vehicleService.deactivateVehicle(vehicleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] })
      toast.success('Hủy kích hoạt phương tiện thành công!')
    },
    onError: (error: any) => {
      toast.error(
        error?.message || 'Có lỗi xảy ra khi hủy kích hoạt phương tiện',
      )
    },
  })
}

// Hook để bulk operations on vehicles
export function useBulkVehicleOperations() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      vehicleIds,
      operation,
    }: {
      vehicleIds: Array<string>
      operation: 'activate' | 'deactivate' | 'delete'
    }) => {
      // Thực hiện bulk operations bằng cách gọi từng operation riêng lẻ
      switch (operation) {
        case 'activate':
          await Promise.all(
            vehicleIds.map((id) => vehicleService.activateVehicle(id)),
          )
          break
        case 'deactivate':
          await Promise.all(
            vehicleIds.map((id) => vehicleService.deactivateVehicle(id)),
          )
          break
        case 'delete':
          await Promise.all(
            vehicleIds.map((id) => vehicleService.deleteVehicle(id)),
          )
          break
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] })
      const operationNames = {
        activate: 'kích hoạt',
        deactivate: 'hủy kích hoạt',
        delete: 'xóa',
      }
      toast.success(
        `Đã ${operationNames[variables.operation]} ${variables.vehicleIds.length} phương tiện!`,
      )
    },
    onError: (error: any) => {
      toast.error(
        error?.message || 'Có lỗi xảy ra khi thực hiện thao tác hàng loạt',
      )
    },
  })
}
