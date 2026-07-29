import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../api/axiosInstance";
import { QUERY_KEY } from "../api/keys";
import { GET_ORDER_QR_STATUS_API_ENDPOINT } from "../api/apiEndpoint";

// Define the QR status response interface
export interface QRStatusResponse {
  id: string;
  order_id: string;
  qr_code: string;
  qr_code_expires_at: string;
  qr_remaining_time_seconds: number;
  is_qr_expired: boolean;
  orderStatus: "pending" | "confirmed" | "failed" | "expired";
  payment_response_data?: {
    vietQR?: string;
    extraInfo1?: string;
    extraInfo3?: string;
    extraInfo4?: string;
  };
  external_response_data?: {
    reservation_expires_at?: string;
    total_amount?: string;
  };
  created_at: string;
  updated_at: string;
}

// API function to fetch QR status by order ID
const fetchOrderQRStatus = async (
  orderId: string
): Promise<QRStatusResponse> => {
  const response = await axiosInstance.get(
    `${GET_ORDER_QR_STATUS_API_ENDPOINT}/${orderId}/qr-status`
  );

  // The API returns the data directly, not wrapped in a data property
  return response.data;
};

// Query key generator for QR status
const getOrderQRStatusQueryKey = (orderId: string) => [
  QUERY_KEY.ORDER_QR_STATUS_QUERY_KEY,
  orderId,
];

// Hook to fetch QR status
export const useOrderQRStatus = (
  orderId: string,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false;
  }
) => {
  return useQuery({
    queryKey: getOrderQRStatusQueryKey(orderId),
    queryFn: () => fetchOrderQRStatus(orderId),
    enabled: options?.enabled ?? !!orderId, // Use provided enabled or default to !!orderId
    refetchInterval: options?.refetchInterval ?? 5000, // Use provided interval or default to 5000
    refetchIntervalInBackground: true, // Continue refetching even when tab is not active
    staleTime: 0, // Always consider data stale to get fresh status
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
  });
};

// Hook to fetch QR status with custom refetch interval
export const useOrderQRStatusWithInterval = (
  orderId: string,
  refetchInterval: number = 5000
) => {
  return useQuery({
    queryKey: getOrderQRStatusQueryKey(orderId),
    queryFn: () => fetchOrderQRStatus(orderId),
    enabled: !!orderId,
    refetchInterval,
    refetchIntervalInBackground: true,
    staleTime: 0,
    gcTime: 5 * 60 * 1000,
  });
};
