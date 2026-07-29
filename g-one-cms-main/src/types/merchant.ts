// Types for merchant management

// Image object structure from API
export interface MerchantImage {
  id: string;
  sizes: {
    thumbnail: string;
    small: string;
    medium: string;
    large: string;
    original: string;
  };
  uploadedAt: string;
  originalName: string;
}

export interface Merchant {
  id: string;
  name: string;
  description?: string;
  contact_phone?: string;
  contact_email?: string;
  operating_hours_start?: string;
  operating_hours_end?: string;
  cover_image?: MerchantImage | null;
  logo_image?: MerchantImage | null; // Updated to match API response field name
  is_active: boolean;
  created_at: string;
  updated_at: string;
  food_items?: unknown[]; // This can be typed based on food item structure if needed
  merchant_orders?: unknown[]; // This can be typed based on order structure if needed
}

// Request types for creating/updating merchants
export interface CreateMerchantRequest {
  name: string;
  description?: string;
  contact_phone?: string;
  contact_email?: string;
  operating_hours_start?: string;
  operating_hours_end?: string;
  cover_image?: MerchantImage | string | File | null;
  logo_image?: MerchantImage | string | File | null; // Updated to match API field name
  is_active?: boolean;
}

export interface UpdateMerchantRequest {
  name?: string;
  description?: string;
  contact_phone?: string;
  contact_email?: string;
  operating_hours_start?: string;
  operating_hours_end?: string;
  cover_image?: MerchantImage | string | File | null;
  logo_image?: MerchantImage | string | File | null; // Updated to match API field name
  is_active?: boolean;
}

// Response types for API calls
export interface MerchantsListResponse {
  merchants: Merchant[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// Query parameters for filtering merchants
export interface MerchantQueryParams {
  page?: number;
  limit?: number;
  isActive?: boolean;
  search?: string;
  name?: string;
  email?: string;
}

// Common API response format
export interface ApiResponse<T = unknown> {
  statusCode?: number;
  message?: string;
  error?: string;
  data?: T;
}
