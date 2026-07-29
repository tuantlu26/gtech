import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { useSelectedTripsStore } from "@/stores/selectedTripsStore";
import { PriceSummary } from "@/features/booking/components";
import { TicketQRBox } from "@/components/ticket/TicketQRBox";
import { VietQRPopup } from "@/components/merchants-order-confirmation/VietQRPopup";

const paymentInfoSearchSchema = z.object({
  customerName: z.string(),
  customerPhone: z.string(),
  customerEmail: z.string().optional(),
  numTickets: z.number().or(z.string()),
  orderId: z.string(),
});

export const Route = createFileRoute("/booking/payment-info")({
  validateSearch: paymentInfoSearchSchema,
  component: PaymentInfoPage,
});

function PaymentInfoPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const { getTotalPrice } = useSelectedTripsStore();

  // Parse search params
  const parsedSearch = paymentInfoSearchSchema.safeParse(search);
  const safeSearch = parsedSearch.success
    ? parsedSearch.data
    : {
        customerName: "",
        customerPhone: "",
        numTickets: 1,
        customerEmail: "",
        orderId: "",
      };
  const numTickets = Number(safeSearch.numTickets) || 1;
  const totalPrice = getTotalPrice() * numTickets;

  // Hardcoded bank info & QR
  const bankInfo = {
    bank: "VIETINBANK",
    accountNumber: "5475445433",
    accountName: "CHUTAIKHOAN",
    qrImage: "/assets/qr-fake.png", // TODO: Replace with real QR
    content: `VE${safeSearch.customerPhone}`,
  };

  // Download QR handler
  const handleDownloadQR = () => {
    const link = document.createElement("a");
    link.href = bankInfo.qrImage;
    link.download = "vietqr.png";
    link.click();
  };

  // Confirm transfer handler
  const handleConfirmTransfer = () => {
    navigate({
      to: "/booking/payment-verification",
      search: { orderId: safeSearch.orderId },
    });
  };

  return (
    <div className="min-h-screen bg-[#F4F6FB]">
      {/* Desktop Layout */}
      <div className="hidden lg:flex w-full max-w-[1200px] mx-auto flex-col lg:flex-row gap-8 px-4 py-8">
        {/* Left: QR Section */}
        <div className="w-full lg:w-auto flex-1">
          <TicketQRBox
            qrImage={bankInfo.qrImage}
            bank={bankInfo.bank}
            accountNumber={bankInfo.accountNumber}
            accountName={bankInfo.accountName}
            amount={totalPrice}
            content={bankInfo.content}
            expiryText={"Mã sẽ hết hạn vào lúc 12:11 Thứ 3, 10/6"}
            onDownloadQR={handleDownloadQR}
          />
        </div>
        {/* Right: PriceSummary */}
        <div className="w-full lg:w-[360px] lg:sticky lg:top-8">
          <PriceSummary
            onPayment={handleConfirmTransfer}
            isSubmitting={false}
            numTickets={numTickets}
            buttonTitle="Tôi đã chuyển khoản"
          />
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="lg:hidden min-h-screen flex">
        <VietQRPopup
          show={true}
          onClose={() => {}}
          qrData={bankInfo}
          onDownloadQR={handleDownloadQR}
          onConfirmTransfer={handleConfirmTransfer}
          totalPrice={totalPrice}
          bgColor="bg-[#FF7F37]"
          buttonTitle="Tôi đã chuyển khoản"
        />
      </div>
    </div>
  );
}
