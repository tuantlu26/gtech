import { BaseService } from './base-service'
import type {
  ActiveStreamsResponse,
  AssignAreaToCameraDto,
  AssignEncodingDevicesDto,
  CameraDevice,
  CameraFilterParams,
  CameraListResponse,
  CreateCameraDto,
  RemoveEncodingDevicesDto,
  StreamDebugResponse,
  StreamResponseDto,
  StreamStatusResponse,
  TestConnectionResponse,
  UpdateCameraDto,
} from '@/types/camera-device.types'
import type { EncodingDevice } from '@/types/encoding-device.types'

export class CameraDevicesService extends BaseService {
  // Cập nhật endpoint theo API specification mới
  private endpoint = '/devices/cameras'

  /**
   * Tạo camera mới
   * @param cameraData - Dữ liệu camera
   * @returns Camera vừa tạo
   */
  async createCamera(cameraData: CreateCameraDto): Promise<CameraDevice> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}`,
      {
        method: 'POST',
        body: JSON.stringify(cameraData),
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }

    return response.json()
  }

  /**
   * Lấy danh sách camera với filter và pagination
   * @param params - Filter parameters
   * @returns Danh sách camera với pagination theo format mới
   */
  async getCameras(
    params: CameraFilterParams = {},
  ): Promise<CameraListResponse> {
    const searchParams = new URLSearchParams()

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value))
      }
    })

    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}?${searchParams.toString()}`,
      {
        method: 'GET',
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }

    // API trả về { cameras: [], total, page, limit } theo specification mới
    return response.json()
  }

  /**
   * Lấy camera theo ID
   * @param id - Camera ID
   * @returns Camera data
   */
  async getCameraById(id: string): Promise<CameraDevice> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}`,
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
   * Cập nhật camera
   * @param id - Camera ID
   * @param cameraData - Dữ liệu cập nhật
   * @returns Camera sau khi cập nhật
   */
  async updateCamera(
    id: string,
    cameraData: UpdateCameraDto,
  ): Promise<CameraDevice> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(cameraData),
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }

    return response.json()
  }

  /**
   * Xóa camera
   * @param id - Camera ID
   */
  async deleteCamera(id: string): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}`,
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
   * Xóa nhiều camera
   * @param ids - Danh sách Camera IDs
   */
  async deleteCameras(ids: Array<string>): Promise<void> {
    // API chỉ hỗ trợ xóa từng camera một, nên thực hiện batch delete
    const deletePromises = ids.map((id) => this.deleteCamera(id))
    await Promise.all(deletePromises)
  }

  /**
   * Lấy camera theo device area ID - endpoint mới
   * @param deviceAreaId - Device area ID
   * @returns Danh sách camera trong area
   */
  async getCamerasByDeviceArea(
    deviceAreaId: string,
  ): Promise<Array<CameraDevice>> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/device-area/${deviceAreaId}`,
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
   * Lấy camera theo encoding device ID - endpoint mới
   * @param encodingDeviceId - Encoding device ID
   * @returns Danh sách camera được quản lý bởi encoding device
   */
  async getCamerasByEncodingDevice(
    encodingDeviceId: string,
  ): Promise<Array<CameraDevice>> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/encoding-device/${encodingDeviceId}`,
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
   * Test kết nối camera - response format mới
   * @param id - Camera ID
   * @returns Kết quả test connection với format { isConnected: boolean }
   */
  async testCameraConnection(id: string): Promise<TestConnectionResponse> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}/test-connection`,
      {
        method: 'POST',
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }

    // API trả về { isConnected: boolean } theo specification mới
    return response.json()
  }

  // ===== AREA MANAGEMENT ENDPOINTS =====

  /**
   * Assign area to camera
   * @param id - Camera ID
   * @param areaData - Area assignment data
   * @returns Updated camera
   */
  async assignAreaToCamera(
    id: string,
    areaData: AssignAreaToCameraDto,
  ): Promise<CameraDevice> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}/area/assign`,
      {
        method: 'POST',
        body: JSON.stringify(areaData),
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }

    return response.json()
  }

  /**
   * Remove area assignment from camera (Note: Always returns error - device area is required)
   * @param id - Camera ID
   * @returns Error response
   */
  async removeAreaFromCamera(id: string): Promise<never> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}/area/remove`,
      {
        method: 'POST',
      },
    )

    // This endpoint always returns error according to API spec
    const error = await response.json()
    throw new Error(this.handleApiError(error, response))
  }

  // ===== ENCODING DEVICE MANAGEMENT ENDPOINTS =====

  /**
   * Get related encoding devices for a camera (same area)
   * @param id - Camera ID
   * @returns Array of related encoding devices
   */
  async getRelatedEncodingDevices(id: string): Promise<Array<EncodingDevice>> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}/related-encoding-devices`,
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
   * Assign encoding devices to a camera
   * @param id - Camera ID
   * @param devicesData - Encoding devices assignment data
   * @returns Updated camera
   */
  async assignEncodingDevices(
    id: string,
    devicesData: AssignEncodingDevicesDto,
  ): Promise<CameraDevice> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}/encoding-devices/assign`,
      {
        method: 'POST',
        body: JSON.stringify(devicesData),
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }

    return response.json()
  }

  /**
   * Remove encoding devices from a camera
   * @param id - Camera ID
   * @param devicesData - Encoding devices removal data
   * @returns Updated camera
   */
  async removeEncodingDevices(
    id: string,
    devicesData: RemoveEncodingDevicesDto,
  ): Promise<CameraDevice> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}/encoding-devices/remove`,
      {
        method: 'POST',
        body: JSON.stringify(devicesData),
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }

    return response.json()
  }

  /**
   * Get all encoding devices for a camera
   * @param id - Camera ID
   * @returns Array of encoding devices assigned to camera
   */
  async getEncodingDevicesForCamera(
    id: string,
  ): Promise<Array<EncodingDevice>> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}/encoding-devices`,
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

  // ===== STREAMING ENDPOINTS =====

  /**
   * Start RTSP to HLS streaming for a camera
   * @param id - Camera ID
   * @returns Stream response with URL and status
   */
  async startStream(id: string): Promise<StreamResponseDto> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}/stream/start`,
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
   * Stop streaming for a camera
   * @param id - Camera ID
   */
  async stopStream(id: string): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}/stream/stop`,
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
   * Force stop streaming for a camera
   * @param id - Camera ID
   */
  async forceStopStream(id: string): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}/stream/force-stop`,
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
   * Get stream debug information for a camera
   * @param id - Camera ID
   * @returns Stream debug info including logs and ffmpeg command
   */
  async getStreamDebug(id: string): Promise<StreamDebugResponse> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}/stream/debug`,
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
   * Get all active streams
   * @returns List of all active camera streams
   */
  async getActiveStreams(): Promise<ActiveStreamsResponse> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/streams/active`,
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
   * Get stream status for a specific camera
   * @param id - Camera ID
   * @returns Current stream status
   */
  async getStreamStatus(id: string): Promise<StreamStatusResponse> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}${this.endpoint}/${id}/stream/status`,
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
   * Stop all active streams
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
export const cameraDevicesService = new CameraDevicesService()
