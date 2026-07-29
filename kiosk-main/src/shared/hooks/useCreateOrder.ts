import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../api/axiosInstance";
import { QUERY_KEY } from "../api/keys";

// Define the ticket interface
export interface TicketRequest {
  bus_schedule_id: string;
  dropoff_id: string;
  departure_date: string;
  quantity: number;
}

// Define the order request interface
export interface CreateOrderRequest {
  payment_method: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  departure_place_id: number;
  arrival_place_id: number;
  departure_date: string;
  tickets: TicketRequest[];
}

// Define the order response interface
export interface OrderResponse {
  id: string;
  orderNumber: string;
  status: string;
  tripId: string;
  customerName: string;
  phoneNumber: string;
  email: string;
  quantity: number;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

// API function to create an order
const createOrder = async (
  orderData: CreateOrderRequest
): Promise<OrderResponse> => {
  const response = await axiosInstance.post("/api/v1/orders", orderData);

  // Assuming the API returns data in a standard format
  // Adjust this based on your actual API response structure
  return response.data?.data || response.data;
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrder,
    onSuccess: (data) => {
      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.BOOKING_SEARCH_QUERY_KEY],
      });

      // You can also show success message or redirect here
      console.log("Order created successfully:", data);
    },
    onError: (error) => {
      // Handle error (show error message, etc.)
      console.error("Failed to create order:", error);
    },
  });
};
