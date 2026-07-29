import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  AccessKeyCollection,
  AccessKeyCollectionSearchRequest,
} from '@/lib/parking-service/types/access-key.types'
import { AccessKeyService } from '@/lib/parking-service/services/access-key.service'

// Định nghĩa type cho nhóm định danh (mapping từ AccessKey collections)
export interface IdentityGroup {
  id: string
  name: string
  code: string
  vehicleType: number // 0 = car, 1 = motorcycle
  enabled: boolean
  attributes: Array<{
    id?: string
    collectionId?: string
    code: string
    value: string
  }>
  type: string // Lấy từ attributes
  compareLevel: string // Lấy từ attributes
  compareMethod: string // Lấy từ attributes
  createdAt?: string
  updatedAt?: string
}

// Params cho query list
export interface IdentityGroupQueryParams {
  search?: string
  page?: number
  limit?: number
  collectionId?: string
  status?: string
  type?: string
  [key: string]: any
}

// Create/Update types
export interface CreateIdentityGroupRequest {
  code: string
  name: string
  vehicleType: number
  enabled: boolean
  attributes: Array<{
    code: string
    value: string | number | boolean // Support multiple types for API demo compatibility
  }>
}

export interface UpdateIdentityGroupRequest {
  code?: string
  name?: string
  vehicleType?: number
  enabled?: boolean
  attributes?: Array<{
    code: string
    value: string | number | boolean // Support multiple types for API demo compatibility
  }>
}

// Tạo instance AccessKeyService
const accessKeyService = new AccessKeyService()

// Helper function để mapping AccessKeyCollection sang IdentityGroup (giữ lại cho backward compatibility)
function mapAccessKeyCollectionToIdentityGroup(
  collection: AccessKeyCollection,
): IdentityGroup {
  // Lấy các attributes để mapping
  const typeAttribute = collection.attributes?.find(
    (attr) => attr.code === 'type',
  )
  const plateLevelAttribute = collection.attributes?.find(
    (attr) => attr.code === 'plate_number.validation.level',
  )
  const plateMethodAttribute = collection.attributes?.find(
    (attr) => attr.code === 'plate_number.validation.method',
  )

  return {
    id: collection.id || '',
    name: collection.name,
    code: collection.code,
    vehicleType: collection.vehicleType || 0, // Keep as number
    enabled: collection.enabled,
    attributes: (collection.attributes || []).map((attr) => ({
      code: attr.code,
      value: attr.value.toString(), // Convert to string to match web demo
    })), // Keep full attributes array
    type: typeAttribute?.value.toString() || 'DAILY',
    compareLevel: plateLevelAttribute?.value.toString() || 'EXACTLY',
    compareMethod: plateMethodAttribute?.value.toString() || 'BOTH',
    createdAt: collection.createdUtc,
    updatedAt: collection.updatedUtc,
  }
}

// Hàm chuyển đổi IdentityGroup sang AccessKeyCollection cho create/update
function mapIdentityGroupToAccessKeyCollection(
  data: CreateIdentityGroupRequest | UpdateIdentityGroupRequest,
): Partial<AccessKeyCollection> {
  return {
    code: data.code,
    name: data.name,
    vehicleType: data.vehicleType,
    enabled: data.enabled,
    attributes: data.attributes?.map((attr) => ({
      code: attr.code,
      value: attr.value, // Keep original type (string/number/boolean) for API demo compatibility
    })),
  }
}

// Query keys
const IDENTITY_GROUP_KEYS = {
  all: ['identity-groups'] as const,
  lists: () => [...IDENTITY_GROUP_KEYS.all, 'list'] as const,
  list: (params: IdentityGroupQueryParams) =>
    [...IDENTITY_GROUP_KEYS.lists(), { params }] as const,
  details: () => [...IDENTITY_GROUP_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...IDENTITY_GROUP_KEYS.details(), id] as const,
}

// Lấy danh sách nhóm định danh từ access-key-collections/search (đúng endpoint)
export function useIdentityGroups(params: IdentityGroupQueryParams = {}) {
  return useQuery({
    queryKey: IDENTITY_GROUP_KEYS.list(params),
    queryFn: async () => {
      // Tạo request theo format web demo chính xác
      const searchRequest: AccessKeyCollectionSearchRequest = {
        paging: false, // Web demo sử dụng paging: false
        filter: null, // Web demo sử dụng filter: null
        sorts: 'updatedUtc=desc;createdUtc=desc', // Web demo format với semicolon
      }

      // Gọi API /access-key-collections/search (đúng endpoint cho nhóm định danh)
      const response =
        await accessKeyService.searchAccessKeyCollections(searchRequest)

      // Convert AccessKeyCollection sang IdentityGroup format
      let identityGroups = response.data.map(
        mapAccessKeyCollectionToIdentityGroup,
      )

      // Apply search filter locally nếu có
      if (params.search) {
        const searchLower = params.search.toLowerCase()
        identityGroups = identityGroups.filter(
          (group) =>
            group.name.toLowerCase().includes(searchLower) ||
            group.code.toLowerCase().includes(searchLower),
        )
      }

      // Áp dụng pagination
      const page = params.page || 1
      const limit = params.limit || 10
      const offset = (page - 1) * limit

      return {
        data: identityGroups.slice(offset, offset + limit),
        total: identityGroups.length,
        page,
        limit,
        totalPages: Math.ceil(identityGroups.length / limit),
      }
    },
  })
}

// Lấy chi tiết nhóm định danh
export function useIdentityGroupById(id: string) {
  return useQuery({
    queryKey: IDENTITY_GROUP_KEYS.detail(id),
    queryFn: async () => {
      const collection = await accessKeyService.getAccessKeyCollectionById(id)
      return mapAccessKeyCollectionToIdentityGroup(collection)
    },
    enabled: !!id,
    staleTime: 0, // Không cache, luôn lấy dữ liệu mới nhất
  })
}

// Tạo mới nhóm định danh
export function useCreateIdentityGroup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: CreateIdentityGroupRequest) => {
      const collectionData = mapIdentityGroupToAccessKeyCollection(data)
      const result = await accessKeyService.createAccessKeyCollection(
        collectionData as AccessKeyCollection,
      )
      return mapAccessKeyCollectionToIdentityGroup(result)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: IDENTITY_GROUP_KEYS.all })
    },
  })
}

// Cập nhật nhóm định danh
export function useUpdateIdentityGroup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string
      data: UpdateIdentityGroupRequest
    }) => {
      const collectionData = mapIdentityGroupToAccessKeyCollection(data)
      const result = await accessKeyService.updateAccessKeyCollection(
        id,
        collectionData as AccessKeyCollection,
      )
      return mapAccessKeyCollectionToIdentityGroup(result)
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: IDENTITY_GROUP_KEYS.all })
      queryClient.invalidateQueries({
        queryKey: IDENTITY_GROUP_KEYS.detail(id),
      })
    },
  })
}

// Xoá nhóm định danh
export function useDeleteIdentityGroup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await accessKeyService.deleteAccessKeyCollection(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: IDENTITY_GROUP_KEYS.all })
    },
  })
}

// Khoá/Mở khoá nhóm định danh (toggle enabled status)
export function useToggleIdentityGroupStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      currentEnabled,
    }: {
      id: string
      currentEnabled: boolean
    }) => {
      // Chuyển đổi trạng thái: true (mở khoá) <-> false (khoá)
      const newEnabled = !currentEnabled

      const patchOperations = [
        {
          op: 'replace',
          path: 'enabled',
          value: newEnabled,
        },
      ]

      await accessKeyService.patchAccessKeyCollection(id, patchOperations)
      return newEnabled
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: IDENTITY_GROUP_KEYS.all,
      })
    },
  })
}

// Hook để lấy tất cả identity groups cho select dropdown
export function useIdentityGroupsForSelect() {
  return useQuery({
    queryKey: ['identityGroups', 'select'],
    queryFn: async () => {
      const searchRequest: AccessKeyCollectionSearchRequest = {
        paging: false, // Web demo format
        filter: null, // Web demo format
        sorts: 'updatedUtc=desc;createdUtc=desc', // Web demo format
      }

      const response =
        await accessKeyService.searchAccessKeyCollections(searchRequest)

      // Filter enabled groups locally
      const enabledGroups = response.data.map(
        mapAccessKeyCollectionToIdentityGroup,
      )

      return enabledGroups
    },
    staleTime: 2 * 60 * 1000, // Cache for 2 minutes
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
  })
}

// Hook để lấy access keys theo collection ID
export function useAccessKeysByCollection(collectionId?: string) {
  return useQuery({
    queryKey: ['accessKeys', 'byCollection', collectionId],
    queryFn: async () => {
      if (!collectionId) return []
      return await accessKeyService.getAccessKeysByCollectionId(collectionId)
    },
    enabled: !!collectionId,
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}

// Kiểm tra định danh theo collection trước khi xoá nhóm định danh
export function useCheckIdentityClassificationsByCollection() {
  return useMutation({
    mutationFn: async (collectionId: string) => {
      // Tạo request body để kiểm tra định danh thuộc collection
      const requestBody = {
        paging: true,
        pageIndex: 0,
        pageSize: 1, // Chỉ cần kiểm tra có hay không
        filter: {
          and: [
            {
              and: [
                {
                  queryType: 'TEXT',
                  operation: 'neq',
                  queryKey: 'type',
                  queryValue: 'VEHICLE',
                },
                {
                  queryType: 'BOOLEAN',
                  operation: 'eq',
                  queryKey: 'deleted',
                  queryValue: false,
                },
                {
                  queryType: 'GUID',
                  operation: 'in',
                  queryKey: 'collectionId',
                  queryValue: collectionId,
                },
              ],
            },
          ],
        },
        sorts: 'updatedUtc=desc',
      }

      const response = await accessKeyService.searchAccessKeys(requestBody)
      const identityCount = response.totalCount || 0
      const hasIdentities = identityCount > 0

      return {
        hasIdentities,
        identityCount,
      }
    },
  })
}
