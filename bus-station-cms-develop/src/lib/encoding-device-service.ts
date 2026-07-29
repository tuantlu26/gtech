import { BaseService } from './base-service'
import type {
  AddEncodingDeviceForm,
  CreateEncodingDeviceDto,
  EncodingDevice,
  GetEncodingDevicesParams,
  OnlineDevice,
  TestConnectionResponse,
  UpdateEncodingDeviceDto,
} from '@/types/encoding-device.types'

// Service class để quản lý Encoding Devices
class EncodingDeviceService extends BaseService {
  private readonly endpoint = '/devices/encoding-devices'

  // Lấy danh sách encoding devices với filtering và pagination
  async getEncodingDevices(params: GetEncodingDevicesParams = {}): Promise<{
    data: Array<EncodingDevice>
    meta: {
      total: number
      page: number
      limit: number
      totalPages: number
    }
  }> {
    try {
      // Tạo query string từ params
      const queryParams = new URLSearchParams()

      if (params.page) queryParams.append('page', params.page.toString())
      if (params.limit) queryParams.append('limit', params.limit.toString())
      if (params.search) queryParams.append('search', params.search)
      if (params.brand) queryParams.append('brand', params.brand)
      if (params.access_protocol)
        queryParams.append('access_protocol', params.access_protocol)
      if (params.is_connected !== undefined)
        queryParams.append('is_connected', params.is_connected.toString())
      if (params.is_active !== undefined)
        queryParams.append('is_active', params.is_active.toString())
      if (params.sort_by) queryParams.append('sort_by', params.sort_by)
      if (params.sort_order) queryParams.append('sort_order', params.sort_order)

      const url = `${this.baseUrl}${this.endpoint}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`
      const response = await this.makeAuthenticatedRequest(url)

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      const responseData = await response.json()

      // API trả về cấu trúc {data: [], meta: {}}
      if (
        responseData &&
        responseData.data &&
        Array.isArray(responseData.data)
      ) {
        return {
          data: responseData.data,
          meta: responseData.meta || {
            total: responseData.data.length,
            page: params.page || 1,
            limit: params.limit || 10,
            totalPages: Math.ceil(
              responseData.data.length / (params.limit || 10),
            ),
          },
        }
      }

      // Fallback nếu format không đúng
      console.warn('Response format không như mong đợi:', responseData)
      return {
        data: [],
        meta: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        },
      }
    } catch (error) {
      console.error('Lỗi khi lấy danh sách encoding devices:', error)
      throw error
    }
  }

  // Lấy encoding device theo ID
  async getEncodingDeviceById(id: string): Promise<EncodingDevice> {
    try {
      const url = `${this.baseUrl}${this.endpoint}/${id}`
      const response = await this.makeAuthenticatedRequest(url)

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Lỗi khi lấy encoding device:', error)
      throw error
    }
  }

  // Tạo encoding device mới
  async createEncodingDevice(
    data: CreateEncodingDeviceDto,
  ): Promise<EncodingDevice> {
    try {
      const url = `${this.baseUrl}${this.endpoint}`
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Lỗi khi tạo encoding device:', error)
      throw error
    }
  }

  // Cập nhật encoding device
  async updateEncodingDevice(
    id: string,
    data: UpdateEncodingDeviceDto,
  ): Promise<EncodingDevice> {
    try {
      const url = `${this.baseUrl}${this.endpoint}/${id}`
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'PATCH',
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Lỗi khi cập nhật encoding device:', error)
      throw error
    }
  }

  // Xóa encoding device
  async deleteEncodingDevice(id: string): Promise<boolean> {
    try {
      const url = `${this.baseUrl}${this.endpoint}/${id}`
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return true
    } catch (error) {
      console.error('Lỗi khi xóa encoding device:', error)
      throw error
    }
  }

  // Xóa nhiều encoding devices cùng lúc
  async deleteEncodingDevices(ids: Array<string>): Promise<{
    success: boolean
    deletedCount: number
    failedDevices?: Array<{ id: string; error: string }>
  }> {
    try {
      const results = []
      const failedDevices = []
      let deletedCount = 0

      // Xóa tuần tự từng thiết bị vì API chỉ hỗ trợ xóa đơn lẻ
      for (const id of ids) {
        try {
          await this.deleteEncodingDevice(id)
          deletedCount++
          results.push({ id, success: true })
        } catch (error: any) {
          failedDevices.push({
            id,
            error: error?.message || 'Lỗi không xác định',
          })
          results.push({ id, success: false, error: error?.message })
        }
      }

      return {
        success: true,
        deletedCount,
        failedDevices: failedDevices.length > 0 ? failedDevices : undefined,
      }
    } catch (error) {
      console.error('Lỗi khi xóa nhiều encoding devices:', error)
      throw error
    }
  }

  // Test kết nối với device
  async testDeviceConnection(id: string): Promise<TestConnectionResponse> {
    try {
      const url = `${this.baseUrl}${this.endpoint}/${id}/test-connection`
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Lỗi khi test connection:', error)
      throw error
    }
  }

  // Assign area cho device
  async assignAreaToDevice(
    id: string,
    areaId: string,
  ): Promise<EncodingDevice> {
    try {
      const url = `${this.baseUrl}${this.endpoint}/${id}/area/assign`
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify({ device_area_id: areaId }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Lỗi khi assign area:', error)
      throw error
    }
  }

  // Remove area từ device
  async removeAreaFromDevice(id: string): Promise<EncodingDevice> {
    try {
      const url = `${this.baseUrl}${this.endpoint}/${id}/area/remove`
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return await response.json()
    } catch (error) {
      console.error('Lỗi khi remove area:', error)
      throw error
    }
  }

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    try {
      const url = `${this.baseUrl}${this.endpoint}/test/health`
      const response = await this.makeAuthenticatedRequest(url)

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return { status: 'ok' }
    } catch (error) {
      console.error('Lỗi khi health check:', error)
      throw error
    }
  }

  // Legacy methods để maintain backward compatibility với code cũ

  // Convert legacy AddEncodingDeviceForm sang CreateEncodingDeviceDto
  private mapLegacyFormToDto(
    formData: AddEncodingDeviceForm,
  ): CreateEncodingDeviceDto {
    return {
      brand: 'hikvision', // Default brand
      access_protocol:
        formData.accessProtocol === 'hikvision-private'
          ? 'hikvision_private'
          : 'onvif',
      device_address: formData.deviceAddress,
      encrypted_add: formData.encryptedAdd,
      device_port: formData.devicePort,
      mapped_port: formData.mappedPort,
      verify_stream_encryption_key: formData.verifyStreamEncryptionKey,
      device_name: formData.deviceName,
      user_name: formData.userName,
      password: formData.password,
      create_area_with_device_name:
        formData.resourceInfo.area === 'create-by-device-name',
      is_active: true,
    }
  }

  // Legacy method - thêm encoding device (compatibility)
  async addEncodingDevice(
    formData: AddEncodingDeviceForm,
  ): Promise<EncodingDevice> {
    const dto = this.mapLegacyFormToDto(formData)
    return this.createEncodingDevice(dto)
  }

  // Legacy methods cho online devices (mock implementation cho compatibility)
  async getOnlineDevices(): Promise<Array<OnlineDevice>> {
    // Mock implementation - API thật không có endpoint này
    await new Promise((resolve) => setTimeout(resolve, 300))
    return []
  }

  async refreshOnlineDevices(): Promise<Array<OnlineDevice>> {
    // Mock implementation - API thật không có endpoint này
    await new Promise((resolve) => setTimeout(resolve, 2000))
    return []
  }

  async addFromOnlineDevice(
    onlineDevice: OnlineDevice,
    deviceName: string,
  ): Promise<EncodingDevice> {
    // Convert online device sang CreateEncodingDeviceDto
    const dto: CreateEncodingDeviceDto = {
      brand: 'hikvision', // Default
      access_protocol: 'hikvision_private', // Default
      device_address: onlineDevice.deviceAddress,
      device_port: onlineDevice.devicePort,
      device_name: deviceName,
      user_name: 'admin', // Default
      password: 'admin123', // Default
      is_active: true,
    }
    return this.createEncodingDevice(dto)
  }

  // Assign cameras to encoding device
  async assignCamerasToDevice(
    deviceId: string,
    cameraIds: Array<string>,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const url = `${this.baseUrl}${this.endpoint}/${deviceId}/cameras/assign`
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify({ camera_ids: cameraIds }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      const result = await response.json()
      return result
    } catch (error) {
      console.error('Lỗi khi assign cameras vào encoding device:', error)
      throw error
    }
  }
}

// Export singleton instance
export const encodingDeviceService = new EncodingDeviceService()
