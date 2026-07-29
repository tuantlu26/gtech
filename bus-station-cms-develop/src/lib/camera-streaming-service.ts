import { BaseService } from './base-service'
import type {
  StreamResponseDto,
  StreamStatusResponse,
} from '@/types/camera-device.types'

export class CameraStreamingService extends BaseService {
  private endpoint = '/devices/cameras'

  /**
   * Bắt đầu streaming cho camera
   * @param cameraId - Camera ID
   * @returns Stream response với HLS URL
   */
  async startStream(cameraId: string): Promise<StreamResponseDto> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${cameraId}/stream/start`,
      {
        method: 'POST',
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }

    return response.json()
  }

  /**
   * Dừng streaming cho camera
   * @param cameraId - Camera ID
   */
  async stopStream(cameraId: string): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${cameraId}/stream/stop`,
      {
        method: 'DELETE',
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
  }

  /**
   * Buộc dừng streaming cho camera
   * @param cameraId - Camera ID
   */
  async forceStopStream(cameraId: string): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${cameraId}/stream/force-stop`,
      {
        method: 'DELETE',
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
  }

  /**
   * Lấy trạng thái stream của camera
   * @param cameraId - Camera ID
   * @returns Stream status
   */
  async getStreamStatus(cameraId: string): Promise<StreamStatusResponse> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${cameraId}/stream/status`,
      {
        method: 'GET',
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }

    return response.json()
  }

  /**
   * Dừng tất cả stream đang hoạt động
   */
  async stopAllStreams(): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/streams/stop-all`,
      {
        method: 'DELETE',
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
  }
}

// Export singleton instance
export const cameraStreamingService = new CameraStreamingService()
