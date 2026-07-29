/**
 * QR Code Expiration Utilities
 *
 * Provides utility functions for managing QR code expiration in the payment system.
 * QR codes expire 2 minutes after generation for security purposes.
 */

/**
 * Generate QR code expiration time (2 minutes from now)
 * @returns Date object representing when the QR code will expire
 */
export function generateQrExpirationTime(): Date {
  const now = new Date();
  return new Date(now.getTime() + 120 * 1000); // 2 minutes = 120 seconds * 1000 ms
}

/**
 * Check if QR code has expired
 * @param expirationTime - The expiration time to check against
 * @returns true if QR code has expired, false otherwise
 */
export function isQrCodeExpired(expirationTime?: Date): boolean {
  if (!expirationTime) {
    return false; // Backwards compatibility for orders without expiration
  }
  return new Date() > expirationTime;
}

/**
 * Get remaining time until QR code expires (in seconds)
 * @param expirationTime - The expiration time to calculate from
 * @returns Number of seconds remaining until expiration (0 if expired)
 */
export function getQrRemainingTime(expirationTime?: Date): number {
  if (!expirationTime) {
    return 0;
  }
  const remainingMs = expirationTime.getTime() - new Date().getTime();
  return Math.max(0, Math.floor(remainingMs / 1000));
}
