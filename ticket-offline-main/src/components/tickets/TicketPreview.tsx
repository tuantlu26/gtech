import React from "react";
import QRCode from "react-qr-code";
import { TicketInfo } from "../TicketInfoSidebar";
import { formatPrice, formatTimeNoSeconds } from "~/lib/utils";

type TicketPreviewData = TicketInfo["tickets"][number];

interface TicketPreviewProps {
  ticket: TicketPreviewData;
  employeeName: string | null;
}

const TicketPreview: React.FC<TicketPreviewProps> = ({
  ticket,
  employeeName,
}) => {
  // Helper function to format date in DD/MM/YYYY format
  const formatDepartureDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  };

  // Helper function to format date with time
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${String(date.getHours()).padStart(
      2,
      "0"
    )}:00 ${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  };

  // Helper function to render a labeled line of info
  const handleLine = (label: string, value: string) => {
    return (
      <div className="grid grid-cols-2">
        <p className="py-1 text-base col-span-1 font-normal">{label}</p>
        <p className="py-1 font-bold col-span-1 text-base">{value}</p>
      </div>
    );
  };

  return (
    <div className="ticket-preview text-[#181818] max-w-[350px] border-2 border-dashed border-gray-300 p-5 mb-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 border-b border-dashed pb-4">
        <div className="w-16 h-16 border-gray-300 rounded flex items-center justify-center">
          <img src="assets/logo_gtech.svg" alt="logo" />
        </div>
        <div className="text-right">
          <h3 className="font-bold text-start text-base">
            {ticket.bus_schedule.bus.fleet.name}
          </h3>
          <p className="text-base font-normal">
            Hotline: {ticket.bus_schedule.bus.fleet.phone_number || "..."}
          </p>
        </div>
      </div>

      {/* Title */}
      <div className="text-center mb-4">
        <h2 className="text-2xl font-extrabold">VÉ LÊN XE</h2>
        <p className="text-[18px] font-bold">
          {ticket.bus_schedule.departure_place.name} →{" "}
          {ticket.dropoff.arrival_place.name}
        </p>
      </div>

      {/* QR Code */}
      <div className="mb-4">
        <div className="flex items-center justify-center gap-1 w-full mb-4">
          <div className="w-20 h-20">
            <QRCode
              value={ticket.ticket_number}
              size={128}
              style={{ width: "100%", height: "auto" }}
            />
          </div>
          <p className="text-center">
            Mã vé{" "}
            <span className="text-xl font-extrabold">
              {ticket.ticket_number}
            </span>
          </p>
        </div>
        <div className="flex-1">
          {handleLine("Biển số xe", ticket.bus_schedule.bus.license_plate)}
          {handleLine("Nơi đi", ticket.bus_schedule.departure_place.name)}
          {handleLine("Nơi đến", ticket.dropoff.location_name)}
          {handleLine(
            "Giờ khởi hành",
            `${formatTimeNoSeconds(
              ticket.departure_time
            )} ${formatDepartureDate(ticket.departure_date)}`
          )}
          {handleLine(
            "Giá vé",
            `${formatPrice(ticket.dropoff.ticket_price)} VND`
          )}
        </div>
      </div>

      {/* Customer Info */}
      <div className="border-t border-dashed pt-4">
        {handleLine("Họ tên", ticket.customer_name)}
        {handleLine("Điện thoại", ticket.customer_phone)}
        {handleLine("Lên xe", ticket.bus_schedule.departure_place.name)}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-4 border-t border-dashed">
        <div className="w-full text-sm">
          {handleLine("Nhân viên", employeeName || "...")}
          {handleLine("Ngày in", formatDate(new Date().toISOString()))}
        </div>
        <p className="text-sm border-t pt-4 text-gray-500 mt-4 text-center italic">
          Để tra cứu và nhận hoá đơn điện tử. Vui lòng truy cập địa chỉ website{" "}
          <span className="font-bold">hoadon.gtech.vn</span>
        </p>
      </div>
    </div>
  );
};

export default TicketPreview;
