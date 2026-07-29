import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../api/axiosInstance";
import { QUERY_KEY } from "../api/keys";

// Define the Trip data interface based on your API response
export interface TripData {
  id: string;
  departure_time: string;
  arrival_time: string;
  arrival_date: string;
  duration: string;
  departure_location: string;
  arrival_location: string;
  remainingTickets: number;
  departure_place: {
    id: string;
    name: string;
  };
  arrival_place: {
    id: string;
    name: string;
  };
  price: string;
  dropoffs: {
    id: string;
    ticket_price: number;
    duration_minutes: number;
    location_name: string;
    departure_date: string;
    arrival_place: {
      id: string;
      name: string;
    };
  }[];
  bus: {
    brand: string;
    bus_type: string;
    seats: string;
    images: {
      sizes: {
        original: string;
      };
    }[];
    fleet: {
      name: string;
      images: {
        sizes: {
          original: string;
        };
      }[];
    };
  };
}

// Define search parameters interface
export interface BookingSearchParams {
  fromPlaceId?: string;
  toPlaceId?: string;
  fromPlaceName?: string;
  toPlaceName?: string;
  departureDate?: string;
  numTickets?: number;
  departureTimeFrom?: string;
  departureTimeTo?: string;
  // Legacy fields for backward compatibility
  departureLocation?: string;
  arrivalLocation?: string;
}

// API function to fetch booking search results
const fetchBookingSearch = async (
  params: BookingSearchParams = {}
): Promise<TripData[]> => {
  const response = await axiosInstance.get("/api/v1/booking/search", {
    params,
  });

  // Assuming the API returns data in a standard format
  // Adjust this based on your actual API response structure
  return response.data?.data || response.data || [];
};

// Query key for caching
const getBookingSearchQueryKey = (params: BookingSearchParams) => [
  QUERY_KEY.BOOKING_SEARCH_QUERY_KEY,
  params,
];

export const useBookingSearch = (params: BookingSearchParams = {}) => {
  return useQuery({
    queryKey: getBookingSearchQueryKey(params),
    queryFn: () => fetchBookingSearch(params),
    // Enable the query only if we have toPlaceId (destination selected)
    enabled: !!params.toPlaceId,
  });
};
