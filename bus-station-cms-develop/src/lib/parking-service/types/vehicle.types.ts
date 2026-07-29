/**
 * Vehicle API Types dựa trên response structure thực tế
 */

// Enum cho loại xe - sử dụng string values như web demo
export enum VehicleType {
  CAR = 'car', // Ô tô
  MOTORBIKE = 'motorbike', // Xe máy
  BICYCLE = 'bicycle', // Xe đạp
}

// Mapping cho API query values (uppercase)
export const VehicleTypeApiValues = {
  [VehicleType.CAR]: 'CAR',
  [VehicleType.MOTORBIKE]: 'MOTORBIKE',
  [VehicleType.BICYCLE]: 'BICYCLE',
}

// Mapping cho API create/update values (số)
export const VehicleTypeNumericValues = {
  [VehicleType.CAR]: 0,
  [VehicleType.MOTORBIKE]: 1,
  [VehicleType.BICYCLE]: 2,
}

// Enum cho trạng thái - match với API thực tế
export enum VehicleStatus {
  LOCKED = 'LOCKED', // Đã khóa
  IN_USE = 'IN_USE', // Đang sử dụng
}

// Mapping cho API status values (số) - data trả về từ API
export const VehicleStatusNumericValues = {
  [VehicleStatus.LOCKED]: 0,
  [VehicleStatus.IN_USE]: 1,
}

// Mapping ngược từ number về enum
export const VehicleStatusFromNumeric = {
  0: VehicleStatus.LOCKED,
  1: VehicleStatus.IN_USE,
}

// Labels cho trạng thái
export const VehicleStatusLabels = {
  [VehicleStatus.LOCKED]: 'Đã khóa',
  [VehicleStatus.IN_USE]: 'Đang sử dụng',
}

// Labels cho loại xe
export const VehicleTypeLabels = {
  [VehicleType.CAR]: 'Ô tô',
  [VehicleType.MOTORBIKE]: 'Xe máy',
  [VehicleType.BICYCLE]: 'Xe đạp',
}

// Customer info trong vehicle
export interface VehicleCustomer {
  id: string
  code: string
  name: string
  address: string
  phoneNumber: string
  collection?: VehicleCollection // Thêm dòng này
}

// Collection info trong vehicle
export interface VehicleCollection {
  id: string
  name: string
  code: string
  vehicleType: VehicleType
  enabled: boolean
}

// Metrics info trong vehicle
export interface VehicleMetric {
  id: string
  name: string
  code: string
  type: number
  status: number
  collectionId: string
}

// Vehicle entity chính
export interface Vehicle {
  id: string
  name: string
  code: string // Biển số xe
  type: string // Sử dụng string thay vì VehicleType enum
  collectionId: string
  customerId: string
  activateUtc: string
  expiredUtc: string
  note?: string
  status: 0 | 1
  deleted?: boolean
  createdUtc?: string
  updatedUtc?: string
  // Thêm các field JSON từ API
  collection_json?: any
  customer_json?: any
  metrics_json?: any
  customer?: VehicleCustomer
  collection?: VehicleCollection
  metrics?: Array<VehicleMetric>
}

// Request filter structure
export interface VehicleFilter {
  and?: Array<VehicleFilterCondition | VehicleFilter>
  or?: Array<VehicleFilterCondition | VehicleFilter>
}

export interface VehicleFilterCondition {
  queryType: 'TEXT' | 'BOOLEAN' | 'NUMBER' | 'DATE' | 'DATETIME' | 'GUID'
  operation:
    | 'eq'
    | 'ne'
    | 'gt'
    | 'lt'
    | 'gte'
    | 'lte'
    | 'contains'
    | 'startsWith'
    | 'endsWith'
    | 'in'
    | 'between'
    | 'jexists'
  queryKey: string
  queryValue: string | number | boolean
  and?: Array<VehicleFilterCondition | VehicleFilter>
  or?: Array<VehicleFilterCondition | VehicleFilter>
}

// Query params cho search endpoint
export interface VehicleSearchRequest {
  paging: boolean
  pageIndex: number
  pageSize: number
  filter: VehicleFilter
  sorts?: string
}

// Response structure
export interface VehicleSearchResponse {
  durationInMillisecond: number
  totalCount: number
  totalPage: number
  pageSize: number
  pageIndex: number
  data: Array<Vehicle>
  additionalData?: {
    summary?: Array<{
      vehicleType: VehicleType
      count: number
    }>
  }
}

// Create/Update request types
export interface CreateVehicleRequest {
  name: string
  code: string // Biển số xe
  type: number // Sử dụng number cho API (0: car, 1: motorbike, 2: bicycle)
  collectionId: string
  customerId: string
  metrics?: Array<string> // Định danh IDs
  activateUtc: string
  expiredUtc: string
  status: number // Sử dụng number cho API (0: inactive, 1: active, 2: locked, 3: in_use)
  note?: string
}

export interface UpdateVehicleRequest {
  name?: string
  code?: string // Biển số xe
  type?: number // Sử dụng number cho API
  collectionId?: string
  customerId?: string
  metrics?: Array<string> // Định danh IDs
  activateUtc?: string
  expiredUtc?: string
  status?: number // Sử dụng number cho API
  note?: string
}

// Query params cho component
export interface VehicleQueryParams {
  page?: number
  paging?: boolean
  limit?: number
  pageIndex?: number
  pageSize?: number
  search?: string
  licensePlate?: string
  vehicleType?: string // Sử dụng string thay vì VehicleType enum
  status?: VehicleStatus
  customerId?: string
  collectionId?: string
  // Date filters
  activateFrom?: string
  activateTo?: string
  expiryFrom?: string
  expiryTo?: string
  // Sort
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// Table actions interface
export interface VehicleTableActions {
  onEdit: (vehicle: Vehicle) => void
  onDelete: (vehicle: Vehicle) => void
  onActivate: (vehicleId: string) => void
  onDeactivate: (vehicleId: string) => void
  onCustomerClick: (customerId: string) => void
  isActivating?: boolean
  isDeactivating?: boolean
}

// Filter form interface dựa trên EntryVehiclesFilterForm
export interface VehicleFilterForm {
  keyword?: string
  status?: VehicleStatus
  vehicleType?: string
  collectionId?: string | Array<string> // Hỗ trợ multiple collection IDs
  customerGroupIds?: Array<string> // Hỗ trợ multiple customer group IDs
  createdBy?: string
  activateFrom?: string
  activateTo?: string
  expiryFrom?: string
  expiryTo?: string
  updatedFrom?: string // Thêm field cho filter theo ngày cập nhật
  updatedTo?: string // Thêm field cho filter theo ngày cập nhật
  pageIndex?: number
  pageSize?: number
}

// JSON Patch operation interface
export interface JsonPatchOperation {
  op: 'replace' | 'add' | 'remove' | 'move' | 'copy' | 'test'
  path: string
  value?: any
  from?: string
}

// JSON Patch batch update request
export interface VehicleBatchUpdateRequest {
  ids: Array<string>
  jsonPatchDocument: Array<JsonPatchOperation>
}
