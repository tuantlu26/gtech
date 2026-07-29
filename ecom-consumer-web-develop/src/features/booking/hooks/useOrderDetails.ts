import { useQuery } from "@tanstack/react-query";
import {
  getOrderDetails,
  getOrderQRStatusBus,
  getOrderQRStatusFoodCourt,
} from "@/api/orders/orders.api";
import type {
  OrderDetailResponse,
  QRStatusResponse,
} from "@/api/orders/orders.types";

export const useOrderDetails = (orderId: string) => {
  return useQuery<OrderDetailResponse>({
    queryKey: ["order-details", orderId],
    queryFn: () => getOrderDetails(orderId),
    enabled: !!orderId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

export const useOrderQRStatus = (orderId: string, enabled: boolean = true) => {
  return useQuery<QRStatusResponse>({
    queryKey: ["order-qr-status", orderId],
    queryFn: () => getOrderQRStatusBus(orderId),
    enabled: !!orderId && enabled,
    refetchInterval: 10000, // Refetch every 5 seconds
    refetchIntervalInBackground: true,
    staleTime: 0, // Always consider stale for real-time updates
  });
};

export const useOrderQRStatusFoodCourt = (
  orderId: string,
  enabled: boolean = true
) => {
  return useQuery<QRStatusResponse>({
    queryKey: ["order-qr-status-food-court", orderId],
    queryFn: () => getOrderQRStatusFoodCourt(orderId),
    enabled: !!orderId && enabled,
    refetchInterval: 10000, // Refetch every 5 seconds
    refetchIntervalInBackground: true,
    staleTime: 0, // Always consider stale for real-time updates
  });
};
