import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderApi } from '../api/order';
import { OrderQueryParams, OrderUpdateRequest, OrderStatusUpdateRequest } from '../types/order';

// Query keys for caching
const ORDERS_QUERY_KEY = 'orders';
const ORDER_STATS_QUERY_KEY = 'order-status';

/**
 * Custom hook for managing orders using TanStack Query
 */
export const useOrders = (params?: OrderQueryParams) => {
  const queryClient = useQueryClient();

  // Get orders list with pagination and filters
  const {
    data: ordersData,
    isLoading: isLoadingOrders,
    error: ordersError,
  } = useQuery({
    queryKey: [ORDERS_QUERY_KEY, params],
    queryFn: () => orderApi.getOrders(params),
  });

  // Get order statistics
  const {
    data: statsData,
    isLoading: isLoadingStats,
    error: statsError,
  } = useQuery({
    queryKey: [ORDER_STATS_QUERY_KEY],
    queryFn: () => orderApi.getStatistics(),
  });

  // Get orders by phone number
  const useOrdersByPhone = (phone: string) => {
    return useQuery({
      queryKey: [ORDERS_QUERY_KEY, 'phone', phone],
      queryFn: () => orderApi.getOrdersByPhone(phone),
      enabled: !!phone,
    });
  };

  // Get single order by ID
  const useOrderById = (id: string) => {
    return useQuery({
      queryKey: [ORDERS_QUERY_KEY, id],
      queryFn: () => orderApi.getOrderById(id),
      enabled: !!id,
    });
  };

  // Update order mutation
  const updateOrderMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: OrderUpdateRequest }) =>
      orderApi.updateOrder(id, data),
    onSuccess: () => {
      // Invalidate orders queries to refetch
      queryClient.invalidateQueries({ queryKey: [ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDER_STATS_QUERY_KEY] });
    },
  });

  // Update order status mutation
  const updateOrderStatusMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: OrderStatusUpdateRequest }) =>
      orderApi.updateOrderStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDER_STATS_QUERY_KEY] });
    },
  });

  // Cancel order mutation
  const cancelOrderMutation = useMutation({
    mutationFn: (id: string) => orderApi.cancelOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDER_STATS_QUERY_KEY] });
    },
  });

  // Delete order mutation (Super Admin only)
  const deleteOrderMutation = useMutation({
    mutationFn: (id: string) => orderApi.deleteOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ORDERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDER_STATS_QUERY_KEY] });
    },
  });

  return {
    // Queries
    ordersData,
    isLoadingOrders,
    ordersError,
    statsData,
    isLoadingStats,
    statsError,
    useOrdersByPhone,
    useOrderById,

    // Mutations
    updateOrder: updateOrderMutation.mutate,
    isUpdatingOrder: updateOrderMutation.isPending,
    updateOrderError: updateOrderMutation.error,

    updateOrderStatus: updateOrderStatusMutation.mutate,
    isUpdatingStatus: updateOrderStatusMutation.isPending,
    updateStatusError: updateOrderStatusMutation.error,

    cancelOrder: cancelOrderMutation.mutate,
    isCancelling: cancelOrderMutation.isPending,
    cancelError: cancelOrderMutation.error,

    deleteOrder: deleteOrderMutation.mutate,
    isDeleting: deleteOrderMutation.isPending,
    deleteError: deleteOrderMutation.error,
  };
};
