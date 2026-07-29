// Các kiểu dữ liệu cho quản lý lịch trình xe buýt

import type { Bus } from '@/types/fleet-bus.types'
import type { BusDropoff } from '@/types/bus-dropoff.types'
import type { Place } from './place.types'

// Kiểu cho lịch trình xe buýt - sử dụng trực tiếp format từ server (snake_case)
export interface BusSchedule {
  id: string
  bus_id: string
  departure_place_id: number
  arrival_place_id: number
  departure_time: string // HH:mm:ss
  arrival_time: string // HH:mm:ss
  day_of_week: number // Giữ lại để backward compatibility
  days_of_week?: Array<number> // Mảng ngày trong tuần mới
  price: number
  available_seats: number
  is_active: boolean
  notes: string
  created_at: string
  updated_at: string
  bus: Bus
  departure_place?: Place
  arrival_place?: Place
  dropoffs: Array<Array<BusDropoff>> // Mảng lồng nhau theo API
}

// Kiểu request tạo mới lịch trình xe buýt
export interface CreateBusScheduleRequest {
  bus_id: string
  departure_place_id: number
  arrival_place_id?: number
  departure_time: string // HH:mm:ss
  arrival_time?: string // HH:mm:ss
  day_of_week?: number // Giữ lại để backward compatibility
  days_of_week?: Array<number> // Mảng ngày trong tuần
  price?: number
  available_seats?: number
  is_active?: boolean
  notes?: string
}

// Kiểu request cập nhật lịch trình xe buýt
export type UpdateBusScheduleRequest = Partial<CreateBusScheduleRequest>

// Kiểu cho tìm kiếm lịch trình
export interface SearchBusScheduleParams {
  fromPlaceId: number
  toPlaceId: number
  numTickets: number
  departureDate: string // YYYY-MM-DD
  busTypes?: Array<'bed' | 'chair' | 'limousine'>
  sortByDepartureTime?: 'asc' | 'desc'
  sortByPrice?: 'asc' | 'desc'
  departureTimeFrom?: string // HH:MM
  departureTimeTo?: string // HH:MM
}
