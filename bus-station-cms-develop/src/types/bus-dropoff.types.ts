// Các kiểu dữ liệu cho quản lý điểm dừng xe buýt

import type { Place } from './place.types'

// Kiểu cho điểm dừng (dropoff) - sử dụng trực tiếp format từ server (snake_case)
export interface BusDropoff {
  id: string
  bus_schedule_id: string
  arrival_place_id: number
  location_name: string
  duration_minutes: number
  ticket_price: number
  dropoff_order: number
  is_active: boolean
  created_at: string
  updated_at: string
  bus_schedule: Record<string, any>
  arrival_place?: Place
  arrival_time: string // HH:mm:ss
  arrival_date: string // yyyy-MM-dd
}

// Kiểu request tạo mới điểm dừng
export interface CreateBusDropoffRequest {
  arrival_place_id: number
  location_name?: string
  duration_minutes?: number
  ticket_price: number
  dropoff_order: number
}

// Kiểu request cập nhật điểm dừng
export type UpdateBusDropoffRequest = Partial<CreateBusDropoffRequest>

// Kiểu cho thông tin thời gian đến
export interface ArrivalTimeInfo {
  arrival_time: string // HH:mm:ss
  arrival_date: string // yyyy-MM-dd
  duration: number // minutes
  departure_time: string // HH:mm:ss
  departure_date: string // yyyy-MM-dd
}
