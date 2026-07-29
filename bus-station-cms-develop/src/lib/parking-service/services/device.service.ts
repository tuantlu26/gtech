import { BaseParkingService } from './base-parking.service'
import type {
  Device,
  DevicePatchOperation,
  DeviceSearchRequest,
  DeviceSearchResponse,
  LaneDevice,
} from '../types'
import { DeviceType, LaneType } from '../types'

/**
 * Service xử lý quản lý devices trong hệ thống parking
 * Hỗ trợ CRUD operations và search với authentication tự động
 */
export class DeviceService extends BaseParkingService {
  private readonly endpoint = '/devices'

  /**
   * Tìm kiếm devices với phân trang và filter
   * @param searchRequest - Criteria tìm kiếm
   * @returns Promise<DeviceSearchResponse>
   */
  public async searchDevices(
    searchRequest: DeviceSearchRequest,
  ): Promise<DeviceSearchResponse> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.endpoint}/search`),
        {
          method: 'POST',
          body: JSON.stringify(searchRequest),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Lấy danh sách tất cả làn (lanes)
   * @returns Promise<LaneDevice[]>
   */
  public async getAllLanes(): Promise<LaneDevice[]> {
    try {
      const searchRequest: DeviceSearchRequest = {
        paging: false,
        filter: JSON.stringify({
          and: [
            {
              queryType: 'TEXT',
              operation: 'eq',
              queryKey: 'type',
              queryValue: DeviceType.LANE.toString(),
            },
          ],
        }),
        sorts: 'updatedUtc=desc;createdUtc=desc',
      }

      const response = await this.searchDevices(searchRequest)

      // Transform devices to LaneDevice with laneType extracted from attributes
      return response.data.map((device) => {
        const laneTypeAttribute = device.attributes.find(
          (attr) => attr.code === 'laneType',
        )
        return {
          ...device,
          laneType: (laneTypeAttribute?.value as LaneType) || LaneType.ENTRY,
        } as LaneDevice
      })
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Lấy thông tin device theo ID
   * @param id - Device ID
   * @returns Promise<Device>
   */
  public async getDeviceById(id: string): Promise<Device> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.endpoint}/${id}`),
        {
          method: 'GET',
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Tạo device mới
   * @param device - Thông tin device
   * @returns Promise<Device>
   */
  public async createDevice(device: Device): Promise<Device> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(this.endpoint),
        {
          method: 'POST',
          body: JSON.stringify(device),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Cập nhật device (full update)
   * @param id - Device ID
   * @param device - Thông tin device cập nhật
   * @returns Promise<Device>
   */
  public async updateDevice(id: string, device: Device): Promise<Device> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.endpoint}/${id}`),
        {
          method: 'PUT',
          body: JSON.stringify(device),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Cập nhật một phần device (patch update)
   * @param id - Device ID
   * @param operations - Patch operations
   * @returns Promise<void>
   */
  public async patchDevice(
    id: string,
    operations: Array<DevicePatchOperation>,
  ): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.endpoint}/${id}`),
        {
          method: 'PATCH',
          body: JSON.stringify(operations),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Xóa device
   * @param id - Device ID
   * @returns Promise<void>
   */
  public async deleteDevice(id: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.endpoint}/${id}`),
        {
          method: 'DELETE',
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
    } catch (error: any) {
      this.handleApiError(error)
    }
  }
}
