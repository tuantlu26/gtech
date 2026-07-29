import { createFileRoute } from "@tanstack/react-router";
import { PaymentInformation } from "../components/PaymentInformation";
import { TripInformation } from "../components/TripInformation";
import { PaymentSuccessModal } from "../components/molecules";
import { usePaymentSuccess } from "../shared/hooks";

export type Order = {
  id: string;
  payment_method: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;

  tickets: Ticket[];
  qr_remaining_time_seconds: number;
  departure_place: {
    name: string;
  };
  arrival_place: {
    name: string;
  };
  payment_response_data?: {
    vietQR?: string;
    extraInfo1?: string;
    extraInfo2?: string;
    extraInfo3?: string;
    extraInfo4?: string;
    vietQRImage?: string;
  };
  external_response_data?: {
    reservation_expires_at?: string;
    total_amount?: string;
  };
  notes?: string;
};

type Ticket = {
  id: string;
  departure_date: string;
  departure_time: string;
  arrival_time: string;
  external_ticket_data: {
    bus_schedule: {
      bus: {
        license_plate: string;
        bus_type: string;
      };
      duration: string;
    };
  };
};

export const Route = createFileRoute("/payment")({
  component: Payment,
});

function Payment() {
  const searchParams = Route.useSearch();
  const navigate = Route.useNavigate();
  const order = searchParams as Order;

  // Use payment success hook - must be called before any early returns
  const { showSuccessModal, handleRedirect } = usePaymentSuccess({
    orderId: order?.id || "",
    onSuccess: () => {
      // Navigate to order detail page when payment is successful
      navigate({
        to: "/order-detail",
        search: { orderId: order.id },
      });
    },
  });

  if (!order?.id) return null;

  return (
    <>
      <div className="p-10 w-full">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
          {/* Left Column - Payment Information */}
          <PaymentInformation order={order} />

          {/* Right Column - Trip Information */}
          <TripInformation order={order} />
        </div>
      </div>

      {/* Payment Success Modal */}
      <PaymentSuccessModal
        isOpen={showSuccessModal}
        onRedirect={handleRedirect}
      />
    </>
  );
}
