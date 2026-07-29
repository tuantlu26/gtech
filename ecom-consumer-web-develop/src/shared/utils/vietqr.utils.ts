import type { VietQRPaymentResponse } from "@/api/merchants/orders.types";
import { convertBase64ToDataUri, downloadBase64Image } from "./base64.utils";

/**
 * Converts VietQR payment response to QR data format used by components
 * @param paymentResponse - VietQR payment response from API
 * @param amount - Order total amount
 * @returns QR data object for use in components
 */
export const convertVietQRResponseToQRData = (
  paymentResponse: VietQRPaymentResponse,
  amount: number
) => {
  return {
    accountNumber: paymentResponse.extraInfo2,
    accountName: paymentResponse.extraInfo1,
    bank: paymentResponse.extraInfo4,
    qrImage: convertBase64ToDataUri(paymentResponse.vietQRImage),
    content: paymentResponse.extraInfo3,
    amount: amount,
  };
};

/**
 * Downloads VietQR image with a descriptive filename
 * @param paymentResponse - VietQR payment response from API
 * @param orderNumber - Order number for filename (optional)
 */
export const downloadVietQRImage = (
  paymentResponse: VietQRPaymentResponse,
  orderNumber?: string
): void => {
  const filename = orderNumber
    ? `vietqr-${orderNumber}.png`
    : `vietqr-${paymentResponse.extraInfo3}.png`;

  downloadBase64Image(paymentResponse.vietQRImage, filename);
};

/**
 * Validates if a VietQR payment response is valid
 * @param paymentResponse - VietQR payment response to validate
 * @returns true if valid, false otherwise
 */
export const isValidVietQRResponse = (
  paymentResponse?: VietQRPaymentResponse
): boolean => {
  if (!paymentResponse) return false;

  return (
    paymentResponse.errorCode === "000" &&
    paymentResponse.errorDesc === "SUCCESS" &&
    !!paymentResponse.vietQRImage &&
    !!paymentResponse.extraInfo1 &&
    !!paymentResponse.extraInfo2 &&
    !!paymentResponse.extraInfo3 &&
    !!paymentResponse.extraInfo4
  );
};