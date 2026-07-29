import {
  Order,
  OrderListResponse,
  OrderQueryParams,
  OrderUpdateRequest,
  OrderStatusUpdateRequest,
} from '../types/order';
import { axiosInstance } from './axiosInstance';

const BASE_PATH = '/api/v1/admin/orders';

/**
 * Order API functions for admin operations
 */
export const orderApi = {
  /**
   * Get list of orders with filtering and pagination
   */
  getOrders: async (params?: OrderQueryParams): Promise<OrderListResponse> => {
    const response = await axiosInstance.get<OrderListResponse>(BASE_PATH, { params });
    return response.data;
  },

  /**
   * Get order statistics
   */
  getStatistics: async () => {
    const response = await axiosInstance.get<{
      total: number;
      by_status: {
        pending: number;
        paid: number;
        cancelled: number;
      };
      total_revenue: number;
      avg_order_value: number;
      orders_today: number;
      orders_this_month: number;
    }>(`${BASE_PATH}/statistics`);
    return response.data;
  },

  /**
   * Get orders by customer phone number
   */
  getOrdersByPhone: async (phone: string): Promise<Order[]> => {
    const response = await axiosInstance.get<Order[]>(`${BASE_PATH}/customer/${phone}`);
    return response.data;
  },

  /**
   * Get order by ID
   */
  getOrderById: async (id: string): Promise<Order> => {
    const response = await axiosInstance.get<Order>(`${BASE_PATH}/${id}`);
    return response.data;
  },

  /**
   * Update order information
   */
  updateOrder: async (id: string, data: OrderUpdateRequest): Promise<Order> => {
    const response = await axiosInstance.put<Order>(`${BASE_PATH}/${id}`, data);
    return response.data;
  },

  /**
   * Update order status
   */
  updateOrderStatus: async (id: string, data: OrderStatusUpdateRequest): Promise<Order> => {
    const response = await axiosInstance.put<Order>(`${BASE_PATH}/${id}/status`, data);
    return response.data;
  },

  /**
   * Cancel order
   */
  cancelOrder: async (id: string): Promise<Order> => {
    const response = await axiosInstance.put<Order>(`${BASE_PATH}/${id}/cancel`);
    return response.data;
  },

  /**
   * Delete order (Super Admin only)
   */
  deleteOrder: async (id: string): Promise<{ message: string }> => {
    const response = await axiosInstance.delete<{ message: string }>(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
