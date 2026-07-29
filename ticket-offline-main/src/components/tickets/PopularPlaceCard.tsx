import React from "react";
import { formatPrice, formatTimeNoSeconds } from "~/lib/utils";
import TicketCard from "./TicketCard"; // Assuming TicketCard is in the same folder

// Define a more specific type for a bus schedule based on what TicketCard and the UI needs
interface BusSchedule {
  id: number;
  departure_time: string;
  arrival_time: string;
  remainingTickets: number;
  bus: {
    brand: string;
    fleet: {
      name: string;
      images?: { sizes: { original: string } }[];
    };
  };
  dropoffs: {
    location_name: string;
    ticket_price: number;
  }[];
  // Add 'type' if it's used to distinguish departure/return tickets
  type?: "departure" | "return";
}

interface PopularPlaceCardProps {
  place: {
    id: number;
    arrival_place: {
      name: string;
    };
    schedules: BusSchedule[];
    dropoff_locations: any[];
  };
  selectedTickets: {
    departure?: BusSchedule;
    return?: BusSchedule;
  };
  onSelectTicket: (ticket: BusSchedule) => void;
  isExpanded: boolean;
  onExpand: () => void;
}

// Hàm lấy giá vé thấp nhất trong place.dropoff_locations
function getMinTicketPrice(place: any): number | undefined {
  if (!place?.dropoff_locations || place.dropoff_locations.length === 0)
    return undefined;
  // Lọc ra các dropoff có ticket_price hợp lệ
  const prices = place.dropoff_locations
    .map((d: any) => Number(d.ticket_price))
    .filter((p: number) => !isNaN(p));
  if (prices.length === 0) return undefined;
  return Math.min(...prices);
}

// Hàm lấy thời gian khởi hành (departure_time) sớm nhất trong place.schedules
function getEarliestDepartureTime(place: any): string | undefined {
  if (!place?.schedules || place.schedules.length === 0) return undefined;
  // Lọc ra các departure_time hợp lệ
  const times = place.schedules
    .map((s: any) => s.departure_time)
    .filter((t: string) => !!t)
    .sort(); // ISO time string so sort() là đủ
  return times[0];
}

const PopularPlaceCard: React.FC<PopularPlaceCardProps> = ({
  place,
  selectedTickets,
  onSelectTicket,
  isExpanded,
  onExpand,
}) => {
  // Avoid errors if bus_schedules is empty or not present
  if (!place.schedules || place.schedules?.length === 0) {
    return null; // Or render a disabled/alternative state
  }

  const earliestDepartureTime = getEarliestDepartureTime(place);
  const minTicketPrice = getMinTicketPrice(place);

  const ticketsShow = place.dropoff_locations?.map((dropoff: any) => {
    const scheduleDropoff = place.schedules?.find(
      (schedule: any) => schedule.id === dropoff.bus_schedule_id
    );
    return {
      ...scheduleDropoff,
      dropoffs: [dropoff],
      bus_schedule_id: scheduleDropoff?.id,
    };
  });

  return (
    <div
      className={`bg-white rounded-lg transition-all w-full ${isExpanded ? "ring-1 ring-amber-500" : ""}`}
    >
      <button
        type="button"
        onClick={onExpand}
        className={`grid grid-cols-3 gap-4 items-center px-3 py-1.5 shadow-sm transition-all hover:ring-2 hover:ring-amber-400 w-full text-left ${isExpanded ? "bg-[#FFECE1] rounded-t-lg" : "bg-white rounded-lg"}`}
      >
        {/* Place Name & Count */}
        <div className="col-span-1">
          <p className="font-bold text-base text-gray-900 truncate">
            {place.arrival_place.name}
          </p>
          <p className="text-sm text-blue-600">{place.schedules.length} xe</p>
        </div>

        {/* Departure Time */}
        <div className="col-span-1 text-center">
          <p className="text-sm text-gray-600">
            Khởi hành từ{" "}
            <span className="font-bold text-gray-900">
              {formatTimeNoSeconds(earliestDepartureTime ?? "")}
            </span>
          </p>
        </div>

        {/* Price */}
        <div className="col-span-1 text-right">
          <p className="text-sm text-gray-600">
            Giá từ{" "}
            <span className="font-bold text-gray-900">
              {formatPrice(minTicketPrice ?? 0)}
            </span>
          </p>
        </div>
      </button>

      {/* Expanded section with ticket cards */}
      {isExpanded && (
        <div className="p-2 flex flex-col gap-2">
          {ticketsShow.map((ticket: any) => {
            return (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onSelect={onSelectTicket}
                isSelected={
                  ticket.type === "return"
                    ? String(selectedTickets.return?.id) === ticket.id
                    : String(selectedTickets.departure?.id) === ticket.id
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PopularPlaceCard;
