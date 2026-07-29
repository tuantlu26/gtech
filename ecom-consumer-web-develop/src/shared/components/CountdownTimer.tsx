import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  getTimeUntilExpiry,
  formatTimeRemaining,
  getExpiryWarningLevel,
  getCountdownClasses,
  createCountdownInterval,
  type ExpiryWarningLevel,
} from "@/shared/utils/timeUtils";

interface CountdownTimerProps {
  expiresAt: Date;
  onExpire?: () => void;
  onTick?: (remainingSeconds: number) => void;
  warningThreshold?: number; // seconds, default: 60
  criticalThreshold?: number; // seconds, default: 30
  className?: string;
  disabled?: boolean; // For testing or when payment is completed
  variant?: "standalone" | "prefixed"; // "standalone" = "05:30", "prefixed" = "Mã sẽ hết hạn sau 05:30"
}

/**
 * CountdownTimer Component
 *
 * Displays a real-time countdown timer for QR code expiration with visual states:
 * - Normal: Blue text (>60s)
 * - Warning: Orange text with pulse (30-60s)
 * - Critical: Red text with strong pulse (<30s)
 * - Expired: Gray text with expiry message
 */
export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  expiresAt,
  onExpire,
  onTick,
  warningThreshold = 60,
  criticalThreshold = 30,
  className = "",
  disabled = false,
  variant = "standalone",
}) => {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    getTimeUntilExpiry(expiresAt)
  );

  const [hasExpired, setHasExpired] = useState<boolean>(false);

  // Memoized warning level calculation
  const warningLevel: ExpiryWarningLevel = useMemo(() => {
    if (disabled) return "normal";
    return getExpiryWarningLevel(
      remainingSeconds,
      warningThreshold,
      criticalThreshold
    );
  }, [remainingSeconds, disabled, warningThreshold, criticalThreshold]);

  // Memoized CSS classes
  const timerClasses = useMemo(() => {
    const baseClasses = getCountdownClasses(warningLevel);
    return `${baseClasses} ${className}`.trim();
  }, [warningLevel, className]);

  // Handle tick callback
  const handleTick = useCallback(
    (seconds: number) => {
      setRemainingSeconds(seconds);
      onTick?.(seconds);
    },
    [onTick]
  );

  // Handle expiration
  const handleExpire = useCallback(() => {
    if (hasExpired || disabled) return;

    setHasExpired(true);
    setRemainingSeconds(0);
    onExpire?.();
  }, [hasExpired, disabled, onExpire]);

  // Setup countdown interval
  useEffect(() => {
    if (disabled) return;

    const cleanup = createCountdownInterval(
      expiresAt,
      handleTick,
      handleExpire
    );

    return cleanup;
  }, [expiresAt, handleTick, handleExpire, disabled]);

  // Handle disabled state
  useEffect(() => {
    if (disabled) {
      setRemainingSeconds(getTimeUntilExpiry(expiresAt));
      setHasExpired(false);
    }
  }, [disabled, expiresAt]);

  // Get display text based on state and variant
  const getDisplayText = (): string => {
    const timeText =
      disabled || warningLevel === "expired"
        ? warningLevel === "expired"
          ? "đã hết hạn"
          : formatTimeRemaining(remainingSeconds)
        : formatTimeRemaining(remainingSeconds);

    if (variant === "prefixed") {
      return `Mã sẽ hết hạn sau ${timeText}`;
    }

    return timeText === "đã hết hạn" ? "Đã hết hạn" : timeText;
  };

  return (
    <span className={`tabular-nums ${timerClasses}`}>{getDisplayText()}</span>
  );
};

// Export types for external use
export type { CountdownTimerProps, ExpiryWarningLevel };
