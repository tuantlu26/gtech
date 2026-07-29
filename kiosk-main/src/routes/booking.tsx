import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import "../App.css";
import PlaceFrom from "../components/place-from";
import SelectSchedules from "../components/select-schedules";
import CalendarSchedule from "../components/calendar-schedule";
import {
  useBookingSearch,
  type BookingSearchParams,
} from "../shared/hooks/useBookingSearch";

export const Route = createFileRoute("/booking")({
  component: Schedules,
});

function Schedules() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [searchFilters, setSearchFilters] = useState<{
    sortBy: string;
    departureTimes: string[];
    vehicleTypes: string[];
  }>({
    sortBy: "default",
    departureTimes: [],
    vehicleTypes: [],
  });
  console.log("🚀 ===== searchFilters:", searchFilters);

  // Search parameters for the API - only create when destination is selected
  const searchParams: BookingSearchParams | null = selectedPlace
    ? {
        fromPlaceId: "24", // Default fromPlaceId
        toPlaceId: selectedPlace.id,
        fromPlaceName: "Hà Nội",
        toPlaceName: selectedPlace.name,
        departureDate: selectedDate || "2024-12-05", // Use selected date or default
        numTickets: 1,
        // departureTimeFrom: searchFilters.departureTimes[0] || "",
        // departureTimeTo: searchFilters.departureTimes[1] || "",
      }
    : null;

  // Use the booking search hook - only when searchParams is available
  const {
    data: trips = [],
    isLoading,
    error,
  } = useBookingSearch(searchParams || {});

  const handleFilterApply = (filters: {
    sortBy: string;
    departureTimes: string; // Changed from string[] to string
    vehicleTypes: string[];
  }) => {
    // Parse the departure time range string into an array
    let departureTimesArray: string[] = [];
    if (filters.departureTimes) {
      // Split "00:00 - 06:00" into ["00:00", "06:00"]
      departureTimesArray = filters.departureTimes.split(" - ");
    }

    // Update search filters with parsed time range
    setSearchFilters({
      ...filters,
      departureTimes: departureTimesArray,
    });
  };

  return (
    <div className="p-10 space-y-5">
      <CalendarSchedule onDateSelect={setSelectedDate} />
      <div className="xl:flex justify-between space-y-5 xl:space-y-0 gap-10 w-full">
        <div className="xl:w-1/2">
          <PlaceFrom
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            onPlaceSelect={setSelectedPlace}
          />
        </div>
        <div className="xl:w-1/2">
          <SelectSchedules
            trips={trips}
            isLoading={isLoading}
            error={error}
            handleFilterApply={handleFilterApply}
            searchParams={searchParams || {}}
            hasSelectedDestination={!!selectedPlace}
            selectedDate={selectedDate}
          />
        </div>
      </div>
    </div>
  );
}
