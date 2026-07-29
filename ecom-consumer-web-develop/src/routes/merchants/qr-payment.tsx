import { useMemo, useCallback, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { VietQRPopup } from "@/components/merchants-order-confirmation";
import { CountdownTimer } from "@/shared/components/CountdownTimer";
import {
  convertVietQRResponseToQRData,
  downloadVietQRImage,
} from "@/shared/utils/vietqr.utils";
import { useFoodCourtPaymentVerification } from "@/features/merchants/hooks/useFoodCourtPaymentVerification";
import { useQRStatus } from "@/shared/hooks/useQRStatus";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { simpleCartActions } from "@/stores/simpleCartStore";

export const Route = createFileRoute("/merchants/qr-payment")({
  component: QRPaymentPage,
  validateSearch: (search: Record<string, unknown>) => ({
    qr: typeof search.qr === "string" ? search.qr : undefined,
    orderId: typeof search.orderId === "string" ? search.orderId : undefined,
  }),
});

function QRPaymentPage() {
  const navigate = useNavigate();

  // State to force QR expiry when countdown timer reaches zero
  const [isForceExpired, setIsForceExpired] = useState(false);

  // Get search params
  const { qr, orderId } = Route.useSearch();

  // Use payment verification hook to get order details
  const { orderDetails, isLoading, isPaid } = useFoodCourtPaymentVerification(
    orderId || "",
    {
      pollingInterval: 5000, // 5 seconds
      maxPollingDuration: 600000, // 10 minutes
      enableAutoPolling: true,
    }
  );

  // Get expiry date from order details or calculate default
  const expiryDate = useMemo(() => {
    if (orderDetails?.qr_code_expires_at) {
      return new Date(orderDetails.qr_code_expires_at);
    }
    // Default 10 minutes from now if no expiry date
    return new Date(Date.now() + 10 * 60 * 1000);
  }, [orderDetails?.qr_code_expires_at]);

  // Calculate maxPollingDuration based on actual expiry time
  const maxPollingDuration = useMemo(() => {
    if (orderDetails?.qr_code_expires_at) {
      const timeUntilExpiry =
        new Date(orderDetails.qr_code_expires_at).getTime() - Date.now();
      return Math.max(timeUntilExpiry, 30000); // At least 30 seconds
    }
    return 600000; // Default 10 minutes
  }, [orderDetails?.qr_code_expires_at]);

  // Use QR status tracking for food court orders
  const { isExpired: isQRExpired, status: qrStatus } = useQRStatus({
    orderId: orderId || "",
    orderType: "food",
    expiresAt: expiryDate,
    enabled: !!orderId,
    maxPollingDuration,
  });

  // Force expiry handler - set manual expiry when countdown reaches zero
  const handleForceExpiry = useCallback(() => {
    console.log("🔴 [DEBUG] Force QR expiry triggered");
    setIsForceExpired(true);
    // Navigate to check payment status when expired
    navigate({
      to: "/merchants/check-payment-status",
      search: { qr: qr ?? undefined, orderId: orderId ?? undefined },
    });
  }, [navigate, qr, orderId]);

  // Combined expiry status - either from API or force expired
  const isExpired =
    isQRExpired || isForceExpired || orderDetails?.is_qr_expired;
  const combinedQRStatus = isForceExpired ? "expired" : qrStatus;

  // Get VietQR data from order details
  const vietQRData = useMemo(() => {
    if (orderDetails?.payment_response_data) {
      return convertVietQRResponseToQRData(
        orderDetails.payment_response_data,
        orderDetails.total_amount || 0
      );
    }
    return null;
  }, [orderDetails?.payment_response_data, orderDetails?.total_amount]);

  // Calculate total amount
  const totalAmount = useMemo(() => {
    return orderDetails?.total_amount || 0;
  }, [orderDetails?.total_amount]);

  // Check if payment is paid (using string comparison for now to avoid TS issues)

  // Show loading state only for initial order fetch
  if (isLoading && !orderDetails) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner />
          <p className="mt-4 text-gray-600">Đang tải thông tin đơn hàng...</p>
        </div>
      </div>
    );
  }

  // Show expired QR message
  if (isExpired || combinedQRStatus === "expired") {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">
        <div className="bg-white rounded-xl border border-red-200 p-8 max-w-md mx-4">
          <div className="text-center">
            <div className="text-red-500 text-6xl mb-4">⏰</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Mã QR đã hết hạn
            </h2>
            <p className="text-gray-600 mb-4">
              Mã QR thanh toán đã hết hạn. Vui lòng chọn lại món để tiếp tục.
            </p>
            <div className="space-y-2">
              <button
                onClick={() =>
                  navigate({
                    to: "/merchants",
                    search: { qr: qr ?? undefined },
                  })
                }
                className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600"
              >
                Về trang chủ
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Don't render if no order details or VietQR data
  if (!orderDetails || !vietQRData || !orderDetails.payment_response_data) {
    return null;
  }

  if (isPaid) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">
        <div className="bg-white rounded-xl border p-8 max-w-md mx-4">
          <div className="text-center">
            <div className="text-green-500 text-6xl mb-4">✅</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Thanh toán thành công!
            </h2>
            <p className="text-gray-600 mb-4">
              Đơn hàng của bạn đã được xử lý thành công.
            </p>
            <div className="space-y-2">
              <button
                onClick={() => {
                  navigate({
                    to: "/merchants/orders",
                    search: { qr: qr ?? undefined },
                  });
                  simpleCartActions.clearCart();
                }}
                className="w-full bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600"
              >
                Xem đơn hàng
              </button>
              <button
                onClick={() => {
                  navigate({
                    to: "/merchants",
                    search: { qr: qr ?? undefined },
                  });
                  simpleCartActions.clearCart();
                }}
                className="w-full bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600"
              >
                Về trang chủ
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Create prefixed expiry text
  const expiryText = (
    <CountdownTimer
      expiresAt={expiryDate}
      onExpire={handleForceExpiry}
      warningThreshold={60}
      criticalThreshold={30}
      className="text-xs"
      disabled={isPaid}
      variant="prefixed"
    />
  );

  return (
    <div className="min-h-screen flex">
      <VietQRPopup
        totalPrice={totalAmount}
        show={true}
        onClose={() => {}}
        qrData={vietQRData}
        expiryText={expiryText}
        onDownloadQR={() => {
          if (orderDetails.payment_response_data) {
            downloadVietQRImage(
              orderDetails.payment_response_data,
              orderDetails.order_number || undefined
            );
          }
        }}
        onConfirmTransfer={() => {
          navigate({
            to: "/merchants/check-payment-status",
            search: {
              qr: qr ?? undefined,
              orderId: orderId ?? undefined,
            },
          });
        }}
      />
    </div>
  );
}
