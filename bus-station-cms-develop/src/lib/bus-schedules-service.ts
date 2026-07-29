import { BaseService } from './base-service'
import type {
  BusSchedule,
  CreateBusScheduleRequest,
  SearchBusScheduleParams,
  UpdateBusScheduleRequest,
} from '../types/bus-schedule.types'

// Service quản lý API lịch trình xe buýt
export class BusSchedulesService extends BaseService {
  // Tạo mới lịch trình xe buýt
  async createSchedule(data: CreateBusScheduleRequest): Promise<BusSchedule> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/bus-schedules`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    )
    if (!res.ok) throw new Error('Tạo lịch trình xe buýt thất bại')
    const apiData = await res.json()
    return apiData
  }

  // Lấy danh sách lịch trình xe buýt
  async getSchedules(
    busId?: string,
    includeInactive?: boolean,
  ): Promise<Array<BusSchedule>> {
    const params = new URLSearchParams()
    if (busId) params.append('busId', busId)
    if (includeInactive) params.append('includeInactive', 'true')

    const url = params.toString()
      ? `${this.baseUrl}/bus-schedules?${params}`
      : `${this.baseUrl}/bus-schedules`

    const res = await this.makeAuthenticatedRequest(url)
    if (!res.ok) throw new Error('Không lấy được danh sách lịch trình')
    const apiData = await res.json()
    return apiData
  }

  // Tìm kiếm lịch trình xe buýt
  async searchSchedules(
    params: SearchBusScheduleParams,
  ): Promise<Array<BusSchedule>> {
    const searchParams = new URLSearchParams()

    // Thêm các tham số bắt buộc
    searchParams.append('fromPlaceId', params.fromPlaceId.toString())
    searchParams.append('toPlaceId', params.toPlaceId.toString())
    searchParams.append('numTickets', params.numTickets.toString())
    searchParams.append('departureDate', params.departureDate)

    // Thêm các tham số tùy chọn
    if (params.busTypes?.length) {
      params.busTypes.forEach((type) => searchParams.append('busTypes', type))
    }
    if (params.sortByDepartureTime) {
      searchParams.append('sortByDepartureTime', params.sortByDepartureTime)
    }
    if (params.sortByPrice) {
      searchParams.append('sortByPrice', params.sortByPrice)
    }
    if (params.departureTimeFrom) {
      searchParams.append('departureTimeFrom', params.departureTimeFrom)
    }
    if (params.departureTimeTo) {
      searchParams.append('departureTimeTo', params.departureTimeTo)
    }

    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/bus-schedules/search?${searchParams}`,
    )
    if (!res.ok) throw new Error('Tìm kiếm lịch trình thất bại')
    const apiData = await res.json()
    return apiData
  }

  // Lấy danh sách lịch trình hoạt động
  async getActiveSchedules(): Promise<Array<BusSchedule>> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/bus-schedules/active`,
    )
    if (!res.ok)
      throw new Error('Không lấy được danh sách lịch trình hoạt động')
    const apiData = await res.json()
    return apiData
  }

  // Lấy lịch trình theo ngày trong tuần
  async getSchedulesByDayOfWeek(
    dayOfWeek: number,
    includeInactive?: boolean,
  ): Promise<Array<BusSchedule>> {
    const params = includeInactive ? '?includeInactive=true' : ''
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/bus-schedules/day/${dayOfWeek}${params}`,
    )
    if (!res.ok) throw new Error('Không lấy được lịch trình theo ngày')
    const apiData = await res.json()
    return apiData
  }

  // Lấy lịch trình theo nhiều ngày trong tuần
  async getSchedulesByMultipleDays(
    daysOfWeek: Array<number>,
    includeInactive?: boolean,
  ): Promise<Array<BusSchedule>> {
    const params = new URLSearchParams()
    params.append('daysOfWeek', daysOfWeek.join(','))
    if (includeInactive) params.append('includeInactive', 'true')

    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/bus-schedules/days?${params}`,
    )
    if (!res.ok) throw new Error('Không lấy được lịch trình theo các ngày')
    const apiData = await res.json()
    return apiData
  }

  // Lấy chi tiết lịch trình theo id
  async getScheduleById(id: string): Promise<BusSchedule> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/bus-schedules/${id}`,
    )
    if (!res.ok) throw new Error('Không tìm thấy lịch trình')
    const apiData = await res.json()
    return apiData
  }

  // Cập nhật lịch trình
  async updateSchedule(
    id: string,
    data: UpdateBusScheduleRequest,
  ): Promise<BusSchedule> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/bus-schedules/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      },
    )
    if (!res.ok) throw new Error('Cập nhật lịch trình thất bại')
    const apiData = await res.json()
    return apiData
  }

  // Xóa lịch trình (soft delete)
  async deleteSchedule(id: string): Promise<void> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/bus-schedules/${id}`,
      {
        method: 'DELETE',
      },
    )
    if (!res.ok) throw new Error('Xóa lịch trình thất bại')
  }

  // Kích hoạt lịch trình
  async activateSchedule(id: string): Promise<BusSchedule> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/bus-schedules/${id}/activate`,
      {
        method: 'PUT',
      },
    )
    if (!res.ok) throw new Error('Kích hoạt lịch trình thất bại')
    const apiData = await res.json()
    return apiData
  }

  // Vô hiệu hóa lịch trình
  async deactivateSchedule(id: string): Promise<BusSchedule> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/bus-schedules/${id}/deactivate`,
      {
        method: 'PUT',
      },
    )
    if (!res.ok) throw new Error('Vô hiệu hóa lịch trình thất bại')
    const apiData = await res.json()
    return apiData
  }

  // Test kết nối
  async testConnection(): Promise<{ message: string }> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/bus-schedules/test`,
    )
    if (!res.ok) throw new Error('Test kết nối thất bại')
    return res.json()
  }
}

export const busSchedulesService = new BusSchedulesService()
