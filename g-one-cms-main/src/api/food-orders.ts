import {
  Order,
  OrderListResponse,
  OrderQueryParams,
  OrderUpdateRequest,
  OrderStatusUpdateRequest,
} from '../types/order';
import { axiosInstance } from './axiosInstance';

const BASE_PATH = '/api/v1/admin/food-orders';

export const foodOrderApi = {
  getFoodOrders: async (params?: OrderQueryParams): Promise<OrderListResponse> => {
    const response = await axiosInstance.get<OrderListResponse>(BASE_PATH, { params });
    return response.data;
  },
  getFoodOrderStatistics: async () => {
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
  getFoodOrdersByPhone: async (phone: string): Promise<Order[]> => {
    const response = await axiosInstance.get<Order[]>(`${BASE_PATH}/customer/${phone}`);
    return response.data;
  },
  getFoodOrderById: async (id: string): Promise<Order> => {
    const response = await axiosInstance.get<Order>(`${BASE_PATH}/${id}`);
    return response.data;
  },
  updateFoodOrder: async (id: string, data: OrderUpdateRequest): Promise<Order> => {
    const response = await axiosInstance.put<Order>(`${BASE_PATH}/${id}`, data);
    return response.data;
  },
  updateFoodOrderStatus: async (id: string, data: OrderStatusUpdateRequest): Promise<Order> => {
    const response = await axiosInstance.put<Order>(`${BASE_PATH}/${id}/status`, data);
    return response.data;
  },
  cancelFoodOrder: async (id: string): Promise<Order> => {
    const response = await axiosInstance.put<Order>(`${BASE_PATH}/${id}/cancel`);
    return response.data;
  },
  deleteFoodOrder: async (id: string): Promise<{ message: string }> => {
    const response = await axiosInstance.delete<{ message: string }>(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
