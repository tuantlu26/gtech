import { BaseParkingService } from './base-parking.service'
import type {
  CreateLaneDto,
  Lane,
  LanesQueryParams,
  LanesResponse,
  UpdateLaneDto,
} from '../types/lane.types'

/**
 * Service class để quản lý các API liên quan đến Lanes trong parking system
 * Extend BaseParkingService để sử dụng authentication và config riêng cho parking
 */
export class LaneService extends BaseParkingService {
  private static instance: LaneService | null = null

  /**
   * Singleton pattern để đảm bảo chỉ có một instance
   */
  static getInstance(): LaneService {
    if (!LaneService.instance) {
      LaneService.instance = new LaneService()
    }
    return LaneService.instance
  }

  /**
   * Lấy danh sách lanes với phân trang và bộ lọc
   * @param params Query parameters cho tìm kiếm và phân trang
   * @returns Promise<LanesResponse>
   */
  async getLanes(params: LanesQueryParams = {}): Promise<LanesResponse> {
    const queryParams = new URLSearchParams()

    // Thêm các tham số tìm kiếm nếu có
    if (params.search) queryParams.append('search', params.search)
    if (params.type) queryParams.append('type', params.type)
    if (params.page) queryParams.append('page', params.page.toString())
    if (params.limit) queryParams.append('limit', params.limit.toString())

    const queryString = queryParams.toString()
    const path = queryString ? `/lanes?${queryString}` : '/lanes'
    const url = this.createUrl(path)

    const response = await this.makeAuthenticatedRequest(url, {
      method: 'GET',
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Failed to get lanes: ${JSON.stringify(error)}`)
    }

    return response.json()
  }

  /**
   * Lấy thông tin chi tiết một lane theo ID
   * @param id ID của lane
   * @returns Promise<Lane>
   */
  async getLaneById(id: string): Promise<Lane> {
    const url = this.createUrl(`/lanes/${id}`)
    const response = await this.makeAuthenticatedRequest(url, {
      method: 'GET',
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Failed to get lane: ${JSON.stringify(error)}`)
    }

    return response.json()
  }

  /**
   * Tạo mới một lane
   * @param data Dữ liệu tạo lane
   * @returns Promise<Lane>
   */
  async createLane(data: CreateLaneDto): Promise<Lane> {
    const url = this.createUrl('/lanes')
    const response = await this.makeAuthenticatedRequest(url, {
      method: 'POST',
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Failed to create lane: ${JSON.stringify(error)}`)
    }

    return response.json()
  }

  /**
   * Cập nhật thông tin lane
   * @param id ID của lane cần cập nhật
   * @param data Dữ liệu cập nhật
   * @returns Promise<Lane>
   */
  async updateLane(id: string, data: UpdateLaneDto): Promise<Lane> {
    const url = this.createUrl(`/lanes/${id}`)
    const response = await this.makeAuthenticatedRequest(url, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Failed to update lane: ${JSON.stringify(error)}`)
    }

    return response.json()
  }

  /**
   * Xóa một lane
   * @param id ID của lane cần xóa
   * @returns Promise<void>
   */
  async deleteLane(id: string): Promise<void> {
    const url = this.createUrl(`/lanes/${id}`)
    const response = await this.makeAuthenticatedRequest(url, {
      method: 'DELETE',
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Failed to delete lane: ${JSON.stringify(error)}`)
    }
  }

  /**
   * Toggle trạng thái active/inactive của lane
   * @param id ID của lane
   * @returns Promise<Lane>
   */
  async toggleLaneStatus(id: string): Promise<Lane> {
    const url = this.createUrl(`/lanes/${id}/toggle-status`)
    const response = await this.makeAuthenticatedRequest(url, {
      method: 'PATCH',
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Failed to toggle lane status: ${JSON.stringify(error)}`)
    }

    return response.json()
  }

  /**
   * Test endpoint để kiểm tra service hoạt động
   * @returns Promise<{message: string, timestamp: string}>
   */
  async testLaneService(): Promise<{ message: string; timestamp: string }> {
    const url = this.createUrl('/lanes/admin/test')
    const response = await this.makeAuthenticatedRequest(url, {
      method: 'GET',
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Failed to test lane service: ${JSON.stringify(error)}`)
    }

    return response.json()
  }
}

// Export singleton instance
export const laneService = LaneService.getInstance()
