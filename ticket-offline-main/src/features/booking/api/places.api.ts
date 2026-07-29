import { axiosInstanceBus } from "~/shared/api/axiosInstance";

import {
  GET_ALL_PLACES_API_ENDPOINT,
  GET_PLACES_WITH_SCHEDULES_API_ENDPOINT,
  SEARCH_PLACES_API_ENDPOINT,
} from "~/shared/api/apiEndpoint";

const getAllPlaces = async () => {
  const response = await axiosInstanceBus.get(GET_ALL_PLACES_API_ENDPOINT);
  return response.data;
};

const searchPlaces = async (query: string) => {
  const response = await axiosInstanceBus.get(SEARCH_PLACES_API_ENDPOINT, {
    params: { term: query || "" },
  });
  return response.data;
};

const getPlacesWithSchedules = async () => {
  const response = await axiosInstanceBus.get(
    GET_PLACES_WITH_SCHEDULES_API_ENDPOINT
  );
  return response.data;
};

export { getAllPlaces, getPlacesWithSchedules, searchPlaces };
