import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../api/axiosInstance";
import { GET_ALL_PLACES_API_ENDPOINT } from "../api/apiEndpoint";
import { QUERY_KEY } from "../api/keys";

// Define the Place type based on your API response
export interface Place {
  id: string;
  name: string;
  description?: string;
  address?: string;
  // Add other fields as needed based on your API response
}

// API function to fetch places
const fetchPlaces = async (): Promise<Place[]> => {
  const response = await axiosInstance.get(GET_ALL_PLACES_API_ENDPOINT);
  // Assuming the API returns data in a standard format
  // Adjust this based on your actual API response structure
  return response.data?.data || response.data || [];
};

// Query key for caching

export const usePlaces = () => {
  return useQuery({
    queryKey: [QUERY_KEY.PLACES_QUERY_KEY],
    queryFn: fetchPlaces,
  });
};
