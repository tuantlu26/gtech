// Types cho API users
export interface User {
  id: string
  firstName?: string
  lastName?: string
  upn: string
  editable: boolean
  locked: boolean
  appPermission: string
  group?: UserGroup
}

export interface UserGroup {
  id: string
  name: string
  enabled: boolean
  editable: boolean
  deleted: boolean
  roles: Array<any>
}

export interface UsersResponse {
  durationInMillisecond: number
  totalCount: number
  totalPage: number
  pageSize: number
  pageIndex: number
  data: Array<User>
  additionalData: any
}

// Types cho API clients
export type ClientsResponse = Array<string>

// Types cho request
export interface UsersSearchRequest {
  paging: boolean
  filter: any
}

// Types cho data đã mapping để sử dụng trong component
export interface CreatorOption {
  value: string
  label: string
  type: 'user' | 'client'
}
