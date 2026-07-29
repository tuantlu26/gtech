import React from "react";
import { convertBase64ToDataUri, downloadBase64Image } from "@/shared/utils/base64.utils";
import type { VietQRPaymentResponse } from "@/api/merchants/orders.types";

interface VietQRDemoProps {
  base64Image: string;
  paymentResponse: VietQRPaymentResponse;
  totalAmount: number;
}

/**
 * Demo component to show how VietQR base64 image integration works
 * This component demonstrates the conversion and display of base64 VietQR images
 */
export const VietQRDemo: React.FC<VietQRDemoProps> = ({
  base64Image,
  paymentResponse,
  totalAmount,
}) => {
  // Convert base64 to data URI for display
  const qrImageSrc = convertBase64ToDataUri(base64Image);

  const handleDownload = () => {
    downloadBase64Image(base64Image, `vietqr-${paymentResponse.extraInfo3}.png`);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto">
      <h3 className="text-lg font-bold text-gray-900 mb-4">
        VietQR Payment Information
      </h3>

      {/* QR Code Display */}
      <div className="flex justify-center mb-4">
        <div className="border-4 border-blue-600 rounded-lg p-4 bg-white">
          <img
            src={qrImageSrc}
            alt="VietQR Code"
            className="w-48 h-48 object-contain"
          />
        </div>
      </div>

      {/* Payment Details */}
      <div className="space-y-3 mb-4">
        <div className="flex justify-between">
          <span className="text-gray-600">Bank:</span>
          <span className="font-semibold">{paymentResponse.extraInfo4}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Account Name:</span>
          <span className="font-semibold">{paymentResponse.extraInfo1}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Account Number:</span>
          <span className="font-semibold text-blue-600">{paymentResponse.extraInfo2}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Amount:</span>
          <span className="font-semibold text-green-600">
            {totalAmount.toLocaleString("vi-VN")} VND
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Content:</span>
          <span className="font-semibold">{paymentResponse.extraInfo3}</span>
        </div>
      </div>

      {/* Download Button */}
      <button
        onClick={handleDownload}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
      >
        Download QR Code
      </button>

      {/* Status */}
      <div className="mt-4 text-center">
        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${paymentResponse.errorCode === "000"
          ? "bg-green-100 text-green-800"
          : "bg-red-100 text-red-800"
          }`}>
          {paymentResponse.errorDesc}
        </span>
      </div>
    </div>
  );
};