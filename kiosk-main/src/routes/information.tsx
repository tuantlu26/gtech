import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import TicketInformation from "../components/ticket-information/TicketInformation";
import CustomerInformation from "../components/customer-information/CustomerInformation";
import { useBookingSearch } from "../shared/hooks/useBookingSearch";
import { useCreateOrder } from "../shared/hooks/useCreateOrder";

export const Route = createFileRoute("/information")({
  component: Information,
});

function Information() {
  const { tripId, ...searchParams } = Route.useSearch() as {
    tripId: string;
    [key: string]: string;
  };
  const navigate = useNavigate();

  const { data: trips = [] } = useBookingSearch(searchParams);
  const trip = trips.find((trip) => trip.id === tripId);

  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  const ticketPrice = trip?.dropoffs[0].ticket_price || 0;
  const totalAmount = quantity * ticketPrice;

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1) {
      setQuantity(newQuantity);
    }
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString("vi-VN") + "đ";
  };

  const createOrderMutation = useCreateOrder();

  const handleCreateOrder = () => {
    if (!trip || !customerName || !phoneNumber) {
      console.error("Missing required fields");
      return;
    }

    const orderData = {
      payment_method: "Cash",
      customer_name: customerName,
      customer_phone: phoneNumber,
      customer_email: email || "",
      departure_place_id: parseInt(searchParams.fromPlaceId || "1"),
      arrival_place_id: parseInt(searchParams.toPlaceId || "2"),
      departure_date: searchParams.departureDate || "2024-12-30",
      tickets: [
        {
          bus_schedule_id: trip.id,
          dropoff_id: trip.dropoffs[0].id, // This should come from trip data
          departure_date: searchParams.departureDate || "2024-12-30",
          quantity: quantity,
          ticket_type: "One Way",
        },
      ],
    };

    createOrderMutation.mutate(orderData, {
      onSuccess: (data) => {
        const order = data;
        navigate({
          to: "/payment",
          search: {
            ...order,
            tripId: trip.id,
          },
        });
      },
      onError: (error) => {
        console.error("Error creating order:", error);
      },
    });
  };

  return (
    <div>
      <style
        dangerouslySetInnerHTML={{
          __html: `
          .placeholder-custom::placeholder {
            color: #5C5C5C;
            opacity: 1;
          }
          .placeholder-custom::-webkit-input-placeholder {
            color: #5C5C5C;
          }
          .placeholder-custom::-moz-placeholder {
            color: #5C5C5C;
            opacity: 1;
          }
          .placeholder-custom:-ms-input-placeholder {
            color: #5C5C5C;
          }
        `,
        }}
      />
      <div
        className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600"
        style={{ width: "100vw", marginLeft: "calc(-50vw + 50%)" }}
      >
        <div className="px-10 py-10" style={{ height: "calc(100vh - 80px)" }}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 h-full">
            {/* Left Column - Ticket Information */}
            <TicketInformation
              trip={trip}
              quantity={quantity}
              onQuantityChange={handleQuantityChange}
              totalAmount={totalAmount}
              formatCurrency={formatCurrency}
            />

            {/* Right Column - Customer Information */}
            <CustomerInformation
              customerName={customerName}
              setCustomerName={setCustomerName}
              phoneNumber={phoneNumber}
              setPhoneNumber={setPhoneNumber}
              email={email}
              setEmail={setEmail}
              agreeToTerms={agreeToTerms}
              setAgreeToTerms={setAgreeToTerms}
              onSubmit={handleCreateOrder}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
