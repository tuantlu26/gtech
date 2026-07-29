import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AccessKey } from '@/lib/parking-service/types/access-key.types'
import { AccessKeyService } from '@/lib/parking-service/services/access-key.service'
import { VehicleService } from '@/lib/parking-service/services/vehicle.service'

// Định nghĩa type cho Identity Classification (mapping từ AccessKey)
export interface IdentityClassification {
  id: string
  name: string
  code: string
  type: number // 0: xe, 1: thẻ, 2: khác
  collectionId: string
  activateUtc?: string
  status: number // 1: active, 0: inactive
  note?: string
  createdUtc?: string
  updatedUtc?: string
  collection?: {
    id: string
    name: string
    code: string
    vehicleType: number
    enabled: boolean
    attributes: Array<{
      id?: string
      collectionId?: string
      code: string
      value: string
    }>
  }
  metrics?: Array<{
    id: string
    name: string
    code: string
    type: number
    expiredUtc?: string
    status: number
    note?: string
    customerId?: string
    collectionId?: string
    customer?: {
      id: string
      code: string
      name: string
      address: string
      phoneNumber: string
    }
    collection?: any
  }>
}

// Params cho query list
export interface IdentityClassificationQueryParams {
  search?: string
  page?: number
  limit?: number
  collectionId?: string
  type?: number
  status?: number
  tab?: 'all' | 'assigned' | 'unassigned' // Thêm tab filter
  [key: string]: any
}

// Request tạo mới (match với web demo API)
export interface CreateIdentityClassificationRequest {
  name: string
  code: string
  collectionId: string
  type: number // 0: xe, 1: thẻ, 2: khác
  status: number // 1: active, 0: inactive
  note?: string
}

// Request cập nhật
export interface UpdateIdentityClassificationRequest {
  name?: string
  code?: string
  collectionId?: string
  type?: number
  status?: number
  note?: string
}

// Tạo instance AccessKeyService
const accessKeyService = new AccessKeyService()

// Hàm chuyển đổi AccessKey sang IdentityClassification
function mapAccessKeyToIdentityClassification(
  accessKey: any, // Use any to handle extended response from web demo
): IdentityClassification {
  return {
    id: accessKey.id || '',
    name: accessKey.name,
    code: accessKey.code,
    type: accessKey.type || 0, // 0: xe, 1: thẻ
    collectionId: accessKey.collectionId,
    activateUtc: accessKey.activateUtc,
    status: accessKey.status || 0,
    note: accessKey.note || '',
    createdUtc: accessKey.createdUtc,
    updatedUtc: accessKey.updatedUtc,
    collection: accessKey.collection, // Keep full collection object from API
    metrics: accessKey.metrics, // Keep full metrics array from API
  }
}

// Hàm chuyển đổi IdentityClassification sang AccessKey
function mapIdentityClassificationToAccessKey(
  classification: Partial<
    CreateIdentityClassificationRequest | UpdateIdentityClassificationRequest
  >,
): Partial<AccessKey> {
  return {
    name: classification.name || '',
    code: classification.code || '',
    collectionId: classification.collectionId || '',
    type: classification.type, // 0: xe, 1: thẻ, 2: khác
    status: classification.status, // 1: active, 0: inactive
    note: classification.note || '',
  }
}

// Query keys
const IDENTITY_CLASSIFICATION_KEYS = {
  all: ['identity-classifications'] as const,
  lists: () => [...IDENTITY_CLASSIFICATION_KEYS.all, 'list'] as const,
  list: (params: IdentityClassificationQueryParams) =>
    [...IDENTITY_CLASSIFICATION_KEYS.lists(), { params }] as const,
  details: () => [...IDENTITY_CLASSIFICATION_KEYS.all, 'detail'] as const,
  detail: (id: string) =>
    [...IDENTITY_CLASSIFICATION_KEYS.details(), id] as const,
}

// Map type và status numbers sang text values như web demo
export const mapTypeIdentityClassToText = (type?: number) => {
  switch (type) {
    case 0:
      return 'CARD'
    case 1:
      return 'QRCODE'
    case 2:
      return 'FINGER_PRINT'
    case 3:
      return 'FACE_ID'
    default:
      return undefined
  }
}

export const mapStatusIdentityClassToText = (status?: number) => {
  switch (status) {
    case 0:
      return 'LOCKED'
    case 1:
      return 'IN_USE'
    case 2:
      return 'UN_USED'
    default:
      return undefined
  }
}

// Build base filters theo web demo format
export const buildBaseFilters = () => {
  return [
    // Chỉ lấy định danh cá nhân - loại trừ phương tiện (type != "VEHICLE")
    {
      queryType: 'TEXT',
      operation: 'neq',
      queryKey: 'type',
      queryValue: 'VEHICLE',
    },
    // Chỉ lấy records chưa bị xóa (deleted = false)
    {
      queryType: 'BOOLEAN',
      operation: 'eq',
      queryKey: 'deleted',
      queryValue: false, // Sử dụng boolean value theo web demo format
    },
  ]
}

// Build search filters theo web demo format
export const buildSearchFilters = (searchValue: string) => {
  const normalizedKeyword = searchValue.replace(/[^a-zA-Z0-9]/g, '')
  return {
    or: [
      // Tìm kiếm theo thông tin cơ bản (Name, Code, Note)
      {
        queryType: 'TEXT',
        operation: 'contains',
        queryKey: "REGEXP_REPLACE(Name, '[^a-zA-Z0-9]', '', 'g')",
        queryValue: normalizedKeyword,
      },
      {
        queryType: 'TEXT',
        operation: 'contains',
        queryKey: "REGEXP_REPLACE(Code, '[^a-zA-Z0-9]', '', 'g')",
        queryValue: normalizedKeyword,
      },
      {
        queryType: 'TEXT',
        operation: 'contains',
        queryKey: 'note',
        queryValue: searchValue,
      },
      // Tìm kiếm theo thông tin khách hàng (customer_json)
      {
        queryType: 'TEXT',
        operation: 'contains',
        queryKey: "customer_json ->> 'Name'",
        queryValue: searchValue,
      },
      {
        queryType: 'TEXT',
        operation: 'contains',
        queryKey: "customer_json ->> 'Address'",
        queryValue: searchValue,
      },
      {
        queryType: 'TEXT',
        operation: 'contains',
        queryKey: "customer_json ->> 'PhoneNumber'",
        queryValue: searchValue,
      },
      // Tìm kiếm theo thông tin AccessKey liên quan (metrics_json) - theo web demo
      {
        queryType: 'TEXT',
        operation: 'jexists',
        queryKey: 'metrics_json.RelatedAccessKey.Code',
        queryValue: searchValue,
      },
      {
        queryType: 'TEXT',
        operation: 'jexists',
        queryKey: 'metrics_json.RelatedAccessKey.Name',
        queryValue: searchValue,
      },
    ],
  }
}

// Lấy danh sách định danh từ AccessKeys
// Áp dụng cấu trúc search theo web demo với complex filter conditions
export function useIdentityClassifications(
  params: IdentityClassificationQueryParams = {},
) {
  return useQuery({
    queryKey: IDENTITY_CLASSIFICATION_KEYS.list(params),
    queryFn: async () => {
      const baseFilters = buildBaseFilters()

      // Thêm tab filter cho assigned/unassigned - dựa trên metrics_json
      if (params.tab === 'assigned') {
        // Đã gán phương tiện: json_array_length(metrics_json) >= 1
        baseFilters.push({
          queryType: 'NUMBER',
          operation: 'gte',
          queryKey: 'json_array_length(metrics_json)',
          queryValue: '1',
        })
      } else if (params.tab === 'unassigned') {
        // Chưa gán phương tiện: json_array_length(COALESCE(metrics_json, '[]'::json)) = 0
        baseFilters.push({
          queryType: 'NUMBER',
          operation: 'eq',
          queryKey: "json_array_length(COALESCE(metrics_json, '[]'::json))",
          queryValue: '0',
        })
      }

      // Thêm filters dựa trên params - áp dụng server-side filtering
      if (params.collectionId) {
        baseFilters.push({
          queryType: 'GUID',
          operation: 'in', // Dùng 'in' theo web demo format
          queryKey: 'collectionId',
          queryValue: params.collectionId,
        })
      }

      if (params.type !== undefined) {
        const typeText = mapTypeIdentityClassToText(params.type)
        if (typeText) {
          baseFilters.push({
            queryType: 'TEXT',
            operation: 'eq',
            queryKey: 'type',
            queryValue: typeText,
          })
        }
      }

      if (params.status !== undefined) {
        const statusText = mapStatusIdentityClassToText(params.status)
        if (statusText) {
          baseFilters.push({
            queryType: 'TEXT',
            operation: 'eq',
            queryKey: 'status',
            queryValue: statusText,
          })
        }
      }

      // Xây dựng filter object theo web demo format với nested AND/OR conditions
      const filterAnd: Array<{ and?: Array<any>; or?: Array<any> }> = [
        { and: baseFilters },
      ]

      // Thêm search filters nếu có - tìm kiếm đa fields với REGEXP_REPLACE và jexists
      if (params.search) {
        filterAnd.push(buildSearchFilters(params.search))
      }

      // Tạo request body theo web demo format - server-side pagination
      const searchRequest = {
        paging: true,
        pageIndex: params.page || 0,
        pageSize: params.limit || 10,
        filter: {
          and: filterAnd,
        },
        sorts: 'updatedUtc=desc',
      }

      // Gọi API với complex filter để server xử lý search và pagination
      const response = await accessKeyService.searchAccessKeys(searchRequest)

      // Convert AccessKey sang IdentityClassification format cho UI
      const identityClassifications = response.data.map(
        mapAccessKeyToIdentityClassification,
      )

      // Trả về với pagination metadata
      return {
        data: identityClassifications,
        total: response.totalCount || identityClassifications.length,
        page: (params.page || 0) + 1, // Convert từ 0-based sang 1-based
        limit: params.limit || 10,
        totalPages: Math.ceil(
          (response.totalCount || identityClassifications.length) /
            (params.limit || 10),
        ),
      }
    },
  })
}

// Lấy chi tiết định danh
export function useIdentityClassificationById(id: string, enabled = true) {
  return useQuery({
    queryKey: ['identity-classification', id],
    queryFn: async () => {
      const accessKey = await accessKeyService.getAccessKeyById(id)
      return mapAccessKeyToIdentityClassification(accessKey)
    },
    enabled: enabled && Boolean(id),
    staleTime: 0, // Không cache, luôn lấy dữ liệu mới nhất
  })
}

// Tạo mới định danh
export function useCreateIdentityClassification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: CreateIdentityClassificationRequest) => {
      const accessKeyData = mapIdentityClassificationToAccessKey(data)
      const result = await accessKeyService.createAccessKey(
        accessKeyData as AccessKey,
      )
      return mapAccessKeyToIdentityClassification(result)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: IDENTITY_CLASSIFICATION_KEYS.all,
      })
    },
  })
}

// Cập nhật định danh
export function useUpdateIdentityClassification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string
      data: UpdateIdentityClassificationRequest
    }) => {
      const accessKeyData = mapIdentityClassificationToAccessKey(data)
      const result = await accessKeyService.updateAccessKey(
        id,
        accessKeyData as AccessKey,
      )
      return mapAccessKeyToIdentityClassification(result)
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({
        queryKey: IDENTITY_CLASSIFICATION_KEYS.all,
      })
      queryClient.invalidateQueries({
        queryKey: IDENTITY_CLASSIFICATION_KEYS.detail(id),
      })
    },
  })
}

// Xoá định danh
export function useDeleteIdentityClassification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await accessKeyService.deleteAccessKey(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: IDENTITY_CLASSIFICATION_KEYS.all,
      })
    },
  })
}

// Toggle trạng thái định danh (chuyển đổi giữa Đã khóa và Đang sử dụng)
export function useToggleIdentityClassificationStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      currentStatus,
    }: {
      id: string
      currentStatus: number
    }) => {
      // Chuyển đổi trạng thái: 0 (Đã khóa) <-> 1 (Đang sử dụng)
      const newStatus = currentStatus === 1 ? 0 : 1

      const patchRequest = {
        ids: [id],
        jsonPatchDocument: [
          {
            op: 'replace' as const,
            path: 'status',
            value: newStatus,
          },
        ],
      }

      await accessKeyService.patchAccessKeys(patchRequest)
      return newStatus
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: IDENTITY_CLASSIFICATION_KEYS.all,
      })
    },
  })
}

// Tạo instance VehicleService
const vehicleService = VehicleService.getInstance()

// Kiểm tra vehicles theo collection trước khi xoá định danh
export function useCheckVehiclesByCollection() {
  return useMutation({
    mutationFn: async (collectionId: string) => {
      const result =
        await vehicleService.checkVehiclesByCollectionId(collectionId)
      return result
    },
  })
}
