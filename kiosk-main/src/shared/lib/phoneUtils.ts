import { parsePhoneNumber, AsYouType, type CountryCode } from 'libphonenumber-js';

/**
 * Format a phone number for display
 * @param phoneNumber - Raw phone number string
 * @param defaultCountry - Default country code (default: 'VN' for Vietnam)
 * @returns Formatted phone number string
 */
export const formatPhoneNumber = (
  phoneNumber: string,
  defaultCountry: CountryCode = 'VN'
): string => {
  try {
    const phone = parsePhoneNumber(phoneNumber, defaultCountry);
    if (phone && phone.isValid()) {
      return phone.formatNational();
    }
    return phoneNumber; // Return original if parsing fails
  } catch {
    return phoneNumber; // Return original if parsing fails
  }
};

/**
 * Format a phone number for international display
 * @param phoneNumber - Raw phone number string
 * @param defaultCountry - Default country code (default: 'VN' for Vietnam)
 * @returns Internationally formatted phone number string
 */
export const formatPhoneNumberInternational = (
  phoneNumber: string,
  defaultCountry: CountryCode = 'VN'
): string => {
  try {
    const phone = parsePhoneNumber(phoneNumber, defaultCountry);
    if (phone && phone.isValid()) {
      return phone.formatInternational();
    }
    return phoneNumber;
  } catch {
    return phoneNumber;
  }
};

/**
 * Validate if a phone number is valid
 * @param phoneNumber - Raw phone number string
 * @param defaultCountry - Default country code (default: 'VN' for Vietnam)
 * @returns Boolean indicating if the phone number is valid
 */
export const isValidPhoneNumber = (
  phoneNumber: string,
  defaultCountry: CountryCode = 'VN'
): boolean => {
  try {
    const phone = parsePhoneNumber(phoneNumber, defaultCountry);
    return phone ? phone.isValid() : false;
  } catch {
    return false;
  }
};

/**
 * Format phone number as you type (for input fields)
 * @param value - Current input value
 * @param defaultCountry - Default country code (default: 'VN' for Vietnam)
 * @returns Formatted string
 */
export const formatPhoneAsYouType = (
  value: string,
  defaultCountry: CountryCode = 'VN'
): string => {
  const formatter = new AsYouType(defaultCountry);
  return formatter.input(value);
};