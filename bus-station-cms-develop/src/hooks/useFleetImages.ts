import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fleetService } from '@/lib/fleet-service'

// Query keys for fleet images
const FLEET_IMAGE_KEYS = {
  all: ['fleet-images'] as const,
  fleetImages: (fleetId: string) => [...FLEET_IMAGE_KEYS.all, fleetId] as const,
}

// Hook to get all images for a specific fleet
export function useFleetImages(fleetId: string) {
  return useQuery({
    queryKey: ['fleet-images', fleetId],
    queryFn: () => fleetService.getFleetImages(fleetId),
  })
}

// Hook to upload fleet image
export function useUploadFleetImage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ fleetId, file }: { fleetId: string; file: File }) =>
      fleetService.uploadFleetImage(fleetId, file),
    onSuccess: (_, { fleetId }) => {
      queryClient.invalidateQueries({ queryKey: ['fleet-images', fleetId] })
    },
  })
}

// Hook to delete fleet image
export function useDeleteFleetImage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ fleetId, imageId }: { fleetId: string; imageId: string }) =>
      fleetService.deleteFleetImage(fleetId, imageId),
    onSuccess: (_, { fleetId }) => {
      queryClient.invalidateQueries({ queryKey: ['fleet-images', fleetId] })
    },
  })
}

// Hook to reorder fleet images
export function useReorderFleetImages() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      fleetId,
      imageIds,
    }: {
      fleetId: string
      imageIds: Array<string>
    }) => fleetService.reorderFleetImages(fleetId, imageIds),
    onSuccess: (_, { fleetId }) => {
      queryClient.invalidateQueries({ queryKey: ['fleet-images', fleetId] })
    },
  })
}

// Combined hook for fleet image operations
export const useFleetImageOperations = () => {
  const uploadMutation = useUploadFleetImage()
  const deleteMutation = useDeleteFleetImage()
  const reorderMutation = useReorderFleetImages()

  return {
    uploadImage: uploadMutation.mutate,
    deleteImage: deleteMutation.mutate,
    reorderImages: reorderMutation.mutate,
    isUploading: uploadMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isReordering: reorderMutation.isPending,
    uploadError: uploadMutation.error,
    deleteError: deleteMutation.error,
    reorderError: reorderMutation.error,
    uploadProgress: uploadMutation.isPending
      ? 'uploading'
      : uploadMutation.isSuccess
        ? 'success'
        : 'idle',
  }
}
