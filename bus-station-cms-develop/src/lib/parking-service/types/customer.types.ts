// Định nghĩa các type cho customer management trong hệ thống parking

// Customer Collection types
export interface CustomerCollection {
  id?: string
  name: string
  code: string
  parentId?: string
  autoRenewal: number
  deleted?: boolean
  created_utc?: string
  updated_utc?: string
  numberOfVehicle?: number
}

export interface CustomerCollectionSearchRequest {
  paging: boolean
  filter?: {
    and?: Array<any>
    or?: Array<any>
  }
  sorts?: string
  pageIndex: number
  pageSize: number
}

export interface CustomerCollectionSearchResponse {
  data: Array<CustomerCollection>
  totalCount: number
  pageIndex: number
  pageSize: number
}

// Customer types
export interface Customer {
  id?: string
  code: string
  name: string
  collectionId?: string // Make optional to match UI usage
  address?: string
  phoneNumber?: string
  deleted?: boolean
  createdUtc?: string
  updatedUtc?: string
  // Thêm field collection từ API response thực tế
  collection?: {
    id: string
    code: string
    name: string
    numberOfVehicle?: number
  }
}

export interface CustomerSearchRequest {
  paging: boolean
  pageIndex: number
  pageSize: number
  filter?: any
  sorts?: string
}

export interface CustomerSearchResponse {
  data: Array<Customer>
  totalCount: number
  pageIndex: number
  pageSize: number
}
