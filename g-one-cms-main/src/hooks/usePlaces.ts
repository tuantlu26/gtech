import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from '../api/axiosInstance';

const getAllPlaces = async () => {
  const response = await axiosInstance.get('/api/v1/places');
  return response.data;
};

export const usePlaces = () => {
  return useQuery({
    queryKey: ['places'],
    queryFn: getAllPlaces,
  });
};
