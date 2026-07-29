import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  CreateFleetRequest,
  FleetQueryParams,
  PaginationParams,
  UpdateFleetRequest,
} from '@/lib/fleet-service'
import { fleetService } from '@/lib/fleet-service'

// Query keys
const FLEET_KEYS = {
  all: ['fleets'] as const,
  lists: () => [...FLEET_KEYS.all, 'list'] as const,
  list: (params: FleetQueryParams | PaginationParams) =>
    [...FLEET_KEYS.lists(), { params }] as const,
  details: () => [...FLEET_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...FLEET_KEYS.details(), id] as const,
}

// Hook to get all fleets with advanced filtering
export function useFleets(params: FleetQueryParams = {}) {
  return useQuery({
    queryKey: ['fleets', params],
    queryFn: () => fleetService.getFleets(params),
  })
}

// Legacy hook for backward compatibility
export function useFleetsLegacy(params: PaginationParams = {}) {
  return useQuery({
    queryKey: ['fleets-legacy', params],
    queryFn: () => fleetService.getFleetsLegacy(params),
  })
}

// Hook to get a specific fleet by ID
export function useFleetById(fleetId: string) {
  return useQuery({
    queryKey: ['fleet', fleetId],
    queryFn: () => fleetService.getFleetById(fleetId),
    staleTime: 0, // Không cache, luôn lấy dữ liệu mới nhất
  })
}

// Hook to create a new fleet
export function useCreateFleet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (fleetData: CreateFleetRequest) =>
      fleetService.createFleet(fleetData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fleets'] })
      queryClient.invalidateQueries({ queryKey: ['fleets-legacy'] })
    },
  })
}

// Hook to update a fleet
export function useUpdateFleet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      fleetId,
      updateData,
    }: {
      fleetId: string
      updateData: UpdateFleetRequest
    }) => fleetService.updateFleet(fleetId, updateData),
    onSuccess: (_, { fleetId }) => {
      queryClient.invalidateQueries({ queryKey: ['fleets'] })
      queryClient.invalidateQueries({ queryKey: ['fleets-legacy'] })
      queryClient.invalidateQueries({ queryKey: ['fleet', fleetId] })
    },
  })
}

// Hook to delete a fleet
export function useDeleteFleet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (fleetId: string) => fleetService.deleteFleet(fleetId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fleets'] })
      queryClient.invalidateQueries({ queryKey: ['fleets-legacy'] })
    },
  })
}

// Hook to activate a fleet
export function useActivateFleet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (fleetId: string) => fleetService.activateFleet(fleetId),
    onSuccess: (_, fleetId) => {
      queryClient.invalidateQueries({ queryKey: ['fleets'] })
      queryClient.invalidateQueries({ queryKey: ['fleets-legacy'] })
      queryClient.invalidateQueries({ queryKey: ['fleet', fleetId] })
    },
  })
}

// Hook to deactivate a fleet
export function useDeactivateFleet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (fleetId: string) => fleetService.deactivateFleet(fleetId),
    onSuccess: (_, fleetId) => {
      queryClient.invalidateQueries({ queryKey: ['fleets'] })
      queryClient.invalidateQueries({ queryKey: ['fleets-legacy'] })
      queryClient.invalidateQueries({ queryKey: ['fleet', fleetId] })
    },
  })
}

// Combined hook for fleet operations
export const useFleetOperations = () => {
  const createFleetMutation = useCreateFleet()
  const updateFleetMutation = useUpdateFleet()
  const deleteFleetMutation = useDeleteFleet()
  const activateFleetMutation = useActivateFleet()
  const deactivateFleetMutation = useDeactivateFleet()

  return {
    createFleet: createFleetMutation.mutate,
    updateFleet: updateFleetMutation.mutate,
    deleteFleet: deleteFleetMutation.mutate,
    activateFleet: activateFleetMutation.mutate,
    deactivateFleet: deactivateFleetMutation.mutate,
    isCreating: createFleetMutation.isPending,
    isUpdating: updateFleetMutation.isPending,
    isDeleting: deleteFleetMutation.isPending,
    isActivating: activateFleetMutation.isPending,
    isDeactivating: deactivateFleetMutation.isPending,
    createError: createFleetMutation.error,
    updateError: updateFleetMutation.error,
    deleteError: deleteFleetMutation.error,
    activateError: activateFleetMutation.error,
    deactivateError: deactivateFleetMutation.error,
  }
}
