import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { getOrderDetails } from "@/api/orders/orders.api";
import type { OrderDetailResponse } from "@/api/orders/orders.types";

export enum PaymentStatus {
  PENDING = "pending",
  PAID = "paid",
  FAILED = "failed",
  CANCELLED = "cancelled",
}

export enum OrderStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled",
}

interface PaymentVerificationState {
  isVerifying: boolean;
  isPaid: boolean;
  isManualCheck: boolean;
  error: string | null;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  shouldRedirect: boolean;
}

interface UsePaymentVerificationOptions {
  pollingInterval?: number; // in milliseconds
  maxPollingDuration?: number; // in milliseconds
  enableAutoPolling?: boolean;
}

export const usePaymentVerification = (
  orderId: string,
  options: UsePaymentVerificationOptions = {}
) => {
  const {
    pollingInterval = 5000, // 5 seconds
    maxPollingDuration = 600000, // 10 minutes
    enableAutoPolling = true,
  } = options;

  const [state, setState] = useState<PaymentVerificationState>({
    isVerifying: false,
    isPaid: false,
    isManualCheck: false,
    error: null,
    paymentStatus: PaymentStatus.PENDING,
    orderStatus: OrderStatus.PENDING,
    shouldRedirect: false,
  });

  const [pollingStartTime] = useState<number>(Date.now());
  const [isPollingActive, setIsPollingActive] =
    useState<boolean>(enableAutoPolling);

  // Query for order details with conditional polling
  const {
    data: orderDetails,
    isLoading,
    error,
    refetch,
  } = useQuery<OrderDetailResponse>({
    queryKey: ["order-details", orderId],
    queryFn: () => getOrderDetails(orderId),
    enabled: !!orderId,
    refetchInterval: isPollingActive ? pollingInterval : false,
    refetchIntervalInBackground: true,
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // Don't cache
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Update state when order details change
  useEffect(() => {
    if (orderDetails) {
      const paymentStatus = orderDetails.payment_status as PaymentStatus;
      const orderStatus = orderDetails.status as OrderStatus;
      const isPaid = paymentStatus === PaymentStatus.PAID;
      const shouldRedirect = isPaid; // Redirect as soon as payment is confirmed

      setState((prevState) => ({
        ...prevState,
        paymentStatus,
        orderStatus,
        isPaid,
        shouldRedirect,
        error: null,
        isVerifying: false,
      }));

      // Stop polling if payment is confirmed
      if (isPaid) {
        setIsPollingActive(false);
      }
    }
  }, [orderDetails, orderId]);

  // Handle errors
  useEffect(() => {
    if (error) {
      setState((prevState) => ({
        ...prevState,
        error: error.message || "Không thể kiểm tra trạng thái thanh toán",
        isVerifying: false,
      }));
    }
  }, [error]);

  // Stop polling after max duration
  useEffect(() => {
    if (enableAutoPolling && isPollingActive) {
      const timer = setTimeout(() => {
        setIsPollingActive(false);
        setState((prevState) => ({
          ...prevState,
          error:
            "Hết thời gian kiểm tra thanh toán tự động. Vui lòng kiểm tra thủ công.",
          isVerifying: false,
        }));
      }, maxPollingDuration);

      return () => {
        clearTimeout(timer);
      };
    }
  }, [enableAutoPolling, maxPollingDuration, isPollingActive]);

  // Manual payment check
  const checkPaymentStatus = useCallback(async () => {
    setState((prevState) => ({
      ...prevState,
      isVerifying: true,
      isManualCheck: true,
      error: null,
    }));

    try {
      await refetch();
    } catch (err) {
      console.error("❌ [DEBUG] Manual payment check failed:", err);
      setState((prevState) => ({
        ...prevState,
        error: "Không thể kiểm tra trạng thái thanh toán",
        isVerifying: false,
      }));
    }
  }, [refetch]);

  // Stop auto polling
  const stopPolling = useCallback(() => {
    setIsPollingActive(false);
  }, []);

  // Start auto polling
  const startPolling = useCallback(() => {
    if (Date.now() - pollingStartTime < maxPollingDuration) {
      setIsPollingActive(true);
    }
  }, [pollingStartTime, maxPollingDuration]);

  // Get user-friendly payment status text
  const getPaymentStatusText = useCallback(() => {
    switch (state.paymentStatus) {
      case PaymentStatus.PENDING:
        return "Đang xác minh";
      case PaymentStatus.PAID:
        return "Đã thanh toán";
      case PaymentStatus.FAILED:
        return "Thanh toán thất bại";
      case PaymentStatus.CANCELLED:
        return "Đã hủy";
      default:
        return "Đang xác minh";
    }
  }, [state.paymentStatus]);

  // Get payment status color
  const getPaymentStatusColor = useCallback(() => {
    switch (state.paymentStatus) {
      case PaymentStatus.PENDING:
        return "text-[#2D5BFF]";
      case PaymentStatus.PAID:
        return "text-green-600";
      case PaymentStatus.FAILED:
        return "text-red-600";
      case PaymentStatus.CANCELLED:
        return "text-gray-600";
      default:
        return "text-[#2D5BFF]";
    }
  }, [state.paymentStatus]);

  return {
    orderDetails,
    isLoading: isLoading || state.isVerifying,
    error: state.error,
    isVerifying: state.isVerifying,
    isPaid: state.isPaid,
    shouldRedirect: state.shouldRedirect,
    paymentStatus: state.paymentStatus,
    orderStatus: state.orderStatus,
    isPollingActive,
    checkPaymentStatus,
    stopPolling,
    startPolling,
    getPaymentStatusText,
    getPaymentStatusColor,
  };
};
