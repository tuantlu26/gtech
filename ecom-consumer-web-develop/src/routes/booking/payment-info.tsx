import {
  createFileRoute,
  Link,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
// import { z } from "zod"; // Temporarily disabled for testing
import { useSelectedTripsStore } from "@/stores/selectedTripsStore";
import { useContactFormStore } from "@/stores/contactFormStore";
import { PriceSummary } from "@/features/booking/components";
import { TicketQRBox } from "@/components/ticket/TicketQRBox";
import { VietQRPopup } from "@/components/merchants-order-confirmation/VietQRPopup";
import { CountdownTimer } from "@/shared/components/CountdownTimer";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import { useMemo, useEffect, useCallback, useState } from "react";
import {
  convertVietQRResponseToQRData,
  downloadVietQRImage,
} from "@/shared/utils/vietqr.utils";
import { usePaymentVerification } from "@/features/booking/hooks/usePaymentVerification";
import { useQRStatus } from "@/shared/hooks/useQRStatus";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";

// Temporarily disabled validation schema for testing
// const paymentInfoSearchSchema = z.object({
//   customerName: z.string().default(""),
//   customerPhone: z.string().default(""),
//   customerEmail: z.string().optional(),
//   numTickets: z.coerce.number().min(1).default(1),
//   orderId: z.string().default(""),
// });

export const Route = createFileRoute("/booking/payment-info")({
  // validateSearch: paymentInfoSearchSchema, // Temporarily disabled for testing
  component: PaymentInfoPage,
});

function PaymentInfoPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const router = useRouter();

  // Parse search params - handle raw params since validation is disabled

  const { getTotalPrice } = useSelectedTripsStore();
  const { clearFormData } = useContactFormStore();

  // State to force QR expiry when countdown timer reaches zero
  const [isForceExpired, setIsForceExpired] = useState(false);

  const safeSearch = {
    orderId: String((search as any).orderId || ""),
    customerName: String((search as any).customerName || ""),
    customerPhone: String((search as any).customerPhone || ""),
    customerEmail: String((search as any).customerEmail || ""),
    numTickets: Number((search as any).numTickets) || 1,
  };

  // Validate required fields and redirect if missing (delayed to allow data to load)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (
        !safeSearch.orderId ||
        !safeSearch.customerName ||
        !safeSearch.customerPhone
      ) {
        // Redirect back to search or home page
        navigate({ to: "/booking/search" });
        return;
      }
    }, 100); // Small delay to allow data to settle

    return () => clearTimeout(timer);
  }, [safeSearch, navigate]);

  const numTickets = Number(safeSearch.numTickets) || 1;
  const totalPrice = getTotalPrice() * numTickets;

  // Use payment verification hook to get order details and check payment status
  const { orderDetails, isPaid, shouldRedirect, isPollingActive, isLoading } =
    usePaymentVerification(safeSearch.orderId, {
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

  // Use QR status tracking for bus orders
  const {
    isExpired: isQRExpired,
    timeRemaining,
    status: qrStatus,
    checkNow: checkQRStatus,
  } = useQRStatus({
    orderId: safeSearch.orderId,
    orderType: "bus",
    expiresAt: expiryDate,
    enabled: !!safeSearch.orderId,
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

  // Handle QR expiration
  const handleQRExpiry = useCallback(() => {
    router.history.back();
    router.history.back();

    // Note: Navigation handled by payment verification hook or user action
  }, [safeSearch.orderId, qrStatus, isQRExpired, timeRemaining]);

  // Add automatic redirect when payment is confirmed
  useEffect(() => {
    if (shouldRedirect) {
      // Clear form data when payment is confirmed
      clearFormData();

      // Navigate to success page
      const timer = setTimeout(() => {
        navigate({
          to: "/payment-success",
          search: { orderId: safeSearch.orderId },
        });
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [shouldRedirect, isPaid, safeSearch.orderId, clearFormData, navigate]);

  // Get VietQR data from order details or show error
  const bankInfo = useMemo(() => {
    if (orderDetails?.payment_response_data) {
      return convertVietQRResponseToQRData(
        orderDetails.payment_response_data,
        totalPrice
      );
    }

    return null;
  }, [orderDetails?.payment_response_data, totalPrice]);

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

  // Handle case when payment is already confirmed
  if (isPaid && shouldRedirect) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">
        <div className="bg-white rounded-xl border p-8 max-w-md mx-4">
          <div className="text-center">
            <div className="text-green-500 text-6xl mb-4">✅</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Thanh toán thành công!
            </h2>
            <p className="text-gray-600 mb-4">
              Đang chuyển hướng đến trang vé của bạn...
            </p>
            {/* <button
              onClick={() =>
                navigate({
                  to: "/payment-success",
                  search: { orderId: safeSearch.orderId },
                })
              }
              className="w-full bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600"
            >
              Xem vé ngay
            </button> */}
          </div>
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
              Mã QR thanh toán đã hết hạn. Vui lòng chọn chuyến đi của bạn để
              tiếp tục.
            </p>
            <div className="space-y-2">
              <button
                onClick={() => handleQRExpiry()}
                className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600"
              >
                Quay lại
              </button>
              <button
                onClick={() => navigate({ to: "/" })}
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
  if (!orderDetails || !bankInfo || !orderDetails.payment_response_data) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">
        <div className="bg-white rounded-xl border border-red-200 p-8 max-w-md mx-4">
          <div className="text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Lỗi thanh toán
            </h2>
            <p className="text-gray-600 mb-4">
              Không thể tạo mã QR thanh toán. Vui lòng thử lại hoặc liên hệ hỗ
              trợ.
            </p>
            <div className="space-y-2">
              <button
                onClick={() => router.history.back()}
                className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600"
              >
                Quay lại
              </button>
              <button
                onClick={() => navigate({ to: "/" })}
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

  // Download QR handler - only for real data
  const handleDownloadQR = () => {
    if (orderDetails.payment_response_data) {
      downloadVietQRImage(
        orderDetails.payment_response_data,
        `booking-${safeSearch.orderId}`
      );
    } else {
      console.error(
        "❌ [DEBUG] Booking Payment - Cannot download: No VietQR data available"
      );
    }
  };

  // Confirm transfer handler with debugging
  const handleConfirmTransfer = () => {
    // If payment is already confirmed, go directly to success page
    if (isPaid && shouldRedirect) {
      clearFormData();
      navigate({
        to: "/payment-success",
        search: { orderId: safeSearch.orderId },
      });
      return;
    }

    // Manually check QR status before navigation
    checkQRStatus();

    // Clear form data when completing payment
    clearFormData();

    navigate({
      to: "/booking/payment-verification",
      search: { orderId: safeSearch.orderId },
    });
  };

  // Get button title based on payment status
  const getButtonTitle = () => {
    if (isPaid) {
      return "Xem vé ngay";
    }
    if (isPollingActive) {
      return "Tôi đã chuyển khoản";
    }
    return "Tôi đã chuyển khoản";
  };

  const handleBackDetailTicket = () => {
    router.history.back();
  };

  const handleBackToSearch = () => {
    router.history.back();
    router.history.back();
  };

  return (
    <div className="min-h-screen bg-[#F4F6FB]">
      <div className="w-full px-4 py-6 space-y-3 mx-auto max-w-[1200px]">
        <nav className="text-sm text-[#8A8A8A] hidden lg:flex gap-2 items-center">
          <Link to="/">Trang chủ</Link>
          <ChevronRightIcon className="text-gray-400 size-4" />
          <button
            className="cursor-pointer"
            type="button"
            onClick={handleBackToSearch}
          >
            Tìm chuyến
          </button>
          <ChevronRightIcon className="text-gray-400 size-4" />
          <button
            type="button"
            onClick={handleBackDetailTicket}
            className="cursor-pointer"
          >
            Chi tiết vé
          </button>
          <ChevronRightIcon className="text-gray-400 size-4" />
          <span className="text-[#181818] font-semibold">Thanh toán</span>
        </nav>
        <h1 className="text-3xl font-extrabold text-[#181818]">Thanh toán</h1>
      </div>

      {/* Desktop Layout */}
      <div className="hidden lg:flex w-full max-w-[1200px] mx-auto flex-col lg:flex-row gap-8 px-4 pb-8">
        {/* Left: QR Section */}
        <div className="flex-1 w-full lg:w-auto">
          <div className="space-y-4">
            <TicketQRBox
              expiryText={
                <CountdownTimer
                  expiresAt={expiryDate}
                  onExpire={handleForceExpiry}
                  warningThreshold={60}
                  criticalThreshold={30}
                  className="mb-2"
                  disabled={isPaid || combinedQRStatus === "paid"}
                  variant="prefixed"
                />
              }
              qrImage={bankInfo.qrImage}
              bank={bankInfo.bank}
              accountNumber={bankInfo.accountNumber}
              accountName={bankInfo.accountName}
              amount={totalPrice}
              content={bankInfo.content}
              onDownloadQR={handleDownloadQR}
            />
          </div>
        </div>

        {/* Right: PriceSummary */}
        <div className="w-full lg:w-[360px] lg:sticky lg:top-8">
          <PriceSummary
            onPayment={handleConfirmTransfer}
            isSubmitting={false}
            numTickets={numTickets}
            buttonTitle={getButtonTitle()}
          />
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="flex min-h-screen lg:hidden">
        <VietQRPopup
          show={true}
          onClose={() => {}}
          qrData={bankInfo}
          onDownloadQR={handleDownloadQR}
          onConfirmTransfer={handleConfirmTransfer}
          totalPrice={totalPrice}
          expiryText={
            <CountdownTimer
              expiresAt={expiryDate}
              warningThreshold={60}
              criticalThreshold={30}
              className=""
              disabled={isPaid || combinedQRStatus === "paid"}
              variant="prefixed"
            />
          }
          bgColor="bg-[#FF7F37]"
          buttonTitle={getButtonTitle()}
        />
      </div>
    </div>
  );
}
