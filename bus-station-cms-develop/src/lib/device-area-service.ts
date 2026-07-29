import { BaseService } from './base-service'
import type {
  AssignDevicesDto,
  CreateDeviceAreaDto,
  DeviceArea,
  DeviceAreaNode,
  DeviceAreaSync,
  UpdateDeviceAreaDto,
} from '@/types/device-area.types'

/**
 * Device Area Service
 *
 * Service để quản lý các khu vực thiết bị (Device Areas) trong hệ thống.
 * Hỗ trợ cấu trúc phân cấp và đồng bộ hóa với thiết bị ngoài.
 */
export class DeviceAreaService extends BaseService {
  private readonly basePath = '/devices/areas'

  /**
   * Lấy tất cả device areas
   */
  async getAll(): Promise<Array<DeviceArea>> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.basePath}`,
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return response.json()
    } catch (error) {
      console.error('Lỗi khi lấy danh sách device areas:', error)
      throw error
    }
  }

  /**
   * Assign devices (encoding devices + cameras) to area
   */
  async assignDevices(
    areaId: string,
    data: AssignDevicesDto,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.basePath}/${areaId}/assign-devices`,
        {
          method: 'POST',
          body: JSON.stringify(data),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return response.json()
    } catch (error) {
      console.error(`Lỗi khi assign devices to area ${areaId}:`, error)
      throw error
    }
  }

  /**
   * Lấy device area theo ID
   */
  async getById(id: string): Promise<DeviceArea> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.basePath}/${id}`,
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return response.json()
    } catch (error) {
      console.error(`Lỗi khi lấy device area ${id}:`, error)
      throw error
    }
  }

  /**
   * Tạo device area mới
   */
  async create(data: CreateDeviceAreaDto): Promise<DeviceArea> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.basePath}`,
        {
          method: 'POST',
          body: JSON.stringify(data),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return response.json()
    } catch (error) {
      console.error('Lỗi khi tạo device area:', error)
      throw error
    }
  }

  /**
   * Cập nhật device area
   */
  async update(id: string, data: UpdateDeviceAreaDto): Promise<DeviceArea> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.basePath}/${id}`,
        {
          method: 'PATCH',
          body: JSON.stringify(data),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return response.json()
    } catch (error) {
      console.error(`Lỗi khi cập nhật device area ${id}:`, error)
      throw error
    }
  }

  /**
   * Xóa device area
   */
  async delete(id: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.basePath}/${id}`,
        {
          method: 'DELETE',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }
    } catch (error) {
      console.error(`Lỗi khi xóa device area ${id}:`, error)
      throw error
    }
  }

  /**
   * Lấy hierarchy path của một area
   */
  async getHierarchy(id: string): Promise<Array<DeviceArea>> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.basePath}/${id}/hierarchy`,
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return response.json()
    } catch (error) {
      console.error(`Lỗi khi lấy hierarchy của area ${id}:`, error)
      throw error
    }
  }

  /**
   * Lấy các area con trực tiếp
   */
  async getChildren(parentId: string): Promise<Array<DeviceArea>> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.basePath}/${parentId}/children`,
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return response.json()
    } catch (error) {
      console.error(`Lỗi khi lấy children của area ${parentId}:`, error)
      throw error
    }
  }

  /**
   * Lấy trạng thái đồng bộ với thiết bị
   */
  async getSyncStatus(deviceId: string): Promise<Array<DeviceAreaSync>> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.basePath}/sync/device/${deviceId}`,
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }

      return response.json()
    } catch (error) {
      console.error(`Lỗi khi lấy sync status cho device ${deviceId}:`, error)
      throw error
    }
  }

  /**
   * Thử lại đồng bộ cho thiết bị
   */
  async retrySyncErrors(deviceId: string): Promise<void> {
    try {
      const response = await this.makeAuthenticatedRequest(
        `${this.baseUrl}${this.basePath}/sync/device/${deviceId}/retry`,
        {
          method: 'POST',
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(this.handleApiError(error, response))
      }
    } catch (error) {
      console.error(`Lỗi khi retry sync cho device ${deviceId}:`, error)
      throw error
    }
  }

  /**
   * Chuyển đổi flat list thành tree structure
   * Helper function để tạo cây phân cấp từ danh sách phẳng
   */
  buildTree(areas: Array<DeviceArea>): Array<DeviceAreaNode> {
    const areaMap = new Map<string, DeviceAreaNode>()
    const rootAreas: Array<DeviceAreaNode> = []

    // Tạo map và thêm children array
    areas.forEach((area) => {
      areaMap.set(area.id, {
        ...area,
        children: [],
        level: area.hierarchy_path.length - 1,
        isExpanded: false,
        isSelected: false,
      })
    })

    // Xây dựng cây phân cấp
    areas.forEach((area) => {
      const areaNode = areaMap.get(area.id)!

      if (area.parent_area_id) {
        const parent = areaMap.get(area.parent_area_id)
        if (parent) {
          parent.children!.push(areaNode)
        }
      } else {
        rootAreas.push(areaNode)
      }
    })

    // Sắp xếp theo sequence_index
    const sortBySequence = (nodes: Array<DeviceAreaNode>) => {
      nodes.sort((a, b) => a.sequence_index - b.sequence_index)
      nodes.forEach((node) => {
        if (node.children && node.children.length > 0) {
          sortBySequence(node.children)
        }
      })
    }

    sortBySequence(rootAreas)
    return rootAreas
  }

  /**
   * Tìm tất cả area con (bao gồm cả area hiện tại)
   */
  findAllDescendants(areaId: string, areas: Array<DeviceArea>): Array<string> {
    const descendants: Array<string> = [areaId]

    const findChildren = (parentId: string) => {
      areas.forEach((area) => {
        if (area.parent_area_id === parentId) {
          descendants.push(area.id)
          findChildren(area.id)
        }
      })
    }

    findChildren(areaId)
    return descendants
  }

  /**
   * Kiểm tra xem area A có phải là ancestor của area B không
   */
  isAncestor(
    ancestorId: string,
    descendantId: string,
    areas: Array<DeviceArea>,
  ): boolean {
    const descendant = areas.find((a) => a.id === descendantId)
    if (!descendant) return false

    return descendant.hierarchy_path.includes(ancestorId)
  }

  /**
   * Lấy đường dẫn từ root đến area cụ thể
   */
  getPathToRoot(areaId: string, areas: Array<DeviceArea>): Array<DeviceArea> {
    const area = areas.find((a) => a.id === areaId)
    if (!area) return []

    const path: Array<DeviceArea> = []

    // Duyệt ngược từ hierarchy_path
    for (const pathId of area.hierarchy_path) {
      const pathArea = areas.find((a) => a.id === pathId)
      if (pathArea) {
        path.push(pathArea)
      }
    }

    return path
  }

  /**
   * Tìm kiếm areas theo tên
   */
  searchByName(query: string, areas: Array<DeviceArea>): Array<DeviceArea> {
    const normalizedQuery = query.toLowerCase().trim()
    if (!normalizedQuery) return areas

    return areas.filter(
      (area) =>
        area.area_name.toLowerCase().includes(normalizedQuery) ||
        (area.description &&
          area.description.toLowerCase().includes(normalizedQuery)),
    )
  }

  /**
   * Lọc areas theo trạng thái active
   */
  filterByActiveStatus(
    areas: Array<DeviceArea>,
    isActive: boolean,
  ): Array<DeviceArea> {
    return areas.filter((area) => area.is_active === isActive)
  }

  /**
   * Lấy thống kê về areas
   */
  getAreaStats(areas: Array<DeviceArea>) {
    const totalAreas = areas.length
    const activeAreas = areas.filter((a) => a.is_active).length
    const rootAreas = areas.filter((a) => !a.parent_area_id).length

    // Tính độ sâu tối đa của cây
    const maxDepth = Math.max(...areas.map((a) => a.hierarchy_path.length), 0)

    // Đếm số areas theo từng level
    const levelCounts: Record<number, number> = {}
    areas.forEach((area) => {
      const level = area.hierarchy_path.length - 1
      levelCounts[level] = (levelCounts[level] || 0) + 1
    })

    return {
      totalAreas,
      activeAreas,
      inactiveAreas: totalAreas - activeAreas,
      rootAreas,
      maxDepth,
      levelCounts,
    }
  }
}

// Export singleton instance
export const deviceAreaService = new DeviceAreaService()
