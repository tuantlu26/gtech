/**
 * QR Code Expiration Time Utilities
 *
 * Provides utilities for handling QR code expiration times, countdowns,
 * and time-based visual states.
 */

export type ExpiryWarningLevel = "normal" | "warning" | "critical" | "expired";

/**
 * Formats remaining seconds into MM:SS format
 * @param seconds - Total seconds remaining
 * @returns Formatted time string like "05:30" or "00:15"
 */
export const formatTimeRemaining = (seconds: number): string => {
  if (seconds <= 0) return "00:00";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
};

/**
 * Determines the warning level based on remaining seconds
 * @param seconds - Seconds remaining until expiration
 * @param warningThreshold - Warning threshold in seconds (default: 60)
 * @param criticalThreshold - Critical threshold in seconds (default: 30)
 * @returns Warning level for visual styling
 */
export const getExpiryWarningLevel = (
  seconds: number,
  warningThreshold: number = 60,
  criticalThreshold: number = 30
): ExpiryWarningLevel => {
  if (seconds <= 0) return "expired";
  if (seconds <= criticalThreshold) return "critical"; // Red, strong pulse
  if (seconds <= warningThreshold) return "warning"; // Orange, subtle pulse
  return "normal"; // Blue, normal
};

/**
 * Formats expiry date/time into user-friendly Vietnamese format
 * @param date - Expiry date
 * @returns Formatted string like "Mã sẽ hết hạn vào lúc 12:11 Thứ 3, 10/6"
 */
export const formatExpiryDateTime = (date: Date): string => {
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");

  const weekdays = [
    "Chủ nhật",
    "Thứ 2",
    "Thứ 3",
    "Thứ 4",
    "Thứ 5",
    "Thứ 6",
    "Thứ 7",
  ];

  const weekday = weekdays[date.getDay()];
  const day = date.getDate();
  const month = date.getMonth() + 1;

  return `Mã sẽ hết hạn vào lúc ${hours}:${minutes} ${weekday}, ${day}/${month}`;
};

/**
 * Calculates default expiry time from now
 * @param minutes - Minutes from now (default: 10)
 * @returns Date object for expiry time
 */
export const calculateDefaultExpiry = (minutes: number = 10): Date => {
  return new Date(Date.now() + minutes * 60 * 1000);
};

/**
 * Gets remaining seconds until expiry
 * @param expiryDate - Expiry date
 * @returns Seconds remaining (0 if expired)
 */
export const getTimeUntilExpiry = (expiryDate: Date): number => {
  const now = Date.now();
  const expiry = expiryDate.getTime();
  const remainingMs = expiry - now;

  return Math.max(0, Math.floor(remainingMs / 1000));
};

/**
 * Checks if a date/time has expired
 * @param expiryDate - Date to check
 * @returns True if expired
 */
export const isExpired = (expiryDate: Date): boolean => {
  return Date.now() >= expiryDate.getTime();
};

/**
 * Formats countdown for display (used in existing merchant code)
 * @param expiry - Expiry date string or Date object
 * @returns Formatted countdown string or "Đã hết hạn"
 */
export const formatCountdown = (expiry: string | Date | undefined): string => {
  if (!expiry) return "";

  const expiryDate = typeof expiry === "string" ? new Date(expiry) : expiry;
  const seconds = getTimeUntilExpiry(expiryDate);

  if (seconds <= 0) return "Đã hết hạn";

  return formatTimeRemaining(seconds);
};

/**
 * Gets CSS classes for countdown timer based on warning level
 * @param warningLevel - Current warning level
 * @returns Tailwind CSS classes string
 */
export const getCountdownClasses = (
  warningLevel: ExpiryWarningLevel
): string => {
  const baseClasses = "font-bold text-md";

  switch (warningLevel) {
    case "normal":
      return `${baseClasses} text-blue-600`;
    case "warning":
      return `${baseClasses} text-orange-500 animate-pulse`;
    case "critical":
      return `${baseClasses} text-red-500 animate-pulse`;
    case "expired":
      return `${baseClasses} text-gray-500`;
    default:
      return `${baseClasses} text-blue-600`;
  }
};

/**
 * Creates a countdown interval that calls callback every second
 * @param expiryDate - Target expiry date
 * @param onTick - Callback with remaining seconds
 * @param onExpire - Callback when expired
 * @returns Cleanup function to clear interval
 */
export const createCountdownInterval = (
  expiryDate: Date,
  onTick: (seconds: number) => void,
  onExpire: () => void
): (() => void) => {
  const updateCountdown = () => {
    const remainingSeconds = getTimeUntilExpiry(expiryDate);

    if (remainingSeconds <= 0) {
      onExpire();
      return false; // Stop interval
    }

    onTick(remainingSeconds);
    return true; // Continue interval
  };

  // Initial call
  if (!updateCountdown()) {
    return () => {}; // Already expired, no interval needed
  }

  const interval = setInterval(() => {
    if (!updateCountdown()) {
      clearInterval(interval);
    }
  }, 1000);

  // Return cleanup function
  return () => clearInterval(interval);
};
