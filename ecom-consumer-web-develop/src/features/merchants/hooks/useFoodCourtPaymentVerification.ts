import { useCallback, useEffect, useState } from "react";
import { useListOrder } from "@/features/merchants/hooks/useListOrder";
import type { FoodCourtOrder } from "@/features/merchants/api/orders.types";

export enum FoodCourtPaymentStatus {
  PENDING = "pending",
  PAID = "paid",
  FAILED = "failed",
  CANCELLED = "cancelled",
}

export enum FoodCourtOrderStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  READY = "ready",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}

interface FoodCourtPaymentVerificationState {
  isVerifying: boolean;
  isPaid: boolean;
  isManualCheck: boolean;
  error: string | null;
  paymentStatus: FoodCourtPaymentStatus;
  orderStatus: FoodCourtOrderStatus;
  shouldRedirect: boolean;
}

interface UseFoodCourtPaymentVerificationOptions {
  pollingInterval?: number; // in milliseconds
  maxPollingDuration?: number; // in milliseconds
  enableAutoPolling?: boolean;
}

export const useFoodCourtPaymentVerification = (
  orderId: string,
  options: UseFoodCourtPaymentVerificationOptions = {}
) => {
  const {
    pollingInterval = 5000, // 5 seconds
    maxPollingDuration = 600000, // 10 minutes
    enableAutoPolling = true,
  } = options;

  const [state, setState] = useState<FoodCourtPaymentVerificationState>({
    isVerifying: false,
    isPaid: false,
    isManualCheck: false,
    error: null,
    paymentStatus: FoodCourtPaymentStatus.PENDING,
    orderStatus: FoodCourtOrderStatus.PENDING,
    shouldRedirect: false,
  });

  const [pollingStartTime] = useState<number>(Date.now());
  const [isPollingActive, setIsPollingActive] =
    useState<boolean>(enableAutoPolling);

  // Query for order details with conditional polling
  const {
    data: orderResponse,
    isLoading,
    error,
    refetch,
  } = useListOrder(orderId ? [orderId] : [], {
    refetchInterval: isPollingActive ? pollingInterval : false,
    refetchIntervalInBackground: true,
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // Don't cache
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Get the first (and only) order from the response
  const orderDetails: FoodCourtOrder | undefined = orderResponse?.orders?.[0];

  // Update state when order details change
  useEffect(() => {
    if (orderDetails) {
      const paymentStatus =
        orderDetails.payment_status as FoodCourtPaymentStatus;
      const orderStatus = orderDetails.status as FoodCourtOrderStatus;
      const isPaid = paymentStatus === FoodCourtPaymentStatus.PAID;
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
      case FoodCourtPaymentStatus.PENDING:
        return "Đang xác minh";
      case FoodCourtPaymentStatus.PAID:
        return "Đã thanh toán";
      case FoodCourtPaymentStatus.FAILED:
        return "Thanh toán thất bại";
      case FoodCourtPaymentStatus.CANCELLED:
        return "Đã hủy";
      default:
        return "Đang xác minh";
    }
  }, [state.paymentStatus]);

  // Get payment status color
  const getPaymentStatusColor = useCallback(() => {
    switch (state.paymentStatus) {
      case FoodCourtPaymentStatus.PENDING:
        return "text-[#2D5BFF]";
      case FoodCourtPaymentStatus.PAID:
        return "text-green-600";
      case FoodCourtPaymentStatus.FAILED:
        return "text-red-600";
      case FoodCourtPaymentStatus.CANCELLED:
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
