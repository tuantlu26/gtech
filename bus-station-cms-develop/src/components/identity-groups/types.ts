// Interface cho penalty config
export interface PenaltyConfig {
  minutes: number
  value: number
}

// Interface cho charge block
export interface ChargeBlock {
  minutes: number
  value: number
}

// Interface cho charge config
export interface ChargeConfig {
  from: string | null
  to: string | null
  blocks: Array<ChargeBlock>
}

// Interface chính cho Identity Group form data
export interface IdentityGroupFormData {
  id?: string
  name: string
  code: string
  vehicleType: number
  enabled: boolean
  copyFromGroup?: string
  attributes: {
    'charge.penalties': Array<PenaltyConfig>
    'charge.blocks': Array<ChargeConfig>
    'charge.type': string
    'charge.full_day_amount': number
    'charge.apply_max_range_in_hours': number
    'charge.free_in_minutes': number
    'renewal.charge': number
    exit_by_loop: boolean
    entry_by_loop: boolean
    'plate_number.validation.level': string
    'plate_number.validation.method': string
    lanes: Array<string>
    type: string
  }
}

// Constants
export const TYPE_OPTIONS = [
  { value: 'MONTHLY', label: 'Tháng' },
  { value: 'DAILY', label: 'Ngày' },
  { value: 'VIP', label: 'VIP' },
]

export const VEHICLE_TYPE_OPTIONS = [
  { value: 0, label: 'Ô tô' },
  { value: 1, label: 'Xe máy' },
  { value: 2, label: 'Xe đạp' },
]

export const PLATE_VALIDATION_LEVEL_OPTIONS = [
  { value: 'EXACTLY', label: 'Chính xác' },
  { value: 'APPROXIMATELY', label: 'Gần đúng' },
  { value: 'NONE', label: 'Không kiểm tra' },
]

export const PLATE_VALIDATION_METHOD_OPTIONS = [
  { value: 'ENTRY_PLATE_NUMBER', label: 'Chỉ so sánh biển số vào' },
  { value: 'SYSTEM_PLATE_NUMBER', label: 'Chỉ so sánh biển số phương tiện' },
  { value: 'BOTH', label: 'So sánh tất cả' },
]

export const CHARGE_TYPE_OPTIONS = [
  { value: 'TIME_INTERVAL', label: 'Khoảng thời gian' },
  { value: 'TIME_RANGE', label: 'Phạm vi thời gian' },
]
