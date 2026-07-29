import { BaseService } from './base-service'
import type {
  ArrivalTimeInfo,
  BusDropoff,
  CreateBusDropoffRequest,
  UpdateBusDropoffRequest,
} from '../types/bus-dropoff.types'

// Service quản lý API điểm dừng xe buýt
export class BusDropoffsService extends BaseService {
  // Tạo mới điểm dừng
  async createDropoff(
    busId: string,
    scheduleId: string,
    data: CreateBusDropoffRequest,
  ): Promise<BusDropoff> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/buses/${busId}/schedules/${scheduleId}/dropoffs`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    )
    if (!res.ok) throw new Error('Tạo điểm dừng thất bại')
    const apiData = await res.json()
    return apiData
  }

  // Lấy danh sách điểm dừng theo lịch trình
  async getDropoffs(
    busId: string,
    scheduleId: string,
    departureDate?: string,
  ): Promise<Array<BusDropoff>> {
    const url = departureDate
      ? `${this.baseUrl}/buses/${busId}/schedules/${scheduleId}/dropoffs?departureDate=${departureDate}`
      : `${this.baseUrl}/buses/${busId}/schedules/${scheduleId}/dropoffs`

    const res = await this.makeAuthenticatedRequest(url)
    if (!res.ok) throw new Error('Không lấy được danh sách điểm dừng')
    const apiData = await res.json()
    return apiData
  }

  // Lấy chi tiết điểm dừng theo id
  async getDropoffById(
    busId: string,
    scheduleId: string,
    dropoffId: string,
  ): Promise<BusDropoff> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/buses/${busId}/schedules/${scheduleId}/dropoffs/${dropoffId}`,
    )
    if (!res.ok) throw new Error('Không tìm thấy điểm dừng')
    const apiData = await res.json()
    return apiData
  }

  // Cập nhật điểm dừng
  async updateDropoff(
    busId: string,
    scheduleId: string,
    dropoffId: string,
    data: UpdateBusDropoffRequest,
  ): Promise<BusDropoff> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/buses/${busId}/schedules/${scheduleId}/dropoffs/${dropoffId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      },
    )
    if (!res.ok) throw new Error('Cập nhật điểm dừng thất bại')
    const apiData = await res.json()
    return apiData
  }

  // Xóa điểm dừng
  async deleteDropoff(
    busId: string,
    scheduleId: string,
    dropoffId: string,
  ): Promise<void> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/buses/${busId}/schedules/${scheduleId}/dropoffs/${dropoffId}`,
      {
        method: 'DELETE',
      },
    )
    if (!res.ok) throw new Error('Xóa điểm dừng thất bại')
  }

  // Tính toán thời gian đến cho điểm dừng
  async calculateArrivalTime(
    busId: string,
    scheduleId: string,
    dropoffId: string,
    departureDate: string,
  ): Promise<ArrivalTimeInfo> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/buses/${busId}/schedules/${scheduleId}/dropoffs/${dropoffId}/arrival-time/${departureDate}`,
    )
    if (!res.ok) throw new Error('Không tính được thời gian đến')
    return res.json() // Không cần mapper cho ArrivalTimeInfo vì đã có structure phù hợp
  }

  // Cập nhật thứ tự nhiều điểm dừng
  async updateDropoffsOrder(
    busId: string,
    scheduleId: string,
    dropoffOrders: Array<string>,
  ): Promise<Array<BusDropoff>> {
    console.log('dropoffOrders', dropoffOrders)
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/buses/${busId}/schedules/${scheduleId}/dropoffs/reorder`,
      {
        method: 'POST',
        body: JSON.stringify({ dropoffIds: dropoffOrders }),
      },
    )
    if (!res.ok) throw new Error('Cập nhật thứ tự điểm dừng thất bại')
    const apiData = await res.json()
    return apiData
  }
}

export const busDropoffsService = new BusDropoffsService()
