// Các kiểu dữ liệu cho quản lý xe buýt và nhà xe

import type { BusSchedule } from './bus-schedule.types'

// Enum cho loại xe buýt
export enum BusType {
  BED = 'bed',
  CHAIR = 'chair',
  LIMOUSINE = 'limousine',
}

// Kiểu cho ảnh với nhiều kích thước
export interface ImageSizes {
  thumbnail: string
  small: string
  medium: string
  large: string
  original: string
}

export interface BusImage {
  id: string
  original_name: string
  sizes: ImageSizes
  uploaded_at: string // ISO date
}

// Kiểu cho nhà xe (fleet) - sử dụng trực tiếp format từ server (snake_case)
export interface Fleet {
  id: string
  name: string
  description: string
  policy: string
  images?: Array<BusImage> | null
  created_at: string
  updated_at: string
  buses: Array<string>
}

// Kiểu cho xe buýt - sử dụng trực tiếp format từ server (snake_case)
export interface Bus {
  id: string
  license_plate: string
  brand: string
  model: string
  bus_type: BusType | string
  seats: number
  ticket_price: number
  description: string
  images?: Array<BusImage> | null
  is_active: boolean
  fleet: Fleet
  fleet_id: string
  schedules: Array<BusSchedule>
  created_at: string
  updated_at: string
}

// Kiểu request tạo mới xe buýt
export interface CreateBusRequest {
  license_plate: string
  brand: string
  model: string
  bus_type: BusType | string
  seats: number
  description: string
  is_active: boolean
}

// Kiểu request cập nhật xe buýt
export type UpdateBusRequest = Partial<CreateBusRequest>
