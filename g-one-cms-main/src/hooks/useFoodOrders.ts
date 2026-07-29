import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { foodOrderApi } from '../api/food-orders';
import { OrderQueryParams, OrderUpdateRequest, OrderStatusUpdateRequest } from '../types/order';

const FOOD_ORDERS_QUERY_KEY = 'food-orders';
const FOOD_ORDER_STATS_QUERY_KEY = 'food-order-status';

export const useFoodOrders = (params?: OrderQueryParams) => {
  const queryClient = useQueryClient();

  const {
    data: foodOrdersData,
    isLoading: isLoadingFoodOrders,
    error: foodOrdersError,
  } = useQuery({
    queryKey: [FOOD_ORDERS_QUERY_KEY, params],
    queryFn: () => foodOrderApi.getFoodOrders(params),
  });

  const {
    data: statsData,
    isLoading: isLoadingStats,
    error: statsError,
  } = useQuery({
    queryKey: [FOOD_ORDER_STATS_QUERY_KEY],
    queryFn: () => foodOrderApi.getFoodOrderStatistics(),
  });

  const useFoodOrdersByPhone = (phone: string) => {
    return useQuery({
      queryKey: [FOOD_ORDERS_QUERY_KEY, 'phone', phone],
      queryFn: () => foodOrderApi.getFoodOrdersByPhone(phone),
      enabled: !!phone,
    });
  };

  const useFoodOrderById = (id: string) => {
    return useQuery({
      queryKey: [FOOD_ORDERS_QUERY_KEY, id],
      queryFn: () => foodOrderApi.getFoodOrderById(id),
      enabled: !!id,
    });
  };

  const updateFoodOrderMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: OrderUpdateRequest }) =>
      foodOrderApi.updateFoodOrder(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FOOD_ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FOOD_ORDER_STATS_QUERY_KEY] });
    },
  });

  const updateFoodOrderStatusMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: OrderStatusUpdateRequest }) =>
      foodOrderApi.updateFoodOrderStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FOOD_ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FOOD_ORDER_STATS_QUERY_KEY] });
    },
  });

  const cancelFoodOrderMutation = useMutation({
    mutationFn: (id: string) => foodOrderApi.cancelFoodOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FOOD_ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FOOD_ORDER_STATS_QUERY_KEY] });
    },
  });

  const deleteFoodOrderMutation = useMutation({
    mutationFn: (id: string) => foodOrderApi.deleteFoodOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FOOD_ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FOOD_ORDER_STATS_QUERY_KEY] });
    },
  });

  return {
    foodOrdersData,
    isLoadingFoodOrders,
    foodOrdersError,
    statsData,
    isLoadingStats,
    statsError,
    useFoodOrdersByPhone,
    useFoodOrderById,
    updateFoodOrder: updateFoodOrderMutation.mutate,
    isUpdatingFoodOrder: updateFoodOrderMutation.isPending,
    updateFoodOrderError: updateFoodOrderMutation.error,
    updateFoodOrderStatus: updateFoodOrderStatusMutation.mutate,
    isUpdatingFoodOrderStatus: updateFoodOrderStatusMutation.isPending,
    updateFoodOrderStatusError: updateFoodOrderStatusMutation.error,
    cancelFoodOrder: cancelFoodOrderMutation.mutate,
    isCancellingFoodOrder: cancelFoodOrderMutation.isPending,
    cancelFoodOrderError: cancelFoodOrderMutation.error,
    deleteFoodOrder: deleteFoodOrderMutation.mutate,
    isDeletingFoodOrder: deleteFoodOrderMutation.isPending,
    deleteFoodOrderError: deleteFoodOrderMutation.error,
  };
};
