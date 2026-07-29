import { useQuery } from '@tanstack/react-query'
import type { Place } from '@/types/place.types'
import { placesService } from '@/lib/places-service'

// Hook lấy tất cả địa điểm
export const usePlaces = () => {
  return useQuery<Array<Place>, Error>({
    queryKey: ['places'],
    queryFn: () => placesService.getAll(),
    staleTime: 10 * 60 * 1000, // 10 phút - data ít thay đổi
    gcTime: 15 * 60 * 1000, // 15 phút cache time
  })
}

// Hook tìm kiếm địa điểm
export const useSearchPlaces = (searchTerm: string, enabled = true) => {
  return useQuery<Array<Place>, Error>({
    queryKey: ['places', 'search', searchTerm],
    queryFn: () => placesService.search({ term: searchTerm }),
    enabled: enabled && searchTerm.trim().length > 0,
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000,
  })
}

// Hook lấy địa điểm theo ID
export const usePlace = (id: number) => {
  return useQuery<Place | null, Error>({
    queryKey: ['places', id],
    queryFn: () => placesService.getById(id),
    enabled: !!id && id > 0,
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  })
}
