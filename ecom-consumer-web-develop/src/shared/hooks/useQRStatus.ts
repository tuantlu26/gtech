import { useState, useEffect, useCallback, useRef } from "react";
import { getTimeUntilExpiry, isExpired } from "@/shared/utils/timeUtils";
import {
  useOrderQRStatus,
  useOrderQRStatusFoodCourt,
} from "@/features/booking/hooks/useOrderDetails";
export type QROrderType = "bus" | "food";
export type QRStatus = "active" | "expired" | "paid" | "failed" | "cancelled";

interface UseQRStatusOptions {
  orderId: string;
  orderType: QROrderType;
  expiresAt?: Date;
  enabled?: boolean;
  maxPollingDuration?: number; // default: 10 minutes
}

interface QRStatusResult {
  isExpired: boolean;
  timeRemaining: number; // seconds
  status: QRStatus;
  shouldPoll: boolean;
  isLoading: boolean;
  error: string | null;
  lastChecked: Date | null;
  // Manual actions
  checkNow: () => Promise<void>;
  stopPolling: () => void;
  startPolling: () => void;
}

/**
 * useQRStatus Hook
 *
 * Provides QR code status monitoring with:
 * - Real API polling for server-side validation
 * - Local countdown calculation as fallback
 * - Automatic stop when expired or paid
 * - Manual status checking
 * - Error handling with fallbacks
 */
export const useQRStatus = (options: UseQRStatusOptions): QRStatusResult => {
  const {
    orderId,
    orderType,
    expiresAt,
    enabled = true,
    maxPollingDuration = 10 * 60 * 1000, // 10 minutes
  } = options;

  // Use appropriate hook based on order type
  const {
    data: busOrderQRStatus,
    isLoading: isBusLoading,
    error: busError,
    refetch: refetchBus,
  } = useOrderQRStatus(orderId, enabled && orderType === "bus");

  const {
    data: foodOrderQRStatus,
    isLoading: isFoodLoading,
    error: foodError,
    refetch: refetchFood,
  } = useOrderQRStatusFoodCourt(orderId, enabled && orderType === "food");

  // Select the appropriate data based on order type
  const apiData = orderType === "bus" ? busOrderQRStatus : foodOrderQRStatus;
  const isApiLoading = orderType === "bus" ? isBusLoading : isFoodLoading;
  const apiError = orderType === "bus" ? busError : foodError;
  const refetchAPI = orderType === "bus" ? refetchBus : refetchFood;

  // State
  const [status, setStatus] = useState<QRStatus>("active");
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [shouldPoll, setShouldPoll] = useState<boolean>(enabled);

  // Refs for cleanup
  const pollingStartTime = useRef<number>(Date.now());

  // Calculate local expiry status as fallback
  const localIsExpired = expiresAt ? isExpired(expiresAt) : false;
  const localTimeRemaining = expiresAt ? getTimeUntilExpiry(expiresAt) : 0;

  // Use API data if available, otherwise fall back to local calculation
  const currentIsExpired = apiData?.isExpired ?? localIsExpired;
  const currentTimeRemaining =
    apiData?.remainingTimeSeconds ?? localTimeRemaining;

  // Update status based on API response or local calculation
  const updateStatus = useCallback(() => {
    let newStatus: QRStatus = "active";

    if (apiData) {
      // Use API response
      if (apiData.orderStatus === "paid") {
        newStatus = "paid";
      } else if (apiData.orderStatus === "failed") {
        newStatus = "failed";
      } else if (apiData.orderStatus === "cancelled") {
        newStatus = "cancelled";
      } else if (apiData.isExpired) {
        newStatus = "expired";
      } else {
        newStatus = "active";
      }
    } else {
      // Fallback to local calculation
      if (localIsExpired) {
        newStatus = "expired";
      }
    }

    const statusChanged = newStatus !== status;

    if (statusChanged) {
      setStatus(newStatus);
    }

    // Stop polling if expired or completed
    if (
      newStatus === "expired" ||
      newStatus === "paid" ||
      newStatus === "failed" ||
      newStatus === "cancelled"
    ) {
      setShouldPoll(false);
    }

    return newStatus;
  }, [apiData, localIsExpired, status, currentIsExpired]);

  // Manual status check
  const checkNow = useCallback(async () => {
    if (!enabled || isApiLoading) return;

    try {
      await refetchAPI();
      setLastChecked(new Date());
    } catch (err) {
      // Error is already handled by React Query
    }
  }, [enabled, isApiLoading, refetchAPI]);

  // Stop polling
  const stopPolling = useCallback(() => {
    setShouldPoll(false);
  }, []);

  // Start polling
  const startPolling = useCallback(() => {
    if (!enabled) return;

    // Check if max duration exceeded
    const elapsed = Date.now() - pollingStartTime.current;
    if (elapsed >= maxPollingDuration) {
      return;
    }

    setShouldPoll(true);
  }, [enabled, maxPollingDuration]);

  // Update status when API data changes
  useEffect(() => {
    updateStatus();
    if (apiData) {
      setLastChecked(new Date());
    }
  }, [apiData, updateStatus]);

  // Stop polling based on max duration
  useEffect(() => {
    if (!enabled || !shouldPoll) return;

    const remainingDuration =
      maxPollingDuration - (Date.now() - pollingStartTime.current);

    if (remainingDuration <= 0) {
      setShouldPoll(false);
      return;
    }

    const timeout = setTimeout(() => {
      setShouldPoll(false);
    }, remainingDuration);

    return () => clearTimeout(timeout);
  }, [enabled, shouldPoll, maxPollingDuration]);

  // Update status when local expiry changes (fallback)
  useEffect(() => {
    if (localIsExpired && status === "active" && !apiData) {
      updateStatus();
    }
  }, [localIsExpired, status, apiData, updateStatus]);

  return {
    isExpired: currentIsExpired,
    timeRemaining: currentTimeRemaining,
    status,
    shouldPoll,
    isLoading: isApiLoading,
    error: apiError?.message || null,
    lastChecked,
    checkNow,
    stopPolling,
    startPolling,
  };
};

// Export types for external use
export type { UseQRStatusOptions, QRStatusResult };
