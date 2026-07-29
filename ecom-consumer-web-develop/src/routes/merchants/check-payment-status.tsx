import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  DocumentArrowDownIcon,
  HomeIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";
import NoScanInfoSection from "@/components/merchants-order-confirmation/NoScanInfoSection";
import { CountdownTimer } from "@/shared/components/CountdownTimer";
import { formatPrice } from "@/lib/utils";
import { useMemo, useState, useCallback } from "react";
import { VietQRSteps } from "@/components/merchants-order-confirmation/VietQRPopup";
import { simpleCartActions } from "@/stores/simpleCartStore";
import {
  convertVietQRResponseToQRData,
  downloadVietQRImage,
} from "@/shared/utils/vietqr.utils";
import { DotLoader } from "@/components/DotLoader";
import { useFoodCourtPaymentVerification } from "@/features/merchants/hooks/useFoodCourtPaymentVerification";
import { useQRStatus } from "@/shared/hooks/useQRStatus";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";

export const Route = createFileRoute("/merchants/check-payment-status")({
  component: CheckPaymentStatusPage,
  validateSearch: (search: Record<string, unknown>) => ({
    qr: typeof search.qr === "string" ? search.qr : undefined,
    orderId: typeof search.orderId === "string" ? search.orderId : undefined,
  }),
});

function CheckPaymentStatusPage() {
  const navigate = useNavigate();

  // State to force QR expiry when countdown timer reaches zero
  const [isForceExpired, setIsForceExpired] = useState(false);

  // Extract qr and orderId params from search
  const { qr, orderId } = Route.useSearch();

  // Use payment verification hook to get order details
  const { orderDetails, checkPaymentStatus, isLoading, isPaid } =
    useFoodCourtPaymentVerification(orderId || "", {
      pollingInterval: 5000, // 5 seconds
      maxPollingDuration: 600000, // 10 minutes
      enableAutoPolling: true,
    });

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
  }, []);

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

  // Calculate total amount from order details
  const totalAmount = useMemo(() => {
    return orderDetails?.total_amount || 0;
  }, [orderDetails?.total_amount]);

  // Check if payment is paid (using string comparison for now to avoid TS issues)
  const isExpiredStatus = combinedQRStatus === ("expired" as any);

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
  if (isExpired) {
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

  // Show payment success message if paid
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

  // Don't render if no order details or VietQR data
  if (!orderDetails || !vietQRData || !orderDetails.payment_response_data) {
    return null;
  }

  // Manual check payment status
  const handleCheckPaymentStatus = () => {
    checkPaymentStatus();
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8] pb-28 flex flex-col">
      {/* Verifying Payment Section */}
      <div className="bg-[#2D5BFF] flex flex-col items-center py-6 px-4">
        <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-3">
          {isPaid ? (
            <CheckCircleIcon className="w-8 h-8 text-green-500" />
          ) : (
            <DotLoader />
          )}
        </div>
        <div className="text-white text-lg font-bold mb-1">
          {isPaid ? "Thanh toán thành công" : "Đang xác minh thanh toán"}
        </div>
        <div className="text-white text-sm text-center opacity-80">
          {isPaid
            ? "Đơn hàng đã được xử lý thành công"
            : "Nếu chưa chuyển khoản, bạn vui lòng làm theo Hướng dẫn thanh toán để hoàn tất giao dịch"}
        </div>
      </div>

      {/* Payment Info Card */}
      <div className="bg-white rounded-xl border border-[#EDEDED] mx-4 mt-2 p-4 flex flex-col gap-2">
        <div className="text-base font-bold text-[#181818] mb-2">
          Thông tin thanh toán
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-[#5C5C5C]">Trạng thái</span>
          <span
            className={`font-bold ${
              isPaid
                ? "text-green-500"
                : isExpiredStatus
                  ? "text-red-500"
                  : "text-[#2D5BFF]"
            }`}
          >
            {isPaid
              ? "Đã thanh toán"
              : isExpiredStatus
                ? "Đã hết hạn"
                : "Đang xác minh"}
          </span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-[#5C5C5C]">Phương thức thanh toán</span>
          <span className="text-[#181818] font-semibold">
            Chuyển khoản Online
          </span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-[#5C5C5C]">Tổng tiền</span>
          <span className="text-[#181818] font-bold">
            {formatPrice(totalAmount)}đ
          </span>
        </div>

        {/* Manual check button */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <button
            onClick={handleCheckPaymentStatus}
            disabled={isPaid || isExpiredStatus}
            className="w-full bg-[#2D5BFF] text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Kiểm tra thanh toán
          </button>
        </div>
      </div>

      {/* Orange warning */}
      <div className="bg-[#FFF0D6] border border-[#FF7F37] rounded-xl mx-4 mt-3 p-3 flex items-start gap-2 text-[#5C5C5C] text-xs">
        <span className="mt-0.5">
          <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
            <circle cx="8" cy="8" r="8" fill="#FF7F37" />
            <path
              d="M8 4.667V8.667"
              stroke="#fff"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="8" cy="11.333" r="0.667" fill="#fff" />
          </svg>
        </span>
        <span>
          Nếu giao dịch chưa được xác minh trong vòng 5 phút sau khi chuyển
          khoản, vui lòng liên hệ{" "}
          <span className="font-bold text-[#2D5BFF]">190088888</span> để được xử
          lý kịp thời.
        </span>
      </div>

      {/* VietQR Section (reuse UI) */}
      <div className="bg-white rounded-2xl shadow-xl p-0 flex flex-col relative w-auto mx-auto mt-4">
        <div className="pt-6 px-6 text-center">
          <h2 className="text-[18px] font-bold text-[#181818] leading-tight">
            Thanh toán Online
          </h2>
          <div className="mt-2 text-center">
            <span className="inline-block rounded bg-[#FEF5F5] text-xs text-[#FF3030] font-normal px-3 py-1">
              <CountdownTimer
                expiresAt={expiryDate}
                onExpire={handleForceExpiry}
                warningThreshold={60}
                criticalThreshold={30}
                className=""
                disabled={isPaid}
                variant="prefixed"
              />
            </span>
          </div>
        </div>
        <div className="flex flex-row gap-4 mt-4 px-6 justify-center">
          {/* Steps */}
          <VietQRSteps className="py-2 px-4 w-[160px]" />
          {/* QR + Logo */}
          <div className="flex flex-col items-center justify-center bg-white border-4 border-[#2D5BFF] rounded-xl shadow w-full h-[240px] relative p-4">
            <img
              src={vietQRData.qrImage}
              alt="VietQR"
              className="w-full h-full object-contain rounded-lg bg-gray-100"
            />
          </div>
        </div>
        {/* Download Button (secondary) */}
        <div className="flex justify-center mt-4 px-6">
          <button
            className="w-full flex cursor-pointer items-center justify-center gap-2 bg-[#ECF0FF] text-[#2D5BFF] font-extrabold rounded-xl py-3 text-base shadow-sm hover:bg-[#ECF0FF] focus:outline-none focus:ring-2 focus:ring-[#2D5BFF] transition-colors"
            onClick={() => {
              if (orderDetails.payment_response_data) {
                downloadVietQRImage(
                  orderDetails.payment_response_data,
                  orderDetails.order_number || undefined
                );
              }
            }}
            aria-label="Lưu mã QR về máy"
            type="button"
          >
            <DocumentArrowDownIcon className="w-5 h-5 text-[#2D5BFF]" />
            Lưu mã QR về máy
          </button>
        </div>
        {/* Info Card - NoScanInfoSection */}
        <div className="mt-4 mb-6 px-6">
          <NoScanInfoSection
            bank={vietQRData.bank}
            accountNumber={vietQRData.accountNumber}
            accountName={vietQRData.accountName}
            amount={totalAmount}
            content={vietQRData.content}
            onCopyAccount={() => {}}
            onCopyAmount={() => {}}
            onCopyContent={() => {}}
          />
        </div>
      </div>
      {/* Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/90 rounded-t-2xl shadow-[0_0_20px_0_rgba(132,132,132,0.2)] px-4 py-4 flex gap-3 z-50">
        <button
          className="flex-1 flex items-center justify-center gap-2 bg-white border border-[#2D5BFF] text-[#2D5BFF] font-extrabold rounded-xl py-3 px-2 shadow-sm hover:bg-[#ECF0FF] focus:outline-none focus:ring-2 focus:ring-[#2D5BFF] transition-colors"
          onClick={() => {
            navigate({
              to: "/merchants/orders",
              search: { qr: qr ?? undefined },
            });
            simpleCartActions.clearCart();
          }}
          aria-label="Đơn hàng"
          type="button"
        >
          <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
            <path
              d="M4.167 6.667A2.5 2.5 0 0 1 6.667 4.167h6.666a2.5 2.5 0 0 1 2.5 2.5v8.333a2.5 2.5 0 0 1-2.5 2.5H6.667a2.5 2.5 0 0 1-2.5-2.5V6.667Z"
              stroke="#2D5BFF"
              strokeWidth="1.5"
            />
            <path
              d="M7.5 9.167h5M7.5 12.5h2.5"
              stroke="#2D5BFF"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          Đơn hàng
        </button>
        <button
          className="flex-1 flex items-center justify-center gap-2 bg-[#2D5BFF] text-white font-extrabold rounded-xl py-3 px-2 shadow-sm hover:bg-[#1e40af] focus:outline-none focus:ring-2 focus:ring-[#2D5BFF] transition-colors"
          onClick={() => {
            navigate({ to: "/merchants", search: { qr: qr ?? undefined } });
            simpleCartActions.clearCart();
          }}
          aria-label="Về trang chủ"
          type="button"
        >
          <HomeIcon className="w-5 h-5 text-white" />
          Về trang chủ
        </button>
      </div>
    </div>
  );
}
