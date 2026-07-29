import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "~/lib/queryKeys";
import { usePlaces } from "./usePlaces";
import { Place } from "../api/places.types";

// The list of popular destination names. We will find their real IDs from the API.
const POPULAR_PLACE_NAMES = [
  "Hà Tĩnh",
  "Thanh Hóa",
  "Bắc Giang",
  "Hải Phòng",
  "Yên Bái",
  "Bắc Ninh",
  "Hải Dương",
  "Hưng Yên",
];

/**
 * Hook to get a list of popular destination places with their real IDs.
 * It depends on the main `usePlaces` hook to get the full list of places first.
 *
 * @returns An object from useQuery with data, isLoading, etc.
 */
export const usePopularPlaces = () => {
  const { data: allPlaces, isLoading: isLoadingAllPlaces } = usePlaces();

  return useQuery({
    queryKey: queryKeys.places.popular(),
    queryFn: () => {
      // If the main places list isn't loaded, return an empty array.
      if (!allPlaces) {
        return [];
      }

      // Map the popular names to the actual Place objects from the allPlaces list.
      const popularPlacesWithRealIds = POPULAR_PLACE_NAMES.map((name) => {
        return allPlaces.find(
          (place: Place) => place.name.toLowerCase() === name.toLowerCase()
        );
      }).filter((place): place is Place => !!place); // Filter out any not found and use a type guard.

      return popularPlacesWithRealIds;
    },
    // This query is only enabled once the main `allPlaces` list has been successfully fetched.
    enabled: !isLoadingAllPlaces && !!allPlaces,
    staleTime: 1000 * 60 * 60, // 1 hour, popular places data is derived and stable.
  });
};
