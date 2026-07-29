import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createOrder, getOrderById, getAllOrders } from "@/api/orders";
import type { CreateOrderRequest, OrderDetailResponse } from "@/api/orders";
import { queryKeys } from "@/lib/queryKeys";

// Create order mutation
export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderData: CreateOrderRequest) => createOrder(orderData),
    onSuccess: () => {
      // Invalidate and refetch bus schedules
      queryClient.invalidateQueries({ queryKey: queryKeys.busSchedules.all });
    },
    onError: (error) => {
      console.error(
        "❌ [DEBUG] Failed to create booking order:",
        error.message
      );
    },
  });
};

// Get order by ID query - returns detailed order information
export const useGetOrderById = (orderId: string, enabled: boolean = true) => {
  return useQuery<OrderDetailResponse>({
    queryKey: ["orders", orderId],
    queryFn: () => getOrderById(orderId),
    enabled: enabled && !!orderId,
  });
};

// Alias for useGetOrderById for backward compatibility
export const useOrderDetails = useGetOrderById;

interface UseGetAllOrdersParams {
  customer_phone?: string;
  ticket_number?: string;
  status?: string;
  departure_date?: string;
  payment_status?: string;
  page?: number;
  limit?: number;
}

export const useGetAllOrders = ({
  customer_phone,
  ticket_number,
  status,
  departure_date,
  payment_status,
  page = 1,
  limit = 10,
}: UseGetAllOrdersParams = {}) => {
  return useQuery({
    queryKey: [
      queryKeys.orders.list({
        customer_phone,
        ticket_number,
        status,
        departure_date,
        payment_status,
        page,
        limit,
      }),
    ],
    queryFn: () =>
      getAllOrders({
        customer_phone,
        ticket_number,
        status,
        departure_date,
        payment_status,
        page,
        limit,
      }),
  });
};
