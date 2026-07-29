import React from "react";
import { Card } from "../ui/card";
import { DepartureIcon, ArrivalIcon, DurationIcon } from "../icons";
import QuantityInput from "./QuantityInput";
import { ChevronDownIcon } from "lucide-react";
import { formatPrice, formatTimeNoSeconds } from "~/lib/utils";

interface SidebarSectionProps {
  label: string;
  color: string;
  ticket?: any;
  qty: number;
  setQty: (v: number) => void;
  ticketList?: any[];
  setTicket?: (t: any) => void;
}

const SidebarSection: React.FC<SidebarSectionProps> = ({
  label,
  color,
  ticket,
  qty,
  setQty,
  ticketList = [],
  setTicket,
}) => {
  const [showTicketInfo, setShowTicketInfo] = React.useState(true);
  const durationTime = ticket?.dropoffs?.[0]?.duration_minutes / 60;
  return (
    <Card className="py-3 px-4 bg-white border hover:border-[#2D5BFF] rounded-xl">
      <div className={`font-bold text-sm text-[${color}] text-start`}>
        {label}
      </div>
      {ticket && (
        <div className="flex mt-2 flex-col gap-2">
          {/* Box chọn nhà xe */}
          <div className="rounded-lg bg-[#F8F8F8] space-y-2 px-4 py-2">
            <div
              className="w-full bg-[#F8F8F8] rounded-lg text-[#181818] font-normal text-sm border-[#EDEDED] flex items-center justify-between cursor-pointer"
              onClick={() => setShowTicketInfo((prev) => !prev)}
            >
              <span className="truncate flex-1" title={ticket.bus?.fleet.name}>
                {ticket.bus?.fleet.name}
              </span>
              <div
                className={`transition-transform duration-200 ${showTicketInfo ? "rotate-180" : ""}`}
              >
                <ChevronDownIcon color="#2D5BFF" />
              </div>
            </div>

            {/* Collapsible ticket info section */}
            {showTicketInfo && (
              <>
                <p className="h-px bg-[#EDEDED]" />
                {/* Thời gian, line, duration, icon giống TicketCard */}
                <div className="flex w-full items-center mt-2">
                  <span className="font-normal text-[#181818] text-sm min-w-[48px] text-start">
                    {formatTimeNoSeconds(ticket.departure_time)}
                  </span>
                  <div className="w-4">
                    <DepartureIcon />
                  </div>
                  <div className="w-6">
                    <DurationIcon />
                  </div>
                  <span className="text-[#5C5C5C] w-28 text-center text-sm">
                    {durationTime.toFixed(2)} giờ
                  </span>
                  <div className="w-6">
                    <DurationIcon />
                  </div>
                  <div className="w-4">
                    <ArrivalIcon />
                  </div>
                  <span className="font-normal text-[#181818] text-sm min-w-[48px] text-end">
                    {formatTimeNoSeconds(
                      ticket.dropoffs?.[0]?.arrival_time || ticket.arrival_time
                    )}
                  </span>
                </div>
                {/* Điểm đi, điểm đến */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-center gap-1">
                    <p className="text-sm text-[#5C5C5C] min-w-[60px]">
                      Điểm đi
                    </p>
                    <p
                      className="text-sm text-[#181818] truncate"
                      title={ticket.departure_place?.name}
                    >
                      {ticket.departure_place?.name}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-sm text-[#5C5C5C] min-w-[60px]">
                      Điểm đến
                    </p>
                    <p
                      className="text-sm text-[#181818] truncate"
                      title={ticket.dropoffs?.[0]?.location_name}
                    >
                      {ticket.dropoffs?.[0]?.location_name}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
          {/* Giá vé, số vé */}
          <div className="flex justify-between items-center mt-1">
            <span className="text-[#5C5C5C] text-sm font-normal">Giá vé</span>
            <span className="text-[#FF7F37] font-normal text-sm">
              {formatPrice(ticket.dropoffs?.[0]?.ticket_price)}
            </span>
          </div>
          <QuantityInput value={qty} setValue={setQty} disabled={!ticket} />
        </div>
      )}
    </Card>
  );
};

export default SidebarSection;
