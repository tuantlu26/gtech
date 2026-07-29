// Types for blacklisted vehicle API
export interface BlacklistedVehicle {
  id: string
  code: string // License plate number
  note: string
  createdUtc: string
  updatedUtc: string
}

export interface BlacklistedVehicleResponse {
  durationInMillisecond: number
  totalCount: number
  totalPage: number
  pageSize: number
  pageIndex: number
  data: Array<BlacklistedVehicle>
  additionalData: Record<string, any>
}

export interface BlacklistedVehicleSearchParams {
  paging: boolean
  pageIndex: number
  pageSize: number
  filter: {
    and: Array<{
      or?: Array<{
        queryType: string
        operation: string
        queryKey: string
        queryValue: string
      }>
      and?: Array<{
        queryType: string
        operation: string
        queryKey: string
        queryValue: string
      }>
    }>
  }
  sorts: string
}

export interface BlacklistedVehicleFilters {
  searchTerm: string
  pageIndex: number
  pageSize: number
}

// Types for updating blacklisted vehicles
export interface UpdateBlacklistedVehicleRequest {
  id: string
  code: string // License plate number
  note: string
}

export interface UpdateBlacklistedVehicleFormData {
  code: string // License plate number
  note: string
}

// Types for creating blacklisted vehicles
export interface CreateBlacklistedVehicleRequest {
  code: string // License plate number
  note: string
}

export interface CreateBlacklistedVehicleFormData {
  code: string // License plate number
  note: string
}