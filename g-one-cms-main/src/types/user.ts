// Types for user management
export interface User {
  id: number;
  phone_number: string;
  password: string;
  full_name: string;
  email: string;
  is_phone_verified: boolean;
  otp_code: string;
  otp_expires_at: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserListResponse {
  users: User[];
  total: number;
}

export interface UserQueryParams {
  search?: string; // Tìm kiếm chung
  full_name?: string; // Filter theo tên cụ thể
  email?: string; // Filter theo email cụ thể
  phone_number?: string; // Filter theo số điện thoại cụ thể
  is_active?: boolean; // Filter theo trạng thái hoạt động
  limit?: number;
  page?: number;
}

export interface UserActivateResponse {
  message: string;
  user: User;
}

export interface UserDeactivateResponse {
  message: string;
  user: User;
}
