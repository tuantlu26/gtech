import { BaseService } from './base-service'
import type {
  Bus,
  BusImage,
  BusType,
  CreateBusRequest,
  UpdateBusRequest,
} from '../types/fleet-bus.types'

// Interface cho search buses
export interface SearchBusesParams {
  search?: string
  busTypes?: Array<BusType>
  brands?: Array<string>
  minSeats?: number
  maxSeats?: number
  isActive?: boolean
  hasImages?: boolean
  includeInactive?: boolean
  page?: number
  limit?: number
  sortBy?:
    | 'license_plate'
    | 'brand'
    | 'model'
    | 'seats'
    | 'created_at'
    | 'updated_at'
  sortOrder?: 'asc' | 'desc'
  fromPlaceId?: number
  toPlaceId?: number
  departureDate?: string
  numTickets?: number
}

// Interface cho search response
export interface SearchBusesResponse {
  buses: Array<Bus>
  total: number
  page: number
  limit: number
  totalPages: number
}

// Service quản lý API xe buýt trong nhà xe
export class FleetBusesService extends BaseService {
  // Lấy danh sách xe buýt trong nhà xe
  async getBuses(
    fleetId: string,
    includeInactive?: boolean,
  ): Promise<Array<Bus>> {
    const queryParams = includeInactive ? '?includeInactive=true' : ''
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/fleets/${fleetId}/buses${queryParams}`,
    )
    if (!res.ok) throw new Error('Không lấy được danh sách xe buýt')
    const data = await res.json()
    return data
  }

  // Lấy chi tiết xe buýt theo id
  async getBusById(fleetId: string, busId: string): Promise<Bus> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/fleets/${fleetId}/buses/${busId}`,
    )
    if (!res.ok) throw new Error('Không tìm thấy xe buýt')
    const data = await res.json()
    return data
  }

  // Tạo mới xe buýt
  async createBus(fleetId: string, data: CreateBusRequest): Promise<Bus> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/fleets/${fleetId}/buses`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    )

    if (!res.ok) {
      let errorMessage = 'Tạo xe buýt thất bại'
      try {
        const errorData = await res.json()
        console.log('errorData', errorData)
        errorMessage = errorData.message || errorData.error || errorMessage
      } catch (e) {
        // Fallback to generic message if can't parse response
      }

      const error = new Error(errorMessage) as any
      error.status = res.status
      error.response = { status: res.status, data: { message: errorMessage } }
      throw error
    }

    const response = await res.json()
    return response
  }

  // Cập nhật xe buýt
  async updateBus(
    fleetId: string,
    busId: string,
    data: UpdateBusRequest,
  ): Promise<Bus> {
    try {
      const res = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses/${busId}`,
        {
          method: 'PUT',
          body: JSON.stringify(data),
        },
      )

      if (!res.ok) {
        let errorMessage = 'Cập nhật xe buýt thất bại'
        try {
          const errorData = await res.json()
          console.log('errorData', errorData)
          errorMessage = errorData.message || errorData.error || errorMessage
        } catch (e) {
          // Fallback to generic message if can't parse response
        }

        const error = new Error(errorMessage) as any
        error.status = res.status
        error.response = { status: res.status, data: { message: errorMessage } }
        throw error
      }

      const response = await res.json()
      return response
    } catch (error) {
      console.log('error', error)
      throw error
    }
  }

  // Xóa xe buýt (soft delete)
  async deleteBus(fleetId: string, busId: string): Promise<void> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/fleets/${fleetId}/buses/${busId}`,
      {
        method: 'DELETE',
      },
    )
    if (!res.ok) throw new Error('Xóa xe buýt thất bại')
  }

  // Kích hoạt xe buýt
  async activateBus(fleetId: string, busId: string): Promise<Bus> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/activate`,
      {
        method: 'PUT',
      },
    )
    if (!res.ok) throw new Error('Kích hoạt xe buýt thất bại')
    const response = await res.json()
    return response
  }

  // Vô hiệu hóa xe buýt
  async deactivateBus(fleetId: string, busId: string): Promise<Bus> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/deactivate`,
      {
        method: 'PUT',
      },
    )
    if (!res.ok) throw new Error('Vô hiệu hóa xe buýt thất bại')
    const response = await res.json()
    return response
  }

  // Tìm kiếm xe buýt với bộ lọc nâng cao
  async searchBuses(
    fleetId: string,
    params: SearchBusesParams = {},
  ): Promise<SearchBusesResponse> {
    const queryParams = new URLSearchParams()

    // Thêm các tham số vào URL
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          value.forEach((v) => queryParams.append(key, v.toString()))
        } else {
          queryParams.append(key, value.toString())
        }
      }
    })

    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/fleets/${fleetId}/buses/search?${queryParams.toString()}`,
    )
    if (!res.ok) throw new Error('Tìm kiếm xe buýt thất bại')
    return res.json()
  }

  // Upload ảnh cho xe buýt
  async uploadBusImage(
    fleetId: string,
    busId: string,
    file: File,
    generateWebP: boolean = true,
  ): Promise<BusImage> {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('generateWebP', generateWebP.toString())

    const res = await this.makeAuthenticatedUpload(
      `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/images`,
      formData,
    )
    if (!res.ok) throw new Error('Upload ảnh thất bại')
    return res.json()
  }

  // Lấy danh sách ảnh của xe buýt
  async getBusImages(fleetId: string, busId: string): Promise<Array<BusImage>> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/images`,
    )
    if (!res.ok) throw new Error('Không lấy được danh sách ảnh')
    return res.json()
  }

  // Xóa ảnh của xe buýt
  async deleteBusImage(
    fleetId: string,
    busId: string,
    imageId: string,
  ): Promise<void> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/images/${imageId}`,
      {
        method: 'DELETE',
      },
    )
    if (!res.ok) throw new Error('Xóa ảnh thất bại')
  }

  // Xóa tất cả ảnh của xe buýt
  async deleteAllBusImages(fleetId: string, busId: string): Promise<void> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/images`,
      {
        method: 'DELETE',
      },
    )
    if (!res.ok) throw new Error('Xóa tất cả ảnh thất bại')
  }

  // Sắp xếp lại thứ tự ảnh
  async reorderBusImages(
    fleetId: string,
    busId: string,
    imageIds: Array<string>,
  ): Promise<Array<BusImage>> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/images/reorder`,
      {
        method: 'PUT',
        body: JSON.stringify({ imageIds }),
      },
    )
    if (!res.ok) throw new Error('Sắp xếp ảnh thất bại')
    return res.json()
  }

  // Seed ảnh mẫu cho xe buýt
  async seedBusImages(fleetId: string): Promise<{
    downloadedCount: number
    processedCount: number
    updatedBusesCount: number
  }> {
    const res = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/fleets/${fleetId}/buses/seed-images`,
      {
        method: 'POST',
      },
    )
    if (!res.ok) throw new Error('Seed ảnh thất bại')
    return res.json()
  }
}

export const fleetBusesService = new FleetBusesService()
