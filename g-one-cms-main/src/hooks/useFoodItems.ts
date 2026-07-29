import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { foodItemApi } from '../api/foodItem';
import {
  FoodItemQueryParams,
  CreateFoodItemRequest,
  UpdateFoodItemRequest,
} from '../types/foodItem';

// Query keys for caching
const FOOD_ITEMS_QUERY_KEY = 'food-items';

/**
 * Custom hook for managing food items using TanStack Query
 */
export const useFoodItems = (params?: FoodItemQueryParams) => {
  const queryClient = useQueryClient();

  // Get food items list with pagination and filters
  const {
    data: foodItemsData,
    isLoading: isLoadingFoodItems,
    error: foodItemsError,
  } = useQuery({
    queryKey: [FOOD_ITEMS_QUERY_KEY, params],
    queryFn: () => foodItemApi.getFoodItems(params),
  });

  // Get single food item by ID
  const useFoodItemById = (id: string) => {
    return useQuery({
      queryKey: [FOOD_ITEMS_QUERY_KEY, id],
      queryFn: () => foodItemApi.getFoodItemById(id),
      enabled: !!id,
    });
  };

  // Create food item mutation
  const createFoodItemMutation = useMutation({
    mutationFn: (data: CreateFoodItemRequest) => foodItemApi.createFoodItem(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FOOD_ITEMS_QUERY_KEY] });
    },
  });

  // Update food item mutation
  const updateFoodItemMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateFoodItemRequest }) =>
      foodItemApi.updateFoodItem(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FOOD_ITEMS_QUERY_KEY] });
    },
  });

  // Delete food item mutation
  const deleteFoodItemMutation = useMutation({
    mutationFn: (id: string) => foodItemApi.deleteFoodItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FOOD_ITEMS_QUERY_KEY] });
    },
  });

  // Highlight food item mutation - đánh dấu món ăn nổi bật
  const highlightFoodItemMutation = useMutation({
    mutationFn: (id: string) => foodItemApi.highlightFoodItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FOOD_ITEMS_QUERY_KEY] });
    },
  });

  // Unhighlight food item mutation - bỏ đánh dấu món ăn nổi bật
  const unhighlightFoodItemMutation = useMutation({
    mutationFn: (id: string) => foodItemApi.unhighlightFoodItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FOOD_ITEMS_QUERY_KEY] });
    },
  });

  // Upload image mutation - upload ảnh cho món ăn
  const uploadImageMutation = useMutation({
    mutationFn: ({ id, file, generateWebP }: { id: string; file: File; generateWebP?: boolean }) =>
      foodItemApi.uploadFoodItemImage(id, file, generateWebP),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FOOD_ITEMS_QUERY_KEY] });
    },
  });

  return {
    // Queries
    foodItemsData,
    isLoadingFoodItems,
    foodItemsError,
    useFoodItemById,

    // Mutations
    createFoodItem: createFoodItemMutation.mutate,
    isCreatingFoodItem: createFoodItemMutation.isPending,
    createFoodItemError: createFoodItemMutation.error,

    updateFoodItem: updateFoodItemMutation.mutate,
    isUpdatingFoodItem: updateFoodItemMutation.isPending,
    updateFoodItemError: updateFoodItemMutation.error,

    deleteFoodItem: deleteFoodItemMutation.mutate,
    isDeletingFoodItem: deleteFoodItemMutation.isPending,
    deleteFoodItemError: deleteFoodItemMutation.error,

    // New mutations
    highlightFoodItem: highlightFoodItemMutation.mutate,
    isHighlightingFoodItem: highlightFoodItemMutation.isPending,
    highlightFoodItemError: highlightFoodItemMutation.error,

    unhighlightFoodItem: unhighlightFoodItemMutation.mutate,
    isUnhighlightingFoodItem: unhighlightFoodItemMutation.isPending,
    unhighlightFoodItemError: unhighlightFoodItemMutation.error,

    uploadImage: uploadImageMutation.mutate,
    isUploadingImage: uploadImageMutation.isPending,
    uploadImageError: uploadImageMutation.error,
    uploadImageData: uploadImageMutation.data,
  };
};
