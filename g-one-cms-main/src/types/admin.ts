// Admin profile interface based on API response
export interface AdminProfile {
  id: number;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  last_login_at: string;
  created_at: string;
  updated_at: string;
}

// Role mapping for displaying Vietnamese text
export const ADMIN_ROLE_MAPPING: Record<string, string> = {
  super_admin: 'Quản trị viên hệ thống',
  admin: 'Quản trị viên',
  manager: 'Nhân viên quản lý',
  employee: 'Nhân viên',
};
