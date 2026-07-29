import { BaseService } from './base-service'
import type { Place, SearchPlacesParams } from '@/types/place.types'

class PlacesService extends BaseService {
  private readonly endpoint = '/places'

  // Lấy tất cả địa điểm
  async getAll(): Promise<Array<Place>> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.endpoint}`,
        {
          method: 'GET',
        },
      )

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(this.handleApiError(errorData, response))
      }

      const data = await response.json()
      // API có thể trả về data trong field data hoặc trực tiếp array
      return Array.isArray(data) ? data : data.data || []
    } catch (error: any) {
      console.error('Error fetching places:', error)
      throw new Error(error.message || 'Không thể tải danh sách địa điểm')
    }
  }

  // Tìm kiếm địa điểm theo tên
  async search(params: SearchPlacesParams): Promise<Array<Place>> {
    try {
      const searchParams = new URLSearchParams()
      searchParams.append('term', params.term)

      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.endpoint}/search?${searchParams.toString()}`,
        {
          method: 'GET',
        },
      )

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(this.handleApiError(errorData, response))
      }

      const data = await response.json()
      // API có thể trả về data trong field data hoặc trực tiếp array
      return Array.isArray(data) ? data : data.data || []
    } catch (error: any) {
      console.error('Error searching places:', error)
      throw new Error(error.message || 'Không thể tìm kiếm địa điểm')
    }
  }

  // Lấy địa điểm theo ID
  async getById(id: number): Promise<Place | null> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.endpoint}/${id}`,
        {
          method: 'GET',
        },
      )

      if (!response.ok) {
        if (response.status === 404) {
          return null
        }
        const errorData = await response.json()
        throw new Error(this.handleApiError(errorData, response))
      }

      return await response.json()
    } catch (error: any) {
      console.error('Error fetching place by ID:', error)
      throw new Error(error.message || 'Không thể tải thông tin địa điểm')
    }
  }
}

export const placesService = new PlacesService()
