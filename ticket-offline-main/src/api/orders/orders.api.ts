import { axiosInstanceBus } from "~/shared/api/axiosInstance";
import {
  CREATE_ORDER_API_ENDPOINT,
  GET_ORDERS_API_ENDPOINT,
  GET_ORDER_STATISTICS_API_ENDPOINT,
} from "~/shared/api/apiEndpoint";
import type { CreateOrderRequest, CreateOrderResponse } from "./orders.types";

// POST /api/v1/orders - Create a new order
const createOrder = async (
  orderData: CreateOrderRequest
): Promise<CreateOrderResponse> => {
  const response = await axiosInstanceBus.post(
    CREATE_ORDER_API_ENDPOINT,
    orderData
  );
  return response.data;
};

export const getOrders = async () => {
  const response = await axiosInstanceBus.get(GET_ORDERS_API_ENDPOINT);
  return response.data;
};

export const getOrderStatistics = async (params?: {
  start_date?: string;
  end_date?: string;
  employee_id?: string;
  ticket_issuer_id?: string;
}) => {
  const response = await axiosInstanceBus.get(
    GET_ORDER_STATISTICS_API_ENDPOINT,
    { params }
  );
  return response.data;
};

export { createOrder };
