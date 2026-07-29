import axiosInstance from "@/shared/api/axiosInstance";
import {
  CREATE_ORDER_API_ENDPOINT,
  GET_ORDER_BY_ID_API_ENDPOINT,
  GET_ALL_ORDERS_API_ENDPOINT,
  GET_ORDER_QR_STATUS_BUS_API_ENDPOINT,
  GET_ORDER_QR_STATUS_FOOD_COURT_API_ENDPOINT,
} from "@/shared/api/apiEndpoint";
import type {
  CreateOrderRequest,
  CreateOrderResponse,
  OrderDetailResponse,
  OrdersResponse,
  QRStatusResponse,
} from "./orders.types";

// POST /api/v1/orders - Create a new order
const createOrder = async (
  orderData: CreateOrderRequest
): Promise<CreateOrderResponse> => {
  const response = await axiosInstance.post(
    CREATE_ORDER_API_ENDPOINT,
    orderData
  );
  return response.data;
};

// GET /api/v1/orders/:id - Get order by ID
const getOrderById = async (orderId: string): Promise<OrderDetailResponse> => {
  const response = await axiosInstance.get(
    `${GET_ORDER_BY_ID_API_ENDPOINT}/${orderId}`
  );
  return response.data;
};

// GET /api/v1/orders/:id/qr-status - Get bus order QR status
const getOrderQRStatusBus = async (
  orderId: string
): Promise<QRStatusResponse> => {
  const response = await axiosInstance.get(
    `${GET_ORDER_QR_STATUS_BUS_API_ENDPOINT}/${orderId}/qr-status`
  );
  return response.data;
};

// GET /api/v1/food-court/orders/:id/qr-status - Get food court order QR status
const getOrderQRStatusFoodCourt = async (
  orderId: string
): Promise<QRStatusResponse> => {
  const response = await axiosInstance.get(
    `${GET_ORDER_QR_STATUS_FOOD_COURT_API_ENDPOINT}/${orderId}/qr-status`
  );
  return response.data;
};

// Alias for backward compatibility
const getOrderDetails = getOrderById;

// GET /api/v1/orders - Get all orders with optional pagination and filtering
const getAllOrders = async (params?: {
  page?: number;
  limit?: number;
  customer_phone?: string;
  ticket_number?: string;
  status?: string;
  departure_date?: string; // YYYY-MM-DD format
  payment_status?: string;
}): Promise<OrdersResponse> => {
  const response = await axiosInstance.get(GET_ALL_ORDERS_API_ENDPOINT, {
    params,
  });
  return response.data;
};

export {
  createOrder,
  getOrderById,
  getOrderDetails,
  getAllOrders,
  getOrderQRStatusBus,
  getOrderQRStatusFoodCourt,
};
