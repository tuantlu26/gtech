// Types for foodcourt table management
export interface FoodCourtTable {
  [key: string]: unknown; // Để tương thích DataTable
  id: string;
  table_number: string;
  qr_code: string;
  link_qr?: string; // Thêm qr_link từ API response
  is_active: boolean;
  created_at: string;
  updated_at: string;
  food_orders?: unknown[]; // This can be typed based on order structure if needed
}

// Request types for creating/updating tables
export interface CreateTableRequest {
  table_number: string;
  qr_code: string;
  is_active?: boolean;
}

export interface UpdateTableRequest {
  table_number?: string;
  qr_code?: string;
  is_active?: boolean;
}

// Response types for API calls
export interface TablesListResponse {
  tables: FoodCourtTable[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface TableStatistics {
  total: number;
  active: number;
  inactive: number;
  recentlyCreated: number;
  activePercentage: number;
}

// Query parameters for filtering tables
export interface TableQueryParams {
  page?: number;
  limit?: number;
  isActive?: boolean;
  search?: string;
}

// Common API response format
export interface ApiResponse<T = unknown> {
  statusCode?: number;
  message?: string;
  error?: string;
  data?: T;
}
