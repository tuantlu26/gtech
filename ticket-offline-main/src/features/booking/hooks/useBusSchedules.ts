import { useQuery } from "@tanstack/react-query";
import {
  getAllBusSchedules,
  searchBusSchedules,
} from "~/features/booking/api/bus-schedules";
import type { SearchBusSchedulesParams } from "~/features/booking/api/bus-schedules";
import { QUERY_KEYS } from "../../../shared/hooks/queryKey";

export const queryKeys = {
  busSchedules: {
    lists: (busId?: string) => [QUERY_KEYS.BUS_SCHEDULES, "lists", busId],
    search: (params: SearchBusSchedulesParams) => [
      QUERY_KEYS.BUS_SCHEDULES,
      "search",
      params,
    ],
    detail: (id: string) => [QUERY_KEYS.BUS_SCHEDULES, "detail", id],
    all: [QUERY_KEYS.BUS_SCHEDULES],
  },
};

// Hook to get all bus schedules
export const useBusSchedules = (busId?: string) => {
  return useQuery({
    queryKey: queryKeys.busSchedules.lists(busId),
    queryFn: () => getAllBusSchedules(busId),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// Hook to search bus schedules
export const useSearchBusSchedules = (
  params: SearchBusSchedulesParams | null,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: params
      ? queryKeys.busSchedules.search(params)
      : [QUERY_KEYS.BUS_SCHEDULES, "search", "disabled"],
    queryFn: () => {
      if (!params) throw new Error("Search parameters are required");
      return searchBusSchedules(params);
    },
    enabled: enabled && !!params && !!params.fromPlaceId && !!params.toPlaceId,
    staleTime: 1000 * 60 * 2, // 2 minutes for search results
  });
};
