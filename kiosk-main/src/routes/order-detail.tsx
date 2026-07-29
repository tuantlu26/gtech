import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "../hooks/useTranslation";
import { Button, QRTicket } from "../components";
import { QRModal } from "../components/organisms";
import {
  useOrderDetail,
  getCompanyName,
  getBusImage,
  getDurationInMinutes,
  formatDuration,
} from "../shared/hooks";
import { formatPhoneNumber } from "../shared/lib/utils";

export const Route = createFileRoute("/order-detail")({
  component: OrderDetail,
});

function OrderDetail() {
  const { t } = useTranslation();
  const { orderId } = Route.useSearch() as {
    orderId: string;
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTicketIndex, setCurrentTicketIndex] = useState(0);
  const navigate = Route.useNavigate();
  // Hardcoded order ID as requested

  const { data: orderData, isLoading, error } = useOrderDetail(orderId);

  const tickets = orderData?.tickets || [];

  const handleTicketClick = (index: number) => {
    setCurrentTicketIndex(index);
    setIsModalOpen(true);
  };

  const handleModalNavigate = (direction: "prev" | "next") => {
    if (direction === "prev" && currentTicketIndex > 0) {
      setCurrentTicketIndex(currentTicketIndex - 1);
    } else if (
      direction === "next" &&
      currentTicketIndex < tickets.length - 1
    ) {
      setCurrentTicketIndex(currentTicketIndex + 1);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="lg:min-h-[calc(100vh-90px)] flex items-center justify-center p-4 pt-10">
        <div className="bg-white rounded-xl max-w-[900px] w-full py-5 space-y-5 max-h-[calc(100vh-200px)] lg:max-h-[calc(100vh-200px)] overflow-y-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-xl text-gray-500">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="lg:min-h-[calc(100vh-90px)] flex items-center justify-center p-4 pt-10">
        <div className="bg-white rounded-xl max-w-[900px] w-full py-5 space-y-5 max-h-[calc(100vh-200px)] lg:max-h-[calc(100vh-200px)] overflow-y-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-xl text-red-500">
              Error loading order details
            </div>
          </div>
        </div>
      </div>
    );
  }

  // No data state
  if (!orderData) {
    return (
      <div className="lg:min-h-[calc(100vh-90px)] flex items-center justify-center p-4 pt-10">
        <div className="bg-white rounded-xl max-w-[900px] w-full py-5 space-y-5 max-h-[calc(100vh-200px)] lg:max-h-[calc(100vh-200px)] overflow-y-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-xl text-gray-500">No order data found</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:min-h-[calc(100vh-90px)] flex items-center justify-center p-4 pt-10">
      <div className="bg-white rounded-xl max-w-[900px] w-full py-5 space-y-5 max-h-[calc(100vh-200px)] lg:max-h-[calc(100vh-200px)] overflow-y-auto">
        {/* Header */}
        <div className="text-center">
          <p className="text-3xl font-bold text-[#2D5BFF]">
            {t("orderDetail.title")}
          </p>
        </div>

        <div className="border-b border-gray-200 w-full" />

        <div className="px-10 space-y-4">
          {/* Bus Company Info */}
          <div className="flex items-start space-x-4 p-5 gap-5 rounded-xl bg-[#F4F9FF]">
            <div className="w-[128px] h-[158px] rounded-lg flex-shrink-0 overflow-hidden">
              <img
                src={getBusImage(orderData) || "/bus-default.png"}
                alt="Bus"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 space-y-5">
              <h2 className="font-bold text-xl text-gray-800 text-left">
                {getCompanyName(orderData)}
              </h2>

              <div className="space-y-2">
                {/* Time and Duration */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <span className="text-blue-600 text-xl font-bold">
                      {orderData.tickets[0]?.departure_time || "N/A"}
                    </span>
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  </div>
                  <div className="flex-1 flex items-center justify-center relative mx-4">
                    <div className="w-full h-px bg-gray-300 border-t border-dashed"></div>
                    <div className="absolute bg-white px-2">
                      <span className="text-base text-gray-500">
                        {formatDuration(getDurationInMinutes(orderData)) ||
                          t("duration", { count: 14 })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    <div className="flex gap-1 items-center">
                      <span className="text-blue-600 text-xl font-bold">
                        {orderData.tickets[0]?.arrival_time || "N/A"}
                      </span>
                      {orderData.departure_date && (
                        <span className="text-base text-[#6284FD]">
                          (
                          {new Date(
                            orderData.departure_date
                          ).toLocaleDateString("en-GB")}
                          )
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Route Info */}
                <div className="flex justify-between text-base text-gray-900">
                  <span>{orderData.departure_place?.name || "N/A"}</span>
                  <span>{orderData.arrival_place?.name || "N/A"}</span>
                </div>
              </div>

              {/* Departure Date */}
              <div className="text-base text-left">
                <span className="font-bold text-gray-500">
                  {t("orderDetail.departureDate")}:{" "}
                </span>
                <span className="text-blue-600 font-medium">
                  {new Date(orderData.departure_date).toLocaleDateString(
                    "en-GB",
                    {
                      weekday: "long",
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    }
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="rounded-xl border border-[#EDEDED] p-4 space-y-3">
            <h3 className="text-orange-400 text-lg font-semibold text-left">
              {t("orderDetail.customerInfo")}
            </h3>

            <hr className="border-gray-200" />

            <div className="flex justify-between text-lg font-semibold text-gray-900">
              <span>{t("orderDetail.customerName")}</span>
              <span>{orderData.customer_name}</span>
            </div>

            <hr className="border-gray-200" />

            <div className="flex justify-between text-lg font-semibold text-gray-900">
              <span>{t("orderDetail.phoneNumber")}</span>
              <span>{formatPhoneNumber(orderData.customer_phone)}</span>
            </div>
          </div>

          {/* QR Codes */}
          <div className="flex space-x-4">
            {tickets.map((ticket, index) => (
              <div
                key={ticket.id}
                className="py-3 px-4 space-y-4 rounded-xl border border-[#EDEDED] flex flex-col items-center cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => handleTicketClick(index)}
              >
                <QRTicket
                  ticketNumber={ticket.ticket_number}
                  size={87}
                  alt="QR Code"
                />
                <p className="font-semibold text-gray-900 text-center text-xs">
                  {t("orderDetail.ticket")} {index + 1}:{" "}
                  <span className="text-blue-600">{ticket.ticket_number}</span>
                </p>
                <p className="text-xs text-gray-500 font-semibold">
                  {t("orderDetail.touchToZoom")}
                </p>
              </div>
            ))}
          </div>
        </div>

        <hr className="border-gray-200" />

        {/* Complete Button */}
        <div className="px-10 py-5">
          <Button
            onClick={() => navigate({ to: "/" })}
            variant="primary"
            size="lg"
            className="w-full"
          >
            <p className="text-xl font-bold">{t("orderDetail.complete")}</p>
          </Button>
        </div>
      </div>

      {/* QR Modal */}
      <QRModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        tickets={tickets.map((ticket) => ({
          id: ticket.id,
          code: ticket.ticket_number,
        }))}
        currentTicketIndex={currentTicketIndex}
        onNavigate={handleModalNavigate}
      />
    </div>
  );
}
