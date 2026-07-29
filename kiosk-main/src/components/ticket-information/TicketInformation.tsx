import React from "react";
import { useTranslation } from "../../hooks/useTranslation";
import type { TripData } from "../../shared/hooks/useBookingSearch";
import { LocationPinIcon, MinusIcon, PlushIcon } from "../icons";
import { convertTimeToDisplay } from "../../shared/lib";

// Trip data interface

const TripCard = ({
  trip,
  t,
  formatCurrency,
}: {
  trip: TripData;
  t: (key: string) => string;
  formatCurrency: (amount: number) => string;
}) => {
  const duration = trip.dropoffs[0].duration_minutes / 60;
  return (
    <div className="bg-[#F4F9FF] rounded-xl p-5 mb-4">
      <div className="flex gap-5">
        {/* Left side - Vehicle image */}
        <div
          className="w-32 bg-gray-100 flex-shrink-0 rounded-xl overflow-hidden"
          style={{ height: "158px" }}
        >
          {trip.bus.fleet.images || trip.bus.images ? (
            <img
              src={
                trip.bus.images[0].sizes.original ||
                trip.bus.fleet.images[0].sizes.original
              }
              alt={`${trip.bus.brand} ${trip.bus.bus_type}`}
              className="w-full h-full object-cover"
              style={
                {
                  imageRendering: "crisp-edges",
                  WebkitBackfaceVisibility: "hidden",
                  backfaceVisibility: "hidden",
                  transform: "translateZ(0)",
                  filter:
                    "contrast(1.2) saturate(1.15) brightness(1.05) unsharp-mask(1px 1px 1px)",
                } as React.CSSProperties
              }
              onError={(e) => {
                e.currentTarget.style.display = "none";
                e.currentTarget.nextElementSibling?.classList.remove("hidden");
              }}
            />
          ) : null}
          <div
            className={`w-full h-full bg-gray-100 ${
              trip.bus.images[0].sizes.original ||
              trip.bus.fleet.images[0].sizes.original
                ? "hidden"
                : ""
            }`}
          ></div>
        </div>

        {/* Right side - Trip information */}
        <div
          className="flex-1 flex flex-col justify-between"
          style={{ height: "158px" }}
        >
          {/* Top section - Company name */}
          <div>
            <h3 className="text-[#181818] font-bold text-xl text-left">
              {trip.bus.brand}
            </h3>
          </div>

          {/* Middle section - Time and locations */}
          <div>
            {/* Time and duration */}
            <div className="flex items-center gap-4 mb-2">
              <div className="text-[#2D5BFF] text-xl font-extrabold">
                {convertTimeToDisplay(trip.departure_time)}
              </div>
              <div className="flex items-center gap-2 flex-1">
                <div className="w-2 h-2 bg-[#2D5BFF] rounded-full"></div>
                <div className="flex-1 h-px border-t border-dotted border-gray-300"></div>
                <div className="text-[#5C5C5C] text-base">
                  {duration.toFixed(1)} giờ
                </div>
                <div className="flex-1 h-px border-t border-dotted border-gray-300"></div>
                <LocationPinIcon />
              </div>
              <div className="flex items-center gap-1">
                <div className="text-[#2D5BFF] text-xl font-extrabold">
                  {convertTimeToDisplay(trip.arrival_time)}
                </div>
                {/* <div className="text-[#6284FD] text-sm">
                  ({trip.arrival_date})
                </div> */}
              </div>
            </div>

            {/* Locations */}
            <div className="flex justify-between items-center">
              <div className="text-[#181818] text-base">
                {trip.departure_place.name}
              </div>
              <div className="text-[#181818] text-base text-right">
                {trip.dropoffs[0].location_name}
              </div>
            </div>
          </div>

          {/* Bottom section - Departure date and price */}
          <div className="flex justify-between items-center">
            <div className="text-[#5C5C5C] text-base">
              {t("ticketInfo.departureDate")}:{" "}
              <span className="text-[#2D5BFF] font-semibold">
                {t("day.monday")}, 28/07/2025
              </span>
            </div>
            <div className="text-[#181818] font-extrabold text-xl">
              {formatCurrency(trip.dropoffs[0].ticket_price)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface TicketInformationProps {
  trip: TripData | undefined;
  quantity: number;
  onQuantityChange: (delta: number) => void;
  totalAmount: number;
  formatCurrency: (amount: number) => string;
}

const TicketInformation: React.FC<TicketInformationProps> = ({
  trip,
  quantity,
  onQuantityChange,
  totalAmount,
  formatCurrency,
}) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-xl shadow-lg pt-5 px-10 h-full flex flex-col">
      <h2
        className="mb-10 pb-4 border-b border-gray-200"
        style={{ color: "#2D5BFF", fontSize: "32px", fontWeight: "800" }}
      >
        {t("ticketInfo.title")}
      </h2>

      {/* Bus Ticket Card */}
      {trip && <TripCard trip={trip} t={t} formatCurrency={formatCurrency} />}

      {/* Quantity Selector */}
      <div className="mt-15 mb-6">
        <h3 className="text-[#181818] text-xl font-extrabold text-left mb-4">
          {t("ticketInfo.quantity")}
        </h3>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => onQuantityChange(-1)}
            className="w-12 h-12 border-2 border-none flex items-center justify-center text-gray-600 rounded-lg transition-colors appearance-none"
            disabled={quantity <= 1}
            onMouseEnter={(e) => {
              if (quantity > 1) {
                e.currentTarget.style.backgroundColor = "#f9fafb";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "";
            }}
          >
            <MinusIcon />
          </button>
          <span className="text-xl w-30 h-12 bg-[#F8F8F8] p-4 rounded-lg font-bold text-gray-800 text-center flex items-center justify-center">
            {quantity}
          </span>
          <button
            onClick={() => onQuantityChange(1)}
            className="w-12 h-12 text-white flex items-center justify-center rounded-lg appearance-none border-0"
            style={{ backgroundColor: "#2D5BFF" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#1E4AE6";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#2D5BFF";
            }}
          >
            <PlushIcon />
          </button>
        </div>
      </div>

      {/* Total Amount */}
      <div className="pt-4" style={{ borderTop: "1px dashed #EDEDED" }}>
        <div className="text-center">
          <div className="text-[#747474] text-xl font-extrabold mb-2">
            {t("ticketInfo.totalAmount")}
          </div>
          <div className="text-[40px] font-extrabold text-[#FF7F37]">
            {formatCurrency(totalAmount)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketInformation;
