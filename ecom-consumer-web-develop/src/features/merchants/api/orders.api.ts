import axiosInstance from "@/shared/api/axiosInstance";
import type { CreateOrderRequest, CreateOrderResponse } from "./orders.types";

export const createOrder = async (
  orderData: CreateOrderRequest
): Promise<CreateOrderResponse> => {
  const response = await axiosInstance.post<CreateOrderResponse>(
    "/api/v1/food-court/orders",
    orderData
  );
  return response.data;
};
