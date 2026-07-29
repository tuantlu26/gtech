import React from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BaseParkingService } from '@/lib/parking-service/services/base-parking.service'

// Interface cho customer object từ API
export interface VehicleCustomer {
  id: string
  code: string
  name: string
  address: string
  phoneNumber: string
}

// Interface cho collection object từ API
export interface VehicleCollection {
  id: string
  name: string
  code: string
  vehicleType: number
  enabled: boolean
}

// Interface cho metrics object từ API
export interface VehicleMetric {
  id: string
  name: string
  code: string
  type: number
  status: number
  collectionId: string
}

// Interface cho vehicle renewal được cập nhật theo cấu trúc API thực tế
export interface VehicleForRenewal {
  id: string
  name: string
  code: string
  type: number
  collectionId: string
  customerId?: string
  activateUtc?: string
  lastExpiredUtc?: string
  expiredUtc?: string
  status: number
  note?: string
  createdUtc?: string
  updatedUtc?: string
  customer?: VehicleCustomer
  collection?: VehicleCollection
  metrics?: Array<VehicleMetric>
  selected?: boolean
}

// Interface cho filter condition
export interface FilterCondition {
  queryType?: string
  operation?: string
  queryKey?: string
  queryValue?: string | boolean
  or?: Array<FilterCondition>
  and?: Array<FilterCondition>
}

export interface VehicleRenewalSearchRequest {
  paging: boolean
  pageIndex: number
  pageSize: number
  filter: {
    and: Array<FilterCondition>
  }
  sorts?: string
}

export interface VehicleRenewalSearchResponse {
  data: Array<VehicleForRenewal>
  totalCount: number
  pageIndex: number
  pageSize: number
}

// Interface cho JSON Patch operation
export interface JsonPatchOperation {
  op: 'replace' | 'add' | 'remove' | 'move' | 'copy' | 'test'
  path: string
  value?: any
}

// Interface cho vehicle renewal request
export interface VehicleRenewalRequest {
  ids: Array<string>
  jsonPatchDocument: Array<JsonPatchOperation>
}

// Interface cho vehicle renewal response
export interface VehicleRenewalResponse {
  success: boolean
  message?: string
  data?: any
}

// Interface cho vehicle renewal input từ UI
export interface VehicleRenewalInput {
  vehicleIds: Array<string>
  newExpiryDate: Date
  groupFees: Record<string, number>
}

// Service để gọi API vehicle renewal
class VehicleRenewalService extends BaseParkingService {
  /**
   * Tìm kiếm vehicles để gia hạn
   */
  public async searchVehiclesForRenewal(
    request: VehicleRenewalSearchRequest,
  ): Promise<VehicleRenewalSearchResponse> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl('/access-keys/search'),
        {
          method: 'POST',
          body: JSON.stringify(request),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()

      // Transform data để phù hợp với interface - mapping theo cấu trúc API thực tế
      const transformedData =
        result.data?.map((item: any) => ({
          id: item.id || '',
          name: item.name || '',
          code: item.code || '',
          type: item.type || 0,
          collectionId: item.collectionId || '',
          customerId: item.customerId,
          activateUtc: item.activateUtc,
          lastExpiredUtc: item.lastExpiredUtc,
          expiredUtc: item.expiredUtc,
          status: item.status || 0,
          note: item.note || '',
          createdUtc: item.createdUtc,
          updatedUtc: item.updatedUtc,
          customer: item.customer
            ? {
                id: item.customer.id || '',
                code: item.customer.code || '',
                name: item.customer.name || '',
                address: item.customer.address || '',
                phoneNumber: item.customer.phoneNumber || '',
              }
            : undefined,
          collection: item.collection
            ? {
                id: item.collection.id || '',
                name: item.collection.name || '',
                code: item.collection.code || '',
                vehicleType: item.collection.vehicleType || 0,
                enabled: item.collection.enabled || false,
              }
            : undefined,
          metrics:
            item.metrics?.map((metric: any) => ({
              id: metric.id || '',
              name: metric.name || '',
              code: metric.code || '',
              type: metric.type || 0,
              status: metric.status || 0,
              collectionId: metric.collectionId || '',
            })) || [],
          selected: false,
        })) || []

      return {
        data: transformedData,
        totalCount: result.totalCount || 0,
        pageIndex: result.pageIndex || 0,
        pageSize: result.pageSize || 10,
      }
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Gia hạn phương tiện
   */
  public async renewVehicles(
    input: VehicleRenewalInput,
  ): Promise<VehicleRenewalResponse> {
    try {
      // Tính tổng amount từ groupFees
      const totalAmount = Object.values(input.groupFees).reduce(
        (sum, fee) => sum + fee,
        0,
      )

      // Tạo request theo format API
      const request: VehicleRenewalRequest = {
        ids: input.vehicleIds,
        jsonPatchDocument: [
          {
            op: 'replace',
            path: 'expiredUtc',
            value: {
              expiredUtc: input.newExpiryDate.toISOString(),
              amount: totalAmount,
            },
          },
        ],
      }

      const response = await this.makeAuthenticatedRequest(
        this.createUrl('/access-keys'),
        {
          method: 'PATCH',
          body: JSON.stringify(request),
        },
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(
          errorData.message ||
            `HTTP ${response.status}: ${response.statusText}`,
        )
      }

      const result = await response.json()

      return {
        success: true,
        message: 'Gia hạn phương tiện thành công',
        data: result,
      }
    } catch (error: any) {
      console.error('Vehicle renewal error:', error)
      throw new Error(error.message || 'Có lỗi xảy ra khi gia hạn phương tiện')
    }
  }
}

// Instance của service
const vehicleRenewalService = new VehicleRenewalService()

// Query keys
const VEHICLE_RENEWAL_KEYS = {
  all: ['vehicle-renewal'] as const,
  lists: () => [...VEHICLE_RENEWAL_KEYS.all, 'list'] as const,
  list: (params: any) => [...VEHICLE_RENEWAL_KEYS.lists(), { params }] as const,
}

/**
 * Hook để lấy danh sách vehicles để gia hạn
 */
export function useVehiclesForRenewal(
  pageIndex = 0,
  pageSize = 10,
  filters?: any,
) {
  return useQuery({
    queryKey: VEHICLE_RENEWAL_KEYS.list({ pageIndex, pageSize, filters }),
    queryFn: async () => {
      const now = new Date()
      const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      const epochStart = new Date('1970-01-01T00:00:00Z')

      const request: VehicleRenewalSearchRequest = {
        paging: true,
        pageIndex,
        pageSize,
        filter: {
          and: [
            {
              queryType: 'TEXT',
              operation: 'eq',
              queryKey: 'type',
              queryValue: 'VEHICLE',
            },
            {
              queryType: 'BOOLEAN',
              operation: 'eq',
              queryKey: 'deleted',
              queryValue: 'false',
            },
          ],
        },
        sorts: 'updatedUtc=desc',
      }

      if (filters?.status) {
        request.filter.and.push({
          queryType: 'TEXT',
          operation: 'eq',
          queryKey: 'status',
          queryValue: filters.status,
        })
      }

      // Thêm filter theo vehicle type
      if (filters?.vehicleType) {
        request.filter.and.push({
          queryType: 'TEXT',
          operation: 'eq',
          queryKey: "collection_json ->> 'VehicleType'",
          queryValue: filters.vehicleType,
        })
      }

      // Thêm filter theo collection (identity group)
      if (filters?.collectionId) {
        request.filter.and.push({
          queryType: 'GUID',
          operation: 'in',
          queryKey: 'collectionId',
          queryValue: filters.collectionId,
        })
      }

      // Thêm filter theo customer group
      if (filters?.customerGroupIds && filters.customerGroupIds.length > 0) {
        const customerValue = Array.isArray(filters.customerGroupIds)
          ? filters.customerGroupIds.join(',')
          : filters.customerGroupIds
        request.filter.and.push({
          queryType: 'TEXT',
          operation: 'in',
          queryKey: "customer_json ->> 'CollectionId'",
          queryValue: customerValue,
        })
      }

      // Thêm filter theo date range
      if (filters?.expiryFrom && filters?.expiryTo) {
        const fromDate = filters.expiryFrom.slice(0, 19).replace('T', ' ')
        const toDate = filters.expiryTo.slice(0, 19).replace('T', ' ')
        request.filter.and.push({
          queryType: 'DATETIME',
          operation: 'between',
          queryKey: 'expiredUtc',
          queryValue: `[${fromDate}, ${toDate}]`,
        })
      } else if (filters?.expiryFrom) {
        const fromDate = filters.expiryFrom.slice(0, 19).replace('T', ' ')
        request.filter.and.push({
          queryType: 'DATETIME',
          operation: 'gte',
          queryKey: 'expiredUtc',
          queryValue: fromDate,
        })
      } else if (filters?.expiryTo) {
        const toDate = filters.expiryTo.slice(0, 19).replace('T', ' ')
        request.filter.and.push({
          queryType: 'DATETIME',
          operation: 'lte',
          queryKey: 'expiredUtc',
          queryValue: toDate,
        })
      }

      // Áp dụng special filter types (override date filters)
      if (filters?.filterType === 'expiring') {
        // Sắp hết hạn (Dưới 7 ngày): expiredUtc between [hiện tại, hiện tại + 7 ngày]
        request.filter.and.push({
          queryType: 'DATETIME',
          operation: 'between',
          queryKey: 'expiredUtc',
          queryValue: `[${now.toISOString().slice(0, 19).replace('T', ' ')}, ${sevenDaysFromNow.toISOString().slice(0, 19).replace('T', ' ')}]`,
        })
      } else if (filters?.filterType === 'expired') {
        // Đã hết hạn: expiredUtc between [1970-01-01, hiện tại]
        request.filter.and.push({
          queryType: 'DATETIME',
          operation: 'between',
          queryKey: 'expiredUtc',
          queryValue: `[${epochStart.toISOString().slice(0, 19).replace('T', ' ')}, ${now.toISOString().slice(0, 19).replace('T', ' ')}]`,
        })
      }

      // Thêm keyword filter nếu có (sử dụng OR logic như vehicles page)
      if (filters?.keyword) {
        const keyword = filters.keyword
        // Tạo keyword conditions với OR logic
        const keywordConditions = [
          {
            queryType: 'TEXT',
            operation: 'contains',
            queryKey: 'name',
            queryValue: keyword,
          },
          {
            queryType: 'TEXT',
            operation: 'contains',
            queryKey: 'code',
            queryValue: keyword,
          },
          {
            queryType: 'TEXT',
            operation: 'contains',
            queryKey: 'note',
            queryValue: keyword,
          },
          {
            queryType: 'TEXT',
            operation: 'contains',
            queryKey: "customer_json ->> 'Name'",
            queryValue: keyword,
          },
        ]

        // Thêm OR condition cho keyword search
        request.filter.and.push({
          or: keywordConditions,
        })
      }

      return await vehicleRenewalService.searchVehiclesForRenewal(request)
    },
  })
}

/**
 * Hook để gia hạn phương tiện
 */
export function useRenewVehicles() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: VehicleRenewalInput) =>
      vehicleRenewalService.renewVehicles(input),
    onSuccess: () => {
      // Invalidate và refetch vehicles data
      queryClient.invalidateQueries({ queryKey: VEHICLE_RENEWAL_KEYS.all })
      // Có thể invalidate thêm các queries khác nếu cần
      queryClient.invalidateQueries({ queryKey: ['vehicles'] })
      queryClient.invalidateQueries({ queryKey: ['parking-vehicles'] })
    },
    onError: (error: any) => {
      console.error('Vehicle renewal mutation error:', error)
    },
  })
}

/**
 * Hook để quản lý state của vehicle renewal
 */
export function useVehicleRenewalState() {
  const [selectedVehicles, setSelectedVehicles] = React.useState<
    Array<VehicleForRenewal>
  >([])
  const [newExpiryDate, setNewExpiryDate] = React.useState<Date>()

  // Toggle selection của vehicle
  const toggleVehicleSelection = (vehicle: VehicleForRenewal) => {
    setSelectedVehicles((prev) => {
      const isSelected = prev.some((v) => v.id === vehicle.id)
      if (isSelected) {
        return prev.filter((v) => v.id !== vehicle.id)
      } else {
        return [...prev, { ...vehicle, selected: true }]
      }
    })
  }

  // Remove vehicle khỏi selection
  const removeVehicleFromSelection = (vehicleId: string) => {
    setSelectedVehicles((prev) => prev.filter((v) => v.id !== vehicleId))
  }

  // Clear tất cả selection
  const clearSelection = () => {
    setSelectedVehicles([])
    setNewExpiryDate(undefined)
  }

  // Group vehicles theo collection
  const groupedByCollection = React.useMemo(() => {
    const groups: Record<string, Array<VehicleForRenewal>> = {}
    selectedVehicles.forEach((vehicle) => {
      const collectionId = vehicle.collectionId || 'unknown'
      if (!(collectionId in groups)) {
        groups[collectionId] = []
      }
      groups[collectionId].push(vehicle)
    })
    return groups
  }, [selectedVehicles])

  // State để lưu phí theo từng nhóm
  const [groupFees, setGroupFees] = React.useState<Record<string, number>>({})

  // Cập nhật phí cho một nhóm
  const updateGroupFee = (collectionId: string, fee: number) => {
    setGroupFees((prev) => ({
      ...prev,
      [collectionId]: fee,
    }))
  }

  // Tính phí theo nhóm với phí có thể edit - sử dụng collection.name từ API
  const calculateFees = React.useMemo(() => {
    return Object.entries(groupedByCollection).map(
      ([collectionId, vehicles]) => {
        const feePerVehicle = groupFees[collectionId] || 0
        const collectionName = vehicles[0]?.collection?.name || 'Chưa có nhóm'
        return {
          collectionId,
          collectionName,
          feePerVehicle,
          quantity: vehicles.length,
          totalFee: vehicles.length * feePerVehicle,
        }
      },
    )
  }, [groupedByCollection, groupFees])

  const totalFee = React.useMemo(() => {
    return calculateFees.reduce((sum, fee) => sum + fee.totalFee, 0)
  }, [calculateFees])

  // Lấy phí cho một vehicle cụ thể
  const getVehicleFee = (vehicle: VehicleForRenewal): number => {
    return groupFees[vehicle.collectionId] || 0
  }

  return {
    selectedVehicles,
    newExpiryDate,
    setNewExpiryDate,
    toggleVehicleSelection,
    removeVehicleFromSelection,
    clearSelection,
    groupedByCollection,
    calculateFees,
    totalFee,
    updateGroupFee,
    getVehicleFee,
    groupFees,
  }
}
