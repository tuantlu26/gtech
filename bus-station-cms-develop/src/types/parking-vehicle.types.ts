// Vehicle status enum dựa trên API spec
export enum VehicleStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  EXPIRED = 'expired',
}

// Interface cho IdentityGroup (từ API spec)
export interface IdentityGroup {
  id: string
  name: string
  description?: string
  created_at: string
  updated_at: string
}

// Interface chính cho Vehicle dựa trên API spec
export interface Vehicle {
  id: string
  name: string
  license_plate: string
  activity_start_date: string // ISO date string
  expiry_date: string // ISO date string
  identity_group_id: string
  // Customer info theo API spec - không nest trong object
  customer_name?: string
  customer_phone?: string
  customer_email?: string
  status: VehicleStatus
  notes?: string
  fleet_id?: string
  is_active: boolean
  created_at: string
  updated_at: string
  // Thêm các field có thể có từ API
  identity_group?: IdentityGroup
  fleet?: any // Fleet object nếu cần
  // Legacy field để backward compatible
  customer_info?: {
    name?: string
    email?: string
    phone_number?: string
    address?: string
  }
}

// DTO để tạo vehicle mới (dựa trên CreateVehicleDto từ API spec)
export interface CreateVehicleRequest {
  name: string
  license_plate: string
  activity_start_date: string // ISO date string
  expiry_date: string // ISO date string
  identity_group_id: string
  // Customer info theo API spec - không nest trong object
  customer_name?: string
  customer_phone?: string
  customer_email?: string
  status?: VehicleStatus
  notes?: string
  fleet_id?: string
}

// DTO để cập nhật vehicle (dựa trên UpdateVehicleDto từ API spec)
export interface UpdateVehicleRequest {
  name?: string
  license_plate?: string
  activity_start_date?: string
  expiry_date?: string
  identity_group_id?: string
  // Customer info theo API spec - không nest trong object
  customer_name?: string
  customer_phone?: string
  customer_email?: string
  status?: VehicleStatus
  notes?: string
  fleet_id?: string
}

// Query parameters cho tìm kiếm vehicles (dựa trên API spec)
export interface VehicleQueryParams {
  // Pagination
  page?: number
  limit?: number

  // Basic filtering
  search?: string // Tìm kiếm theo tên hoặc biển số
  license_plate?: string // Filter theo biển số cụ thể
  identity_group_id?: string
  fleet_id?: string
  status?: VehicleStatus

  // Customer filtering
  customer_name?: string // Filter theo tên khách hàng
  customer_phone?: string // Filter theo SĐT khách hàng
  customer_email?: string // Filter theo email khách hàng

  // Date filtering theo ngày hoạt động
  activity_start_from?: string // YYYY-MM-DD - Hoạt động từ ngày
  activity_start_to?: string // YYYY-MM-DD - Hoạt động đến ngày

  // Date filtering theo ngày hết hạn
  expiry_from?: string // YYYY-MM-DD - Hết hạn từ ngày
  expiry_to?: string // YYYY-MM-DD - Hết hạn đến ngày

  // Legacy date filtering (để backward compatible)
  expiring_within_days?: number // Lọc xe sắp hết hạn trong X ngày
  created_after?: string // YYYY-MM-DD
  created_before?: string // YYYY-MM-DD

  // Include options
  include_inactive?: boolean // Bao gồm xe không hoạt động

  // Sorting
  sort_by?:
    | 'name'
    | 'license_plate'
    | 'activity_start_date'
    | 'expiry_date'
    | 'created_at'
    | 'updated_at'
  sort_order?: 'asc' | 'desc'

  // Include related data (legacy - có thể không cần với API mới)
  include_identity_group?: boolean
  include_fleet?: boolean
}

// Response cho paginated results
export interface VehiclesPaginatedResponse {
  data: Vehicle[]
  meta: {
    total: number
    page: number
    limit: number
    pages: number
  }
}

// API Error interface
export interface ApiError {
  statusCode: number
  message: string | Array<string>
  error: string
}
