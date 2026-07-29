import React from "react";
import { Button } from "../ui/button";
import {
  ArrivalIcon,
  BusIcon,
  DepartureIcon,
  EllipseIcon,
  LineIcon,
} from "../icons";
import { formatPrice, formatTimeNoSeconds } from "~/lib/utils";

const TicketCard = React.memo(
  ({
    ticket,
    onSelect,
    isSelected,
  }: {
    ticket: any;
    onSelect: (ticket: any) => void;
    isSelected: boolean;
  }) => (
    <div
      className={`grid grid-cols-11 gap-2 bg-white rounded-xl px-3 py-2 transition-all ${
        isSelected ? "ring-1 ring-amber-500" : ""
      }`}
    >
      {/* Logo + tên nhà xe */}
      <div className="flex items-center gap-3 col-span-3">
        <div
          className={`w-[58px] h-[41px] rounded overflow-hidden flex items-center justify-center ${
            ticket.bus.fleet.images && ticket.bus.images
              ? "bg-cover bg-center bg-no-repeat"
              : "bg-[#F8F8F8] border-[#EDEDED] border"
          }`}
          style={
            ticket.bus.fleet.images && ticket.bus.images
              ? {
                  backgroundImage: `url(${
                    ticket.bus.images[0].sizes.original ||
                    ticket.bus.fleet.images[0].sizes.original
                  })`,
                }
              : {}
          }
        >
          {/* Hiển thị icon xe nếu không có logo */}
          {(!ticket.bus.fleet.images || !ticket.bus.images) && <BusIcon />}
        </div>
        <p
          className="font-normal text-base text-[#181818] truncate max-w-[160px]"
          title={ticket.bus.license_plate}
        >
          {ticket.bus.license_plate}
        </p>
      </div>

      <div className="col-span-1 flex items-center">
        <p className="p-2 h-fit w-fit text-sm font-bold border border-[#EDEDED] rounded-lg">
          Còn {ticket.remainingTickets || ticket.remaining_tickets} vé
        </p>
      </div>
      {/* Thời gian xuất phát - line - thời gian đến */}
      <div className="flex items-center col-span-3 gap-0 min-w-[260px]">
        <span className="font-bold text-[#181818] text-base min-w-[48px] mr-4 text-center">
          {formatTimeNoSeconds(ticket.departure_time)}
        </span>
        <DepartureIcon />

        <LineIcon />

        <ArrivalIcon />
        <span className="font-bold text-[#181818] text-base ml-4 min-w-[48px] text-center">
          {formatTimeNoSeconds(
            ticket.dropoffs?.[0]?.arrival_time || ticket.arrival_time
          )}
        </span>
      </div>

      <div className="flex items-center gap-2 col-span-2">
        <EllipseIcon />
        <p
          className="font-normal text-sm text-[#181818] truncate max-w-[160px]"
          title={ticket.dropoffs?.[0]?.location_name}
        >
          {ticket.dropoffs?.[0]?.location_name}
        </p>
      </div>

      {/* Giá */}
      <div className="font-bold col-span-1 flex items-center text-[#181818] text-base w-[90px] text-right">
        {formatPrice(ticket.dropoffs?.[0]?.ticket_price)}
      </div>

      {/* Nút chọn/bỏ chọn */}
      {(ticket.remainingTickets || ticket.remaining_tickets) > 0 && (
        <div className="col-span-1 flex items-center">
          {isSelected ? (
            <Button
              size="sm"
              className="bg-[#2D5BFF] w-24 rounded-lg text-white hover:bg-blue-400 text-sm font-extrabold leading-4"
              onClick={() => onSelect(ticket)}
            >
              Bỏ chọn
            </Button>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              className="w-24 bg-[#ECF0FF] rounded-lg text-sm font-extrabold leading-4 text-[#2D5BFF]"
              onClick={() => onSelect(ticket)}
            >
              Chọn
            </Button>
          )}
        </div>
      )}
    </div>
  )
);

export default TicketCard;
