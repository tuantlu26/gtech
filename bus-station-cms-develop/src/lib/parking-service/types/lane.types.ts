// Type definitions cho Lanes trong parking system

export interface Lane {
  id: string
  name: string
  code: string
  type: string
  status: 'active' | 'inactive'
  capacity?: number
  description?: string
  created_at: string
  updated_at: string
}

export interface CreateLaneDto {
  name: string
  code: string
  type: string
  capacity?: number
  description?: string
}

export interface UpdateLaneDto {
  name?: string
  code?: string
  type?: string
  capacity?: number
  description?: string
  status?: 'active' | 'inactive'
}

export interface LanesQueryParams {
  search?: string
  type?: string
  page?: number
  limit?: number
}

export interface LanesResponse {
  lanes: Array<Lane>
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface LaneStatusToggleResponse {
  message: string
  lane: Lane
}
