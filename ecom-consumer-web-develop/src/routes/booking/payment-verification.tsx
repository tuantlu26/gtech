import {
  createFileRoute,
  Link,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { TicketQRBox } from "@/components/ticket/TicketQRBox";
import { PriceSummary } from "@/features/booking/components";
import { BusInfoCard } from "@/features/booking/components";
import { usePaymentVerification } from "@/features/booking/hooks/usePaymentVerification";
import { useSelectedTripsStore } from "@/stores/selectedTripsStore";
import { VietQRPopup } from "@/components/merchants-order-confirmation/VietQRPopup";
import { PaymentVerificationStatus } from "@/components/payment/PaymentVerificationStatus";
import { useEffect, useMemo, useCallback, useState } from "react";
import z from "zod";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import {
  convertVietQRResponseToQRData,
  downloadVietQRImage,
} from "@/shared/utils/vietqr.utils";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { useQRStatus } from "@/shared/hooks/useQRStatus";
import { CountdownTimer } from "@/shared/components/CountdownTimer";

// Header + breadcrumb
function PaymentHeader() {
  const router = useRouter();

  const handleBackToSearch = () => {
    for (let i = 0; i < 3; i++) {
      router.history.back();
    }
  };

  return (
    <div className="w-full px-4 pt-8 pb-6 mx-auto max-w-7xl">
      <nav className="text-sm text-[#8A8A8A] mb-2 gap-2 items-center hidden lg:flex">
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
        <span>Chi tiết vé</span>
        <ChevronRightIcon className="text-gray-400 size-4" />
        <span className="text-[#181818] font-semibold">Thanh toán</span>
      </nav>
      <h1 className="text-3xl font-bold text-[#181818]">Thanh toán</h1>
    </div>
  );
}

// Block xác minh trạng thái thanh toán (card xanh)
function VerificationStatusCard() {
  return (
    <div className="h-full">
      <PaymentVerificationStatus variant="primary" className="shadow-md" />
    </div>
  );
}

// Block thông tin thanh toán + cảnh báo (cột giữa)
function PaymentInfoColumn({
  totalPrice,
  paymentStatusText,
  paymentStatusColor,
  onCheckPayment,
  isVerifying,
  isPollingActive,
  error,
}: {
  totalPrice: number;
  paymentStatusText: string;
  paymentStatusColor: string;
  onCheckPayment: () => void;
  isVerifying: boolean;
  isPollingActive: boolean;
  error: string | null;
}) {
  return (
    <div className="flex flex-col h-full gap-6">
      {/* Card thông tin thanh toán */}
      <div className="flex-1 p-6 bg-white shadow-md rounded-2xl">
        <div className="font-bold text-[#181818] mb-4">
          Thông tin thanh toán
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[#5C5C5C]">Trạng thái</span>
            <span className={`font-semibold ${paymentStatusColor}`}>
              {paymentStatusText}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#5C5C5C]">Phương thức thanh toán</span>
            <span className="text-[#181818] font-semibold">
              Chuyển khoản Online
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#5C5C5C]">Tổng tiền</span>
            <span className="text-[#181818] font-bold">
              {totalPrice.toLocaleString()}đ
            </span>
          </div>
        </div>

        {/* Confirm Payment Button */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <button
            onClick={onCheckPayment}
            disabled={isVerifying}
            className="w-full bg-[#2D5BFF] text-white cursor-pointer py-3 px-4 rounded-lg font-semibold hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isVerifying ? (
              <div className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Đang kiểm tra...
              </div>
            ) : (
              "Xác nhận thanh toán"
            )}
          </button>

          {isPollingActive && (
            <p className="text-xs text-[#5C5C5C] mt-2 text-center">
              Hệ thống đang tự động kiểm tra thanh toán...
            </p>
          )}

          {error && (
            <p className="text-xs text-red-600 mt-2 text-center">{error}</p>
          )}
        </div>
      </div>

      {/* Cảnh báo hotline */}
      <div className="bg-[#FFF0D6] border border-[#FF7F37] rounded-xl p-4 flex items-start gap-3">
        {/* Icon cảnh báo */}
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM9 15V13H11V15H9ZM9 5V11H11V5H9Z"
            fill="#FF7F37"
          />
        </svg>

        {/* Text cảnh báo */}
        <p className="text-sm text-[#181818] leading-5">
          Nếu giao dịch chưa được xác minh trong vòng{" "}
          <span className="font-bold">10 phút</span> sau khi chuyển khoản, vui
          lòng liên hệ{" "}
          <span className="font-bold text-[#2D5BFF]">190088888</span> để được xử
          lý kịp thời.
        </p>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/booking/payment-verification")({
  validateSearch: z.object({
    orderId: z.string(),
  }),
  component: PaymentVerificationPage,
});

function PaymentVerificationPage() {
  const navigate = useNavigate();
  const { getTotalPrice } = useSelectedTripsStore();
  const { orderId } = Route.useSearch();
  const router = useRouter();

  // State to force QR expiry when countdown timer reaches zero
  const [isForceExpired, setIsForceExpired] = useState(false);

  // Use payment verification hook with polling first
  const {
    orderDetails,
    isLoading: isLoadingOrder,
    error: orderError,
    isVerifying,
    isPaid,
    shouldRedirect,
    isPollingActive,
    checkPaymentStatus,
    getPaymentStatusText,
    getPaymentStatusColor,
  } = usePaymentVerification(orderId, {
    pollingInterval: 5000, // 5 seconds
    maxPollingDuration: 600000, // Default 10 minutes, will be recalculated
    enableAutoPolling: true,
  });

  // Calculate maxPollingDuration based on actual expiry time
  const maxPollingDuration = useMemo(() => {
    if (orderDetails?.qr_code_expires_at) {
      const timeUntilExpiry =
        new Date(orderDetails.qr_code_expires_at).getTime() - Date.now();
      return Math.max(timeUntilExpiry, 30000); // At least 30 seconds
    }
    return 600000; // Default 10 minutes
  }, [orderDetails?.qr_code_expires_at]);

  const {
    isExpired: isQRExpired,
    timeRemaining,
    status: qrStatus,
    // checkNow: checkQRStatus,
  } = useQRStatus({
    orderId: orderId,
    orderType: "bus",
    expiresAt: orderDetails?.qr_code_expires_at
      ? new Date(orderDetails.qr_code_expires_at)
      : new Date(),
    enabled: !!orderId,
    maxPollingDuration,
  });

  // Force expiry handler - set manual expiry when countdown reaches zero
  const handleForceExpiry = useCallback(() => {
    console.log("🔴 [DEBUG] Force QR expiry triggered");
    setIsForceExpired(true);
  }, []);

  // Combined expiry status - either from API or force expired
  const isExpired = isQRExpired || isForceExpired;
  const combinedQRStatus = isForceExpired ? "expired" : qrStatus;

  console.log("timeRemaining", timeRemaining);
  const numTickets =
    orderDetails?.tickets?.reduce((sum, ticket) => sum + ticket.quantity, 0) ||
    1;
  const totalPrice = orderDetails?.total_amount
    ? parseFloat(orderDetails.total_amount)
    : getTotalPrice() * numTickets;

  // Get VietQR data from orderDetails
  const bankInfo = useMemo(() => {
    if (orderDetails?.payment_response_data) {
      return convertVietQRResponseToQRData(
        orderDetails.payment_response_data,
        totalPrice
      );
    }
    return null;
  }, [orderDetails?.payment_response_data, totalPrice]);

  // Add conditional redirect effect when payment is confirmed
  useEffect(() => {
    if (shouldRedirect) {
      // Small delay to ensure user sees the success state briefly
      const timer = setTimeout(() => {
        navigate({
          to: "/payment-success",
          search: { orderId },
        });
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [
    navigate,
    orderId,
    shouldRedirect,
    isPaid,
    orderDetails?.payment_status,
    orderDetails?.status,
  ]);

  const handleDownloadQR = useCallback(() => {
    if (orderDetails?.payment_response_data) {
      downloadVietQRImage(
        orderDetails.payment_response_data,
        `booking-verification-${orderId}`
      );
      return;
    }
  }, [orderDetails?.payment_response_data, orderId]);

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
                onClick={() => {
                  router.history.back();
                  router.history.back();
                }}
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

  // Handle case when payment is already successful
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
                  search: { orderId },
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

  // Show loading state only for initial order fetch
  if (isLoadingOrder && !orderDetails) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner />
          <p className="mt-4 text-gray-600">Đang tải thông tin đơn hàng...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (orderError) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">
        <div className="bg-white rounded-xl border p-8 max-w-md mx-4">
          <div className="text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Không thể tải thông tin đơn hàng
            </h2>
            <p className="text-gray-600 mb-4">
              Vui lòng thử lại sau hoặc liên hệ hỗ trợ
            </p>
            <button
              onClick={() => navigate({ to: "/" })}
              className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600"
            >
              Về trang chủ
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6FB] flex flex-col">
      <PaymentHeader />
      <div className="flex flex-col w-full gap-8 px-4 py-6 mx-auto max-w-7xl lg:flex-row">
        {/* Cột trái: Stack dọc các block */}
        <div className="flex flex-col flex-1 gap-8">
          {/* Hàng 1: 2 block ngang */}
          <div className="flex flex-col gap-8 lg:flex-row">
            {/* Block xác minh thanh toán */}
            <div className="flex-1">
              <VerificationStatusCard />
            </div>
            {/* Block thông tin thanh toán + cảnh báo */}
            <div className="flex-1">
              <PaymentInfoColumn
                totalPrice={totalPrice}
                paymentStatusText={getPaymentStatusText()}
                paymentStatusColor={getPaymentStatusColor()}
                onCheckPayment={checkPaymentStatus}
                isVerifying={isVerifying}
                isPollingActive={isPollingActive}
                error={orderError}
              />
            </div>
          </div>

          {/* Bus Information Section */}
          {orderDetails?.external_response_data?.tickets &&
            orderDetails.external_response_data.tickets.length > 0 && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-[#181818]">
                  Thông tin chuyến xe
                </h2>
                {orderDetails.external_response_data.tickets.map(
                  (ticket: any) => (
                    <BusInfoCard
                      key={ticket.id}
                      ticket={ticket}
                      className="w-full"
                    />
                  )
                )}
              </div>
            )}

          {/* Block TicketQRBox */}
          {bankInfo && (
            <div className="hidden w-full lg:flex">
              <TicketQRBox
                qrImage={bankInfo.qrImage}
                bank={bankInfo.bank}
                accountNumber={bankInfo.accountNumber}
                accountName={bankInfo.accountName}
                amount={bankInfo.amount}
                content={bankInfo.content}
                expiryText={
                  orderDetails?.qr_code_expires_at ? (
                    <CountdownTimer
                      expiresAt={new Date(orderDetails.qr_code_expires_at)}
                      onExpire={handleForceExpiry}
                      warningThreshold={60}
                      criticalThreshold={30}
                      className=""
                      disabled={isPaid || combinedQRStatus === "paid"}
                      variant="prefixed"
                    />
                  ) : (
                    "Mã sẽ hết hạn sau 10 phút"
                  )
                }
                onDownloadQR={handleDownloadQR}
              />
            </div>
          )}

          {!bankInfo && (
            <div className="hidden w-full lg:flex">
              <div className="bg-white rounded-xl border p-6 text-center">
                <div className="text-gray-500 text-4xl mb-4">💳</div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  Đang tải thông tin thanh toán
                </h3>
                <p className="text-gray-600">Vui lòng đợi trong giây lát...</p>
              </div>
            </div>
          )}

          {bankInfo && (
            <div className="flex min-h-screen lg:hidden">
              <VietQRPopup
                show={true}
                onClose={() => {}}
                qrData={bankInfo}
                onDownloadQR={handleDownloadQR}
                totalPrice={totalPrice}
                bgColor="bg-[#FF7F37]"
              />
            </div>
          )}

          {!bankInfo && (
            <div className="flex min-h-screen lg:hidden">
              <div className="bg-white rounded-xl border p-6 text-center m-4">
                <div className="text-gray-500 text-4xl mb-4">💳</div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  Đang tải thông tin thanh toán
                </h3>
                <p className="text-gray-600">Vui lòng đợi trong giây lát...</p>
              </div>
            </div>
          )}
        </div>

        {/* Cột phải: PriceSummary */}
        <div className="w-full lg:w-[360px] lg:sticky lg:top-8">
          <PriceSummary
            isSubmitting={false}
            numTickets={numTickets}
            disableMobileUI={true}
          />
        </div>
      </div>
    </div>
  );
}
