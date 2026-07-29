import React from "react";
import { MobilePhoneIcon, AppIcon } from "./icons";
import { PaymentFailedModal } from "./molecules";
import { useTranslation } from "react-i18next";
import { useOrderQRStatus } from "../shared/hooks";
import type { Order } from "../routes/payment";
import { useNavigate } from "@tanstack/react-router";

export const PaymentInformation: React.FC<{ order: Order }> = ({ order }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  // Use the QR status hook to get real-time QR data
  const { data: qrStatus, isLoading: qrStatusLoading } = useOrderQRStatus(
    order.id
  );

  const convertBase64ToDataUri = (
    base64String: string,
    mimeType: string = "image/png"
  ): string => {
    if (!base64String) {
      return "";
    }

    const dataUri = `data:${mimeType};base64,${base64String}`;

    return dataUri;
  };

  const isQRExpired = qrStatus?.is_qr_expired || false;
  const qrRemainingTime =
    qrStatus?.qr_remaining_time_seconds ||
    order?.qr_remaining_time_seconds ||
    0;

  // Countdown timer state
  const [countdown, setCountdown] = React.useState(qrRemainingTime);
  const [showFailedModal, setShowFailedModal] = React.useState(false);

  // Update countdown every second
  React.useEffect(() => {
    if (countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  // Update countdown when qrRemainingTime changes
  React.useEffect(() => {
    setCountdown(qrRemainingTime);
  }, [qrRemainingTime]);

  // Show failed modal when countdown reaches 0
  React.useEffect(() => {
    if (countdown <= 0 && qrRemainingTime > 0) {
      setShowFailedModal(true);
    }
  }, [countdown, qrRemainingTime]);

  // Format countdown to MM:SS
  const formatCountdown = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  // Format reservation expires date to Vietnamese format
  const formatReservationExpires = (dateString: string) => {
    if (!dateString) return "N/A";

    try {
      const date = new Date(dateString);

      // Vietnamese day names
      const dayNames = [
        "Chủ nhật",
        "Thứ 2",
        "Thứ 3",
        "Thứ 4",
        "Thứ 5",
        "Thứ 6",
        "Thứ 7",
      ];

      // Format time as HH:MM
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");

      // Get day name
      const dayName = dayNames[date.getDay()];

      // Format date as DD/MM
      const day = date.getDate();
      const month = date.getMonth() + 1;

      return `${hours}:${minutes} ${dayName}, ${day}/${month}`;
    } catch {
      return "N/A";
    }
  };

  // Navigation handlers
  const handleGoHome = () => {
    setShowFailedModal(false);
    // Navigate to home page
    navigate({ to: "/booking" });
  };

  const handleGoBack = () => {
    setShowFailedModal(false);
    // Navigate back to previous page
    navigate({ to: "/booking" });
  };

  return (
    <>
      <div className="bg-white rounded-xl py-5 space-y-5">
        <h2 className="text-[32px] font-extrabold text-[#2D5BFF] text-center pb-5 border-b border-gray-200">
          {t("paymentInfo.title")}
        </h2>

        {/* QR Code Section */}
        <div className="py-5 px-10">
          <div className="py-4 px-6 border border-gray-200 rounded-xl space-y-3">
            {/* Expiry Notice */}
            <div className="bg-[#FEF5F5] rounded-lg p-2">
              <div className="text-[#FF3030] text-base">
                {t("paymentInfo.qrCodeWillExpire")}{" "}
                <span className="font-bold">
                  {formatReservationExpires(
                    order.external_response_data?.reservation_expires_at || ""
                  )}
                </span>
                {countdown > 0 && (
                  <span className="ml-2 text-sm font-bold">
                    ({formatCountdown(countdown)})
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-row items-center px-9 gap-4">
              {/* Left side - Instructions - Desktop: Left, Mobile: Top */}
              <div className="bg-[#EDF8FF] rounded-xl py-5 px-4 w-full space-y-7">
                <div className="text-[#181818] text-base font-bold text-center flex flex-col items-center gap-1.5">
                  <MobilePhoneIcon />
                  <span>{t("paymentInfo.openApp")}</span>
                </div>
                <div className="text-[#181818] text-base font-bold text-center flex flex-col items-center gap-2">
                  <AppIcon />
                  <span>{t("paymentInfo.scanQrCode")}</span>
                </div>
                <div className="text-[#181818] text-base font-bold text-center flex flex-col items-center gap-2">
                  <span className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm">
                    ✓
                  </span>
                  <span>{t("paymentInfo.waitForConfirmation")}</span>
                </div>
              </div>

              {/* Right side - QR Code */}
              <div className="flex justify-center rounded-xl p-3 border-4 border-[#2D5BFF]">
                <div className="size-[225px]">
                  {qrStatusLoading ? (
                    <div className="size-full flex items-center justify-center bg-gray-100 rounded">
                      <span className="text-gray-500">Loading QR...</span>
                    </div>
                  ) : isQRExpired || countdown <= 0 ? (
                    <div className="size-full flex items-center justify-center bg-red-50 rounded">
                      <span className="text-red-500 text-center">
                        QR Code Expired
                      </span>
                    </div>
                  ) : (
                    <img
                      className="size-full object-contain"
                      src={convertBase64ToDataUri(
                        order.payment_response_data?.vietQRImage || ""
                      )}
                      alt="Payment QR Code"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Details */}
        <div className="py-5 px-10">
          <div className="border border-gray-200 rounded-xl p-4 space-y-3">
            <div className="flex justify-between pb-3 border-b border-gray-200">
              <h3 className="font-bold text-[#FF7F37] text-lg text-left">
                {t("paymentInfo.cantScanQrCode")}
              </h3>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-[#181818] font-bold text-[18px]">
                {t("paymentInfo.bank")}
              </span>
              <span className="font-bold text-[18px] text-[#181818]">
                {order.payment_response_data?.extraInfo4 || "N/A"}
              </span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-[#181818] font-bold text-[18px]">
                {t("paymentInfo.accountNumber")}
              </span>
              <span className="font-bold text-[18px] text-[#181818]">
                {order.payment_response_data?.extraInfo2 || "N/A"}
              </span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-[#181818] font-bold text-[18px]">
                {t("paymentInfo.accountHolder")}
              </span>
              <span className="font-bold text-[18px] text-[#181818]">
                {order.payment_response_data?.extraInfo1 || "N/A"}
              </span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-[#181818] font-bold text-[18px]">
                {t("paymentInfo.totalAmount")}
              </span>
              <span className="font-bold text-[18px] text-[#181818]">
                {order.external_response_data?.total_amount || "N/A"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#181818] font-bold text-[18px]">
                {t("paymentInfo.content")}
              </span>
              <span className="font-bold text-[18px] text-[#181818]">
                {order.payment_response_data?.extraInfo3 || "N/A"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Failed Modal */}
      <PaymentFailedModal
        isOpen={showFailedModal}
        onGoHome={handleGoHome}
        onGoBack={handleGoBack}
      />
    </>
  );
};
