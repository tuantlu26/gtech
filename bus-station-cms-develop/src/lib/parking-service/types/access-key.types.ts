// Định nghĩa các type cho access key management trong hệ thống parking

// Access Key Collection types
export interface AccessKeyCollectionAttribute {
  code: string
  value: string | number | boolean
}

export interface AccessKeyCollection {
  id?: string
  name: string
  code: string
  vehicleType: number
  enabled: boolean
  attributes?: Array<AccessKeyCollectionAttribute>
  createdUtc?: string
  updatedUtc?: string
}

export interface AccessKeyCollectionSearchRequest {
  paging: boolean
  pageIndex?: number // Optional, only when paging = true
  pageSize?: number // Optional, only when paging = true
  filter?: any
  sorts?: string
}

export interface AccessKeyCollectionSearchResponse {
  data: Array<AccessKeyCollection>
  totalCount: number
  pageIndex: number
  pageSize: number
}

// Access Key types
export interface AccessKey {
  id?: string
  name: string
  code: string
  collectionId: string
  collectionName?: string // Thêm field này để mapping nhóm định danh
  customerId?: string
  customerName?: string // Thêm field này để mapping khách hàng
  type: number // 0: xe, 1: thẻ
  status: number
  note?: string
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
  }>
  activateUtc?: string
  expiredUtc?: string
  deleted?: boolean
  createdUtc?: string
  updatedUtc?: string
  collection?: AccessKeyCollection
}

// Filter condition type cho web demo format
export interface AccessKeyFilterCondition {
  queryType: string
  operation: string
  queryKey: string
  queryValue: string | boolean | number
}

// Nested filter structure cho web demo format
export interface AccessKeyFilter {
  and?: Array<AccessKeyFilterCondition | AccessKeyFilter>
  or?: Array<AccessKeyFilterCondition | AccessKeyFilter>
}

// Cập nhật AccessKeySearchRequest để match format của web demo
export interface AccessKeySearchRequest {
  paging: boolean
  pageIndex: number
  pageSize: number
  filter?: AccessKeyFilter
  sorts?: string
}

export interface AccessKeySearchResponse {
  data: Array<AccessKey>
  totalCount: number
  pageIndex: number
  pageSize: number
}

export interface AccessKeyPatchRequest {
  ids: Array<string>
  jsonPatchDocument: Array<{
    op: 'replace' | 'add' | 'remove'
    path: string
    value: any
  }>
}
