import type { DateRange } from 'react-day-picker'

export interface FilterState {
  searchQuery: string
  cameraId: string
  dateRange: DateRange | undefined
  alertType: string
}
