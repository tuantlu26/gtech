import { useState } from "react";
import FilterDialog from "./filter-dialog";
import { ArrowRightIcon, FilterIcon, LocationPinIcon } from "./icons";
import {
  type BookingSearchParams,
  type TripData,
} from "../shared/hooks/useBookingSearch";
import { useTranslation } from "../hooks/useTranslation";
import { useNavigate } from "@tanstack/react-router";
import {
  calculateTripDuration,
  calculateArrivalDate,
  formatDisplayDate,
  convertTimeToDisplay,
} from "../shared/lib/utils";

// Trip card component
const TripCard = ({
  trip,
  t,
  onBookSeat,
  departureDate,
}: {
  trip: TripData;
  t: (key: string, options?: Record<string, unknown>) => string;
  onBookSeat: (tripId: string) => void;
  departureDate?: string;
}) => {
  // Calculate duration and check if it goes to next day
  const { duration } = calculateTripDuration(
    trip.departure_time,
    trip.arrival_time
  );

  // Format arrival date display
  const formatArrivalDate = () => {
    // If no date selected from calendar, use default display
    if (!departureDate || departureDate === "") {
      return trip.arrival_date ? `(${trip.arrival_date})` : "";
    }

    // Calculate actual arrival date based on selected departure date
    const actualArrivalDate = calculateArrivalDate(
      departureDate,
      trip.departure_time,
      trip.arrival_time
    );

    // Format the date for display (DD/MM/YYYY)
    const formattedDate = formatDisplayDate(actualArrivalDate);

    return `(${formattedDate})`;
  };

  return (
    <div className="bg-[#F4F9FF] rounded-xl p-10 mb-4">
      {/* Trip timeline section */}
      <div className="flex flex-col gap-2 mb-2">
        {/* Times and timeline */}
        <div className="flex items-center gap-4">
          {/* Departure time */}
          <div className="text-[#2D5BFF] font-extrabold text-xl leading-[1.4]">
            {convertTimeToDisplay(trip.departure_time)}
          </div>

          {/* Timeline with dotted line */}
          <div className="flex items-center gap-1 flex-1">
            <div className="w-4 h-4 bg-[#2D5BFF] rounded-full"></div>
            <div className="flex-1 h-px border-t-2 border-dotted border-[#D7D7D7]"></div>
            <div className="text-[#5C5C5C] text-base leading-[1.25]">
              {duration}
            </div>
            <div className="flex-1 h-px border-t-2 border-dotted border-[#D7D7D7]"></div>
            <LocationPinIcon />
          </div>

          {/* Arrival time */}
          <div className="flex items-center gap-1">
            <div className="text-[#2D5BFF] font-extrabold text-xl leading-[1.4]">
              {convertTimeToDisplay(trip.arrival_time)}
            </div>
            <div className={`text-base leading-[1.25] text-[#6284FD]`}>
              {formatArrivalDate()}
            </div>
          </div>
        </div>

        {/* Locations */}
        <div className="flex justify-between items-center">
          <div className="text-[#181818] text-left text-base leading-[1.25] w-40">
            {trip.departure_place.name}
          </div>
          <p className="text-[#2D5BFF] w-20 font-bold text-right text-base leading-[1.25]">
            Còn {trip.remainingTickets} vé
          </p>
          <div className="text-[#181818] text-base leading-[1.25] text-right w-48">
            {trip.dropoffs[0].arrival_place.name}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-[#EDEDED] mb-2"></div>

      {/* Vehicle details and actions */}
      <div className="flex items-end gap-4">
        {/* Left side - Vehicle image and details */}
        <div className="flex items-center gap-4 flex-1">
          {/* Vehicle image */}
          <div className="w-20 h-20 bg-white rounded-lg flex-shrink-0 overflow-hidden">
            {trip.bus.fleet.images || trip.bus.images ? (
              <img
                src={
                  trip.bus.images[0].sizes.original ||
                  trip.bus.fleet.images[0].sizes.original
                }
                alt={`${trip.bus.brand} ${trip.bus.bus_type}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  e.currentTarget.nextElementSibling?.classList.remove(
                    "hidden"
                  );
                }}
              />
            ) : null}
            <div
              className={`w-full h-full bg-white ${trip.bus.fleet.images || trip.bus.images ? "hidden" : ""}`}
            ></div>
          </div>

          {/* Price and vehicle specs */}
          <div className="flex flex-col">
            <div className="text-[#FF7F37] font-extrabold text-start text-xl leading-[1.4]">
              {trip.price}
            </div>
            <ul className="text-[#5C5C5C] text-start text-sm space-y-1 list-disc list-inside">
              <li>{trip.bus.fleet.name}</li>
              <li>{t(trip.bus.bus_type)}</li>
              <li>
                {trip.bus.seats} {t("trip.seats")}
              </li>
            </ul>
          </div>
        </div>

        {/* Right side - Action buttons */}
        <div className="flex gap-4">
          <button className="bg-[#ECF0FF] text-[#2D5BFF] font-extrabold text-sm leading-[1.14] tracking-[0.02em] px-4 py-2 rounded-lg hover:bg-[#D7E0FF] transition-colors">
            {t("trip.schedule")}
          </button>
          <button className="bg-[#ECF0FF] text-[#2D5BFF] font-extrabold text-sm leading-[1.14] tracking-[0.02em] px-4 py-2 rounded-lg hover:bg-[#D7E0FF] transition-colors">
            {t("trip.policy")}
          </button>
          <button
            onClick={() => onBookSeat(trip.id)}
            className="bg-[#2D5BFF] text-white font-extrabold text-sm leading-[1.14] tracking-[0.02em] px-4 py-2 rounded-lg hover:bg-[#1E4BD8] transition-colors flex items-center gap-2 cursor-pointer"
          >
            {t("trip.bookSeat")}
            <ArrowRightIcon />
          </button>
        </div>
      </div>
    </div>
  );
};

interface SelectSchedulesProps {
  trips: TripData[];
  isLoading: boolean;
  error: Error | null;
  handleFilterApply: (filters: {
    sortBy: string;
    departureTimes: string; // Changed to match FilterState
    vehicleTypes: string[];
  }) => void;
  searchParams: BookingSearchParams;
  hasSelectedDestination: boolean;
  selectedDate: string;
}

export default function SelectSchedules({
  trips,
  isLoading,
  error,
  handleFilterApply,
  searchParams,
  hasSelectedDestination,
  selectedDate,
}: SelectSchedulesProps) {
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleBookSeat = (tripId: string) => {
    navigate({
      to: "/information",
      search: {
        ...searchParams,
        tripId,
      },
    });
  };

  return (
    <div className="bg-white rounded-[20px] xl:h-[calc(100vh-280px)] flex flex-col">
      {/* Header - Fixed */}
      <div className="flex-shrink-0 p-6 border-b border-gray-200">
        <div className="flex items-center relative justify-center">
          <p className="text-[#2D5BFF] font-extrabold text-[32px]">
            {t("selectTrip")}
          </p>
          <button
            onClick={() => setIsFilterDialogOpen(true)}
            className="w-12 h-12 absolute right-4 -top-2 bg-[#ECF0FF] rounded-lg flex items-center justify-center hover:bg-gray-400 transition-colors appearance-none border-0"
          >
            <FilterIcon />
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto h-[calc(100vh-200px)] p-6">
        {/* No destination selected */}
        {!hasSelectedDestination && (
          <div className="flex items-center justify-center py-8">
            <div className="text-lg text-[#2D5BFF] ">
              Vui lòng chọn điểm đến
            </div>
          </div>
        )}

        {/* Loading state */}
        {hasSelectedDestination && isLoading && (
          <div className="flex items-center justify-center py-8">
            <div className="text-[#2D5BFF] text-lg">Đang tải chuyến xe...</div>
          </div>
        )}

        {/* Error state */}
        {hasSelectedDestination && error && (
          <div className="flex items-center justify-center py-8">
            <div className="text-lg text-red-500">
              Có lỗi xảy ra khi tải dữ liệu
            </div>
          </div>
        )}

        {/* Trip cards */}
        {hasSelectedDestination && !isLoading && !error && (
          <div className="space-y-4">
            {trips.length === 0 ? (
              <div className="text-center py-8 text-[#633c3c]">
                Không tìm thấy chuyến xe phù hợp với bộ lọc.
              </div>
            ) : (
              trips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  t={t}
                  onBookSeat={handleBookSeat}
                  departureDate={selectedDate}
                />
              ))
            )}
          </div>
        )}
      </div>

      {/* Filter Dialog */}
      <FilterDialog
        isOpen={isFilterDialogOpen}
        onClose={() => setIsFilterDialogOpen(false)}
        onApply={handleFilterApply}
      />
    </div>
  );
}
