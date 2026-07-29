import { BaseService } from './base-service'
import type {
  CreateEmployeeRequest,
  Employee as EmployeeBase,
  GetEmployeesParams,
  GetEmployeesResponse,
  UpdateEmployeeRequest,
} from '@/mock-store/employee'
import type { Fleet } from './fleet-service'

// Định nghĩa lại Employee để tương thích Record<string, unknown> cho DataTable
export type Employee = EmployeeBase & {
  [key: string]: unknown
}

export type {
  CreateEmployeeRequest,
  UpdateEmployeeRequest,
  GetEmployeesParams,
  GetEmployeesResponse,
}

// Hàm tiện ích để build query string từ object params
function buildQueryString(params: Record<string, any>): string {
  const query = Object.entries(params)
    .filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    )
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
    )
    .join('&')
  return query ? `?${query}` : ''
}

export class EmployeeService extends BaseService {
  // Lấy danh sách nhân viên với filter, phân trang
  async getEmployees(
    params: GetEmployeesParams = {},
  ): Promise<GetEmployeesResponse> {
    // Build query string từ params
    const queryString = buildQueryString(params)
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/employees${queryString}`,
      {
        method: 'GET',
      },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
    return await response.json()
  }

  // Tạo mới nhân viên
  async createEmployee(data: CreateEmployeeRequest): Promise<Employee> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/employees`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
    return await response.json()
  }

  // Cập nhật thông tin nhân viên
  async updateEmployee(
    id: string,
    data: UpdateEmployeeRequest,
  ): Promise<Employee> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/employees/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
    return await response.json()
  }

  // Xoá nhân viên
  async deleteEmployee(id: string): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/employees/${id}`,
      {
        method: 'DELETE',
      },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
  }

  // Đổi mật khẩu nhân viên
  async changePassword(
    id: string,
    data: { newPassword: string },
  ): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/employees/${id}/change-password`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
  }

  // Vô hiệu hóa nhân viên
  async deactivateEmployee(id: string): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/employees/${id}/deactivate`,
      {
        method: 'PUT',
      },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
  }

  // Kích hoạt nhân viên
  async activateEmployee(id: string): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/employees/${id}/activate`,
      {
        method: 'PUT',
      },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
  }

  // Lấy thông tin chi tiết 1 nhân viên theo ID
  async getEmployeeById(id: string): Promise<Employee> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/employees/${id}`,
      {
        method: 'GET',
      },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
    return await response.json()
  }

  // Gán nhiều nhà xe cho nhân viên (bulk)
  async assignFleetToEmployeeBulk(
    employeeId: string,
    fleetIds: Array<string>,
  ): Promise<any> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/employees/fleet-assignments/${employeeId}/fleets/bulk-toggle`,
      {
        method: 'POST',
        body: JSON.stringify({ fleetIds }),
        headers: { 'Content-Type': 'application/json' },
      },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
    return await response.json()
  }

  // Lấy danh sách nhà xe đã gán cho nhân viên
  async getAssignedFleets(employeeId: string): Promise<Array<Fleet>> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/employees/fleet-assignments/${employeeId}/fleets`,
      {
        method: 'GET',
      },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
    // Giả định API trả về { fleets: Fleet[] }
    const data = await response.json()
    return data || []
  }

  // Cập nhật profile cá nhân
  async updateProfile(data: Partial<Employee>): Promise<Employee> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/employees/profile`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
    return await response.json()
  }

  // Đổi mật khẩu profile cá nhân
  async changeProfilePassword(data: {
    currentPassword: string
    newPassword: string
  }): Promise<void> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/employees/change-password`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
  }

  // Lấy lịch sử đăng nhập của tài khoản hiện tại
  async getMyLoginHistory(): Promise<any[]> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/auth/login-history/my-history`,
      { method: 'GET' },
    )
    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error, response))
    }
    return await response.json()
  }
}

export const employeeService = new EmployeeService()
