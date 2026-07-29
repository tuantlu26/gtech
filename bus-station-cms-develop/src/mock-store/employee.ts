export interface CardItem {
  id: string
  cardNo: string
  // cardType: 'Normal Card' | 'VIP Card'
  qrCode: string // base64 hoặc url ảnh QR
}

export interface Employee {
  id: string
  employeeId: string
  fullName: string
  email: string
  role: string
  isActive: boolean
  department_id: string
  createdAt: string
  updatedAt: string
  // listCard: CardItem[] // chỉ 1 phần tử
}

export interface CreateEmployeeRequest {
  employeeId?: string
  fullName: string
  email: string
  password: string
  role: 'admin' | 'manager' | 'operator' | 'retailer'
  isActive: boolean
  department_id: string
  // cardType: 'Normal Card' | 'VIP Card'
}

export interface UpdateEmployeeRequest {
  fullName?: string
  email?: string
  role?: 'admin' | 'manager' | 'operator'
  isActive?: boolean
  departmentId?: string
  // cardType?: 'Normal Card' | 'VIP Card'
}

export interface GetEmployeesParams {
  page?: number
  limit?: number
  search?: string
  role?: string
  isActive?: boolean
  department_id?: string
}

export interface GetEmployeesResponse {
  data: Array<Employee>
  total: number
}
