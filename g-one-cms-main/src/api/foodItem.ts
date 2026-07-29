import { axiosInstance } from './axiosInstance';
import {
  FoodItem,
  FoodItemsListResponse,
  FoodItemQueryParams,
  CreateFoodItemRequest,
  UpdateFoodItemRequest,
  UploadImageResponse,
} from '../types/foodItem';

const BASE_PATH = '/api/v1/admin/food-items';

/**
 * Food Items API functions
 */
export const foodItemApi = {
  /**
   * Get list of food items with filtering and pagination
   */
  getFoodItems: async (params?: FoodItemQueryParams): Promise<FoodItemsListResponse> => {
    const response = await axiosInstance.get<FoodItemsListResponse>(BASE_PATH, { params });
    return response.data;
  },

  /**
   * Get food item by ID
   */
  getFoodItemById: async (id: string): Promise<FoodItem> => {
    const response = await axiosInstance.get<FoodItem>(`${BASE_PATH}/${id}`);
    return response.data;
  },

  /**
   * Create new food item
   */
  createFoodItem: async (data: CreateFoodItemRequest): Promise<FoodItem> => {
    const response = await axiosInstance.post<FoodItem>(BASE_PATH, data);
    return response.data;
  },

  /**
   * Update food item
   */
  updateFoodItem: async (id: string, data: UpdateFoodItemRequest): Promise<FoodItem> => {
    const response = await axiosInstance.put<FoodItem>(`${BASE_PATH}/${id}`, data);
    return response.data;
  },

  /**
   * Delete food item
   */
  deleteFoodItem: async (id: string): Promise<{ message: string }> => {
    const response = await axiosInstance.delete<{ message: string }>(`${BASE_PATH}/${id}`);
    return response.data;
  },

  /**
   * Highlight food item - đánh dấu món ăn nổi bật
   */
  highlightFoodItem: async (id: string): Promise<FoodItem> => {
    const response = await axiosInstance.post<FoodItem>(`${BASE_PATH}/${id}/highlight`);
    return response.data;
  },

  /**
   * Unhighlight food item - bỏ đánh dấu món ăn nổi bật
   */
  unhighlightFoodItem: async (id: string): Promise<FoodItem> => {
    const response = await axiosInstance.post<FoodItem>(`${BASE_PATH}/${id}/unhighlight`);
    return response.data;
  },

  /**
   * Upload image for food item - upload ảnh cho món ăn
   */
  uploadFoodItemImage: async (
    id: string,
    file: File,
    generateWebP: boolean = true,
  ): Promise<UploadImageResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('generateWebP', generateWebP.toString());

    const response = await axiosInstance.post<UploadImageResponse>(
      `${BASE_PATH}/${id}/images`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return response.data;
  },
};
