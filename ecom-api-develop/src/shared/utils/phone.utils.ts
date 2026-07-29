import { formatPhoneNumberE164 } from '../decorators/is-valid-phone-number.decorator';

/**
 * Normalizes a phone number to E.164 format with country code
 * @param phoneNumber - The raw phone number input
 * @returns Normalized phone number in E.164 format, or original if normalization fails
 */
export function normalizePhoneNumber(phoneNumber: string): string {
  if (!phoneNumber) {
    return phoneNumber;
  }

  const normalized = formatPhoneNumberE164(phoneNumber);
  return normalized || phoneNumber;
}

/**
 * Validates and normalizes a phone number for database storage
 * @param phoneNumber - The raw phone number input
 * @returns Normalized phone number ready for database storage
 */
export function preparePhoneNumberForStorage(phoneNumber: string): string {
  return normalizePhoneNumber(phoneNumber);
}
