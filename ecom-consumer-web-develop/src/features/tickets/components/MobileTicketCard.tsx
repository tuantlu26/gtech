import React from "react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { formatPrice } from "@/shared/utils/formatPrice";
import { OrderStatusBadge } from "./OrderStatusBadge";
import type { Order } from "@/api/orders";

interface MobileTicketCardProps {
  order: Order;
  onTicketClick: (order: Order) => void;
}

export const MobileTicketCard: React.FC<MobileTicketCardProps> = ({
  order,
  onTicketClick,
}) => {
  // Use external_response_data.tickets for detailed ticket information
  const detailedTicket = order.external_response_data?.tickets?.[0];
  const basicTicket = order.external_response_data?.tickets[0];
  const ticket = detailedTicket || basicTicket;
  const ticketCount = order.external_response_data?.tickets.length;

  const formatDepartureDateTime = () => {
    if (!ticket) return "-";
    const dateStr = `${ticket.departure_date}T${ticket.departure_time}`;
    const dateObj = new Date(dateStr);
    return isNaN(dateObj.getTime())
      ? "-"
      : format(dateObj, "dd/MM/yyyy", { locale: vi });
  };

  return (
    <div className="bg-white relative rounded-lg border border-[#ededed] p-3">
      <button
        onClick={() => {
          if (order.external_response_data?.tickets) {
            onTicketClick(order);
          } else {
            alert("Chi tiết vé không khả dụng. Vui lòng liên hệ hỗ trợ.");
          }
        }}
        className="flex flex-col gap-2.5 w-full"
      >
        {/* First row: Ticket code and quantity */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1.5">
            <span className="text-[#5c5c5c] text-[16px] font-normal leading-[20px]">
              Mã vé
            </span>

            {/* <button
              className="text-[#2d5bff] text-[16px] font-bold leading-[20px] underline focus:outline-none"
              onClick={() => {
                if (order.external_response_data?.tickets) {
                  onTicketClick(order);
                } else {
                  alert("Chi tiết vé không khả dụng. Vui lòng liên hệ hỗ trợ.");
                }
              }}
              type="button"
            > */}
            <span className="text-[#2d5bff] font-bold">
              {order?.order_number || "-"}
            </span>
            {/* </button> */}
          </div>
          <div className="text-[#5c5c5c] text-[16px] font-normal leading-[20px] text-right">
            <span className="text-[#2d5bff] font-bold">
              Số vé: {ticketCount || 0}
            </span>
          </div>
        </div>

        {/* Second row: Route and date */}
        <div className="flex justify-between items-center">
          <span className="text-[#181818] text-[16px] font-normal leading-[20px]">
            {detailedTicket?.bus_schedule?.departure_place?.name &&
            detailedTicket?.dropoff?.arrival_place?.name
              ? `${detailedTicket.bus_schedule.departure_place.name} - ${detailedTicket.dropoff.arrival_place.name}`
              : "Thông tin tuyến đường không khả dụng"}
          </span>
          <span className="text-[#181818] text-[16px] font-normal leading-[20px] w-[86px] text-right">
            {formatDepartureDateTime()}
          </span>
        </div>

        {/* Third row: Price and status */}
        <div className="flex justify-between items-center">
          <span className="text-[#181818] text-[16px] font-normal leading-[20px] w-[88px]">
            {formatPrice(Number(order.total_amount))}
          </span>
          <OrderStatusBadge status={order.status} />
        </div>
      </button>
    </div>
  );
};
