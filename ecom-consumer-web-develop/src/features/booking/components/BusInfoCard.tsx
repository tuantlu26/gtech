import React from "react";
import { formatPrice } from "@/shared/utils/formatPrice";
import type { ExternalTicketDetail } from "@/api/orders/orders.types";
import {
  CalendarDaysIcon,
  ClockIcon,
  MapPinIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";

interface BusInfoCardProps {
  ticket: ExternalTicketDetail;
  className?: string;
}

export const BusInfoCard: React.FC<BusInfoCardProps> = ({
  ticket,
  className = "",
}) => {
  const { bus_schedule, dropoff } = ticket;
  const { bus, departure_place } = bus_schedule;
  const { fleet } = bus;
  const { arrival_place } = dropoff;

  // Get the first bus image if available
  const busImage =
    bus.images && bus.images.length > 0
      ? bus.images[0].sizes.medium || bus.images[0].sizes.original
      : null;

  // Format departure time
  const formatTime = (timeString: string) => {
    return timeString.slice(0, 5); // HH:MM format
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Calculate arrival time
  const calculateArrivalTime = () => {
    const departureTime = new Date(`1970-01-01T${ticket.departure_time}`);
    const arrivalTime = new Date(
      departureTime.getTime() + dropoff.duration_minutes * 60000
    );
    return arrivalTime.toTimeString().slice(0, 5);
  };

  return (
    <div className={`bg-white rounded-2xl shadow-md p-6 ${className}`}>
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Bus Image */}
        <div className="flex-shrink-0">
          <div className="w-full lg:w-32 h-32 lg:h-24 bg-gray-200 rounded-xl overflow-hidden">
            {busImage ? (
              <img
                src={busImage}
                alt={`${bus.brand} ${bus.model}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <UsersIcon className="w-12 h-12 text-gray-400" />
              </div>
            )}
          </div>
        </div>

        {/* Bus Info */}
        <div className="flex-1">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            {/* Left Column - Bus Details */}
            <div className="flex-1">
              <h3 className="text-lg font-bold text-[#181818] mb-2">
                {bus.brand} {bus.model}
              </h3>

              <div className="flex flex-wrap gap-4 mb-4">
                <div className="flex items-center gap-2 text-sm text-[#5C5C5C]">
                  <span className="font-medium">Biển số:</span>
                  <span className="text-[#181818] font-semibold">
                    {bus.license_plate}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-[#5C5C5C]">
                  <span className="font-medium">Loại xe:</span>
                  <span className="text-[#181818] font-semibold capitalize">
                    {bus.bus_type}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-[#5C5C5C]">
                  <UsersIcon className="w-4 h-4" />
                  <span className="text-[#181818] font-semibold">
                    {bus.seats} chỗ
                  </span>
                </div>
              </div>

              {/* Fleet Info */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-[#5C5C5C] mb-1">
                  Nhà xe
                </h4>
                <p className="text-[#181818] font-semibold">{fleet.name}</p>
                <p className="text-sm text-[#5C5C5C]">{fleet.phone_number}</p>
              </div>
            </div>

            {/* Right Column - Route & Schedule */}
            <div className="flex-1">
              <div className="space-y-4">
                {/* Route */}
                <div>
                  <h4 className="text-sm font-medium text-[#5C5C5C] mb-2">
                    Tuyến đường
                  </h4>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPinIcon className="w-4 h-4 text-[#2D5BFF]" />
                    <span className="text-[#181818] font-semibold">
                      {departure_place.name}
                    </span>
                    <span className="text-[#5C5C5C]">→</span>
                    <span className="text-[#181818] font-semibold">
                      {arrival_place.name}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C5C5C] mt-1">
                    Điểm đến: {dropoff.location_name}
                  </p>
                </div>

                {/* Schedule */}
                <div>
                  <h4 className="text-sm font-medium text-[#5C5C5C] mb-2">
                    Lịch trình
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <CalendarDaysIcon className="w-4 h-4 text-[#2D5BFF]" />
                      <span className="text-[#181818] font-semibold">
                        {formatDate(ticket.departure_date)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <ClockIcon className="w-4 h-4 text-[#2D5BFF]" />
                      <span className="text-[#181818] font-semibold">
                        {formatTime(ticket.departure_time)} -{" "}
                        {calculateArrivalTime()}
                      </span>
                    </div>
                    <div className="text-xs text-[#5C5C5C]">
                      Thời gian di chuyển:{" "}
                      {Math.floor(dropoff.duration_minutes / 60)}h{" "}
                      {dropoff.duration_minutes % 60}m
                    </div>
                  </div>
                </div>

                {/* Price */}
                <div>
                  <h4 className="text-sm font-medium text-[#5C5C5C] mb-1">
                    Giá vé
                  </h4>
                  <span className="text-lg font-bold text-[#FF7F37]">
                    {formatPrice(ticket.price)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Info */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="text-sm">
              <span className="text-[#5C5C5C]">Số vé:</span>
              <span className="text-[#181818] font-semibold ml-2">
                {ticket.ticket_number}
              </span>
            </div>
            <div className="text-sm">
              <span className="text-[#5C5C5C]">Trạng thái:</span>
              <span className="text-green-600 font-semibold ml-2 capitalize">
                {ticket.status}
              </span>
            </div>
          </div>
          <div className="text-sm text-[#5C5C5C]">
            Đặt vé: {new Date(ticket.created_at).toLocaleString("vi-VN")}
          </div>
        </div>
      </div>
    </div>
  );
};
