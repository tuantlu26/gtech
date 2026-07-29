import { Image } from './order';

// Enum cho các tag values
export type FoodItemTag = 'drink' | 'food' | 'toppings';

// Types for food items management
export interface FoodItem {
  id: string;
  merchant_id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  is_available: boolean;
  is_highlighted: boolean;
  tag: FoodItemTag;
  created_at: string;
  updated_at: string;
  category?: FoodItemCategory;
  images?: Image[];
}

export interface FoodItemCategory {
  id: string;
  name: string;
}

export interface FoodItemImage {
  thumbnail: string;
  small: string;
  medium: string;
  large: string;
  original: string;
}

// Query parameters for filtering food items
export interface FoodItemQueryParams {
  merchantId?: string;
  isAvailable?: boolean;
  isHighlighted?: boolean;
  tag?: FoodItemTag;
  page?: number;
  limit?: number;
  search?: string;
}

// Response types for API calls
export interface FoodItemsListResponse {
  items: FoodItem[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// Request types for creating/updating food items
export interface CreateFoodItemRequest {
  merchant_id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  is_available?: boolean;
  is_highlighted?: boolean;
  tag: FoodItemTag;
  category_id?: string;
}

export interface UpdateFoodItemRequest {
  name?: string;
  description?: string;
  price?: number;
  image_url?: string;
  is_available?: boolean;
  is_highlighted?: boolean;
  tag?: FoodItemTag;
  category_id?: string;
}

// Response type for upload image API
export interface UploadImageResponse {
  id: string;
  originalName: string;
  sizes: {
    thumbnail: string;
    small: string;
    medium: string;
    large: string;
    original: string;
  };
  uploadedAt: string;
}

// Utility để lấy label của tag
export const getFoodItemTagLabel = (tag: FoodItemTag): string => {
  switch (tag) {
    case 'drink':
      return 'Đồ uống';
    case 'food':
      return 'Món ăn';
    case 'toppings':
      return 'Topping';
    default:
      return tag;
  }
};

// Options cho select dropdown
export const FOOD_ITEM_TAG_OPTIONS = [
  { value: 'food' as FoodItemTag, label: 'Món ăn' },
  { value: 'drink' as FoodItemTag, label: 'Đồ uống' },
  { value: 'toppings' as FoodItemTag, label: 'Topping' },
];
