import { BaseService } from './base-service'

// Bank transfer interface
export interface BankTransfer {
  bank_name: string
  account_name: string
  account_number: string
  notes?: string
}

// Types for the Fleet Service API
export interface Fleet {
  id: string
  name: string
  description?: string
  policy?: string
  phone_number?: string
  is_active: boolean
  created_at: string
  updated_at: string
  images?: Array<FleetImage>
  buses?: Array<Bus>
  busCount?: number // Được thêm khi includeBusCount=true
  bank_transfers?: Array<BankTransfer>
}

export interface CreateFleetRequest {
  name: string
  description: string
  policy: string
  phone_number: string
  // Danh sách tài khoản ngân hàng - bắt buộc phải có ít nhất 1
  bank_transfers: Array<BankTransfer>
}

export interface UpdateFleetRequest {
  name?: string
  description?: string
  policy?: string
  phone_number?: string
  // Danh sách tài khoản ngân hàng - có thể cập nhật
  bank_transfers?: Array<BankTransfer>
}

export enum BusType {
  CHAIR = 'chair',
  BED = 'bed',
  LIMOUSINE = 'limousine',
}

export interface Bus {
  id: string
  license_plate: string
  brand: string
  model: string
  bus_type: BusType
  seats: number
  description?: string
  is_active: boolean
  fleet_id: string
  fleet?: Fleet
  images?: Array<BusImage>
  schedules?: Array<BusSchedule>
  created_at: string
  updated_at: string
}

export interface CreateBusRequest {
  license_plate: string
  brand: string
  model: string
  bus_type: BusType
  seats: number
  description?: string
  is_active?: boolean
}

export type UpdateBusRequest = Partial<CreateBusRequest>

export interface BusSchedule {
  id: string
  bus_id: string
  departure_place_id: number
  departure_time: string
  arrival_time?: string
  day_of_week?: number
  price?: number
  available_seats?: number
  status: 'active' | 'cancelled' | 'completed'
  notes?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface BusImage {
  id: string
  originalName: string
  sizes: {
    thumbnail: string
    small: string
    medium: string
    large: string
    original: string
  }
  uploadedAt: string
}

export interface ImageOrder {
  imageId: string
  order: number
}

export interface ReorderImagesRequest {
  imageOrders: Array<ImageOrder>
}

export interface FleetImage {
  id: string
  originalName: string
  sizes: {
    thumbnail: string
    small: string
    medium: string
    large: string
    original: string
  }
  uploadedAt: string
}

export interface ApiError {
  statusCode: number
  message: string | Array<string>
  error: string
}

// Fleet query parameters với tất cả options từ API spec
export interface FleetQueryParams {
  // Text search
  search?: string

  // Content filters
  hasImages?: boolean
  hasPolicy?: boolean

  // Date range filters
  createdAfter?: string // YYYY-MM-DD format
  createdBefore?: string // YYYY-MM-DD format
  updatedAfter?: string // YYYY-MM-DD format
  updatedBefore?: string // YYYY-MM-DD format

  // Bus count filters
  minBusCount?: number
  maxBusCount?: number

  // Response control
  includeBusCount?: boolean
  includeBuses?: boolean
  includeInactive?: boolean

  // Pagination
  page?: number
  limit?: number

  // Sorting
  sortBy?: 'name' | 'created_at' | 'updated_at' | 'bus_count'
  sortOrder?: 'ASC' | 'DESC'

  is_active?: boolean
}

// Pagination parameters - legacy, sẽ được thay thế bằng FleetQueryParams
export interface PaginationParams {
  page?: number
  limit?: number
  search?: string
  isActive?: boolean
}

// Response types từ API spec
export interface FleetsPaginatedResponse {
  fleets: Array<Fleet>
  total: number
  page: number
  limit: number
  totalPages: number
}

// Pagination response - generic
export interface PaginatedResponse<T> {
  total: number
  page: number
  limit: number
  totalPages: number
  data: Array<T>
}

// Fleet Service Class
export class FleetService extends BaseService {
  // Fleet Management Methods
  async getFleets(
    params: FleetQueryParams = {},
  ): Promise<FleetsPaginatedResponse> {
    try {
      const queryParams = new URLSearchParams()

      // Thêm tất cả query parameters
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString())
        }
      })

      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets${queryParams.toString() ? `?${queryParams.toString()}` : ''}`,
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error fetching fleets:', error)
      throw error
    }
  }

  // Legacy method - giữ lại để backward compatibility
  async getFleetsLegacy(
    params: PaginationParams = {},
  ): Promise<FleetsPaginatedResponse> {
    const fleetParams: FleetQueryParams = {
      page: params.page,
      limit: params.limit,
      search: params.search,
      includeInactive: params.isActive === false ? true : undefined,
    }

    const result = await this.getFleets(fleetParams)

    // Đảm bảo trả về paginated response
    if (Array.isArray(result)) {
      return {
        fleets: result,
        total: result.length,
        page: 1,
        limit: result.length,
        totalPages: 1,
      }
    }

    return result
  }

  async getFleetById(fleetId: string): Promise<Fleet> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}`,
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching fleet:', error)
      throw error
    }
  }

  async createFleet(fleetData: CreateFleetRequest): Promise<Fleet> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets`,
        {
          method: 'POST',
          body: JSON.stringify(fleetData),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error creating fleet:', error)
      throw error
    }
  }

  async updateFleet(
    fleetId: string,
    updateData: UpdateFleetRequest,
  ): Promise<Fleet> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}`,
        {
          method: 'PUT',
          body: JSON.stringify(updateData),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error updating fleet:', error)
      throw error
    }
  }

  async deleteFleet(fleetId: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}`,
        {
          method: 'DELETE',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }
    } catch (error) {
      console.error('Error deleting fleet:', error)
      throw error
    }
  }

  // Kích hoạt fleet
  async activateFleet(fleetId: string): Promise<Fleet> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/activate`,
        {
          method: 'PUT',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error activating fleet:', error)
      throw error
    }
  }

  // Vô hiệu hóa fleet
  async deactivateFleet(fleetId: string): Promise<Fleet> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/deactivate`,
        {
          method: 'PUT',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error deactivating fleet:', error)
      throw error
    }
  }

  // Bus Management Methods
  async getBusesByFleet(
    fleetId: string,
    includeInactive = false,
  ): Promise<Array<Bus>> {
    try {
      const queryParams = includeInactive ? '?includeInactive=true' : ''
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses${queryParams}`,
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching buses:', error)
      throw error
    }
  }

  async getBusById(fleetId: string, busId: string): Promise<Bus> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses/${busId}`,
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching bus:', error)
      throw error
    }
  }

  async createBus(fleetId: string, busData: CreateBusRequest): Promise<Bus> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses`,
        {
          method: 'POST',
          body: JSON.stringify(busData),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error creating bus:', error)
      throw error
    }
  }

  async updateBus(
    fleetId: string,
    busId: string,
    busData: UpdateBusRequest,
  ): Promise<Bus> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses/${busId}`,
        {
          method: 'PATCH', // API spec sử dụng PATCH
          body: JSON.stringify(busData),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error updating bus:', error)
      throw error
    }
  }

  async deleteBus(fleetId: string, busId: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses/${busId}`,
        {
          method: 'DELETE',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }
    } catch (error) {
      console.error('Error deleting bus:', error)
      throw error
    }
  }

  // Kích hoạt bus
  async activateBus(fleetId: string, busId: string): Promise<Bus> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/activate`,
        {
          method: 'PATCH',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error activating bus:', error)
      throw error
    }
  }

  // Vô hiệu hóa bus
  async deactivateBus(fleetId: string, busId: string): Promise<Bus> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/deactivate`,
        {
          method: 'PATCH',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error deactivating bus:', error)
      throw error
    }
  }

  // Bus Search với advanced filtering
  async searchBuses(
    fleetId: string,
    params: {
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
    } = {},
  ): Promise<{
    buses: Array<Bus>
    total: number
    page: number
    limit: number
    totalPages: number
  }> {
    try {
      const queryParams = new URLSearchParams()

      Object.entries(params).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((v) => queryParams.append(key, v.toString()))
        } else {
          queryParams.append(key, value.toString())
        }
      })

      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses/search?${queryParams.toString()}`,
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error searching buses:', error)
      throw error
    }
  }

  // Bus Image Management Methods
  async uploadBusImage(
    fleetId: string,
    busId: string,
    file: File,
    generateWebP: boolean = true,
  ): Promise<BusImage> {
    try {
      const formData = new FormData()
      formData.append('file', file)

      const url = `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/images?generateWebP=${generateWebP}`

      const response = await this.makeAuthenticatedUpload(url, formData)

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error uploading image:', error)
      throw error
    }
  }

  async getBusImages(fleetId: string, busId: string): Promise<Array<BusImage>> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/images`,
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching images:', error)
      throw error
    }
  }

  async deleteBusImage(
    fleetId: string,
    busId: string,
    imageId: string,
  ): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/images/${imageId}`,
        {
          method: 'DELETE',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }
    } catch (error) {
      console.error('Error deleting image:', error)
      throw error
    }
  }

  async deleteAllBusImages(fleetId: string, busId: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/images`,
        {
          method: 'DELETE',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }
    } catch (error) {
      console.error('Error deleting all images:', error)
      throw error
    }
  }

  async reorderBusImages(
    fleetId: string,
    busId: string,
    imageIds: Array<string>,
  ): Promise<Array<BusImage>> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/buses/${busId}/images/reorder`,
        {
          method: 'PATCH', // API spec sử dụng PATCH
          body: JSON.stringify({ imageIds }),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error reordering images:', error)
      throw error
    }
  }

  // Fleet Image Management Methods
  async uploadFleetImage(
    fleetId: string,
    file: File,
    generateWebP = true,
  ): Promise<FleetImage> {
    try {
      const formData = new FormData()
      formData.append('file', file)

      const queryParams = generateWebP ? '?generateWebP=true' : ''
      const url = `${this.baseUrl}/fleets/${fleetId}/images${queryParams}`

      const response = await this.makeAuthenticatedUpload(url, formData)

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error uploading fleet image:', error)
      throw error
    }
  }

  async getFleetImages(fleetId: string): Promise<Array<FleetImage>> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/images`,
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching fleet images:', error)
      throw error
    }
  }

  async deleteFleetImage(fleetId: string, imageId: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/images/${imageId}`,
        {
          method: 'DELETE',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }
    } catch (error) {
      console.error('Error deleting fleet image:', error)
      throw error
    }
  }

  async deleteAllFleetImages(fleetId: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/images`,
        {
          method: 'DELETE',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }
    } catch (error) {
      console.error('Error deleting all fleet images:', error)
      throw error
    }
  }

  async reorderFleetImages(
    fleetId: string,
    imageIds: Array<string>,
  ): Promise<Array<FleetImage>> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}/fleets/${fleetId}/images/reorder`,
        {
          method: 'PUT',
          body: JSON.stringify({ imageIds }),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Error reordering fleet images:', error)
      throw error
    }
  }
}

// Create a singleton instance
export const fleetService = new FleetService()
