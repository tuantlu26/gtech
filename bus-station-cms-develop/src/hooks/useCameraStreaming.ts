import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { StreamResponseDto } from '@/types/camera-device.types'
import { cameraStreamingService } from '@/lib/camera-streaming-service'

// Query keys để manage cache
const CAMERA_STREAMING_KEYS = {
  all: ['camera-streaming'] as const,
  streamStatus: (cameraId: string) =>
    [...CAMERA_STREAMING_KEYS.all, 'status', cameraId] as const,
  activeStream: (cameraId: string) =>
    [...CAMERA_STREAMING_KEYS.all, 'active', cameraId] as const,
}

/**
 * Hook để lấy stream status của camera (chỉ khi cần thiết)
 * @param cameraId - Camera ID
 * @param enabled - Có enable query không
 */
export const useCameraStreamStatus = (
  cameraId: string,
  enabled: boolean = false,
) => {
  return useQuery({
    queryKey: CAMERA_STREAMING_KEYS.streamStatus(cameraId),
    queryFn: () => cameraStreamingService.getStreamStatus(cameraId),
    enabled: enabled && Boolean(cameraId),
    retry: 2,
    retryDelay: 2000,
    staleTime: 30000, // Cache 30s
  })
}

/**
 * Hook để start stream cho camera
 */
export const useStartCameraStream = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cameraId: string) =>
      cameraStreamingService.startStream(cameraId),
    onSuccess: (data: StreamResponseDto, cameraId: string) => {
      // Cache kết quả start stream
      queryClient.setQueryData(
        CAMERA_STREAMING_KEYS.activeStream(cameraId),
        data,
      )

      // Invalidate camera devices để update is_streaming status
      queryClient.invalidateQueries({
        queryKey: ['camera-devices'],
      })
    },
    onError: (error: Error) => {
      console.error('Lỗi khi bắt đầu stream:', error)
    },
  })
}

/**
 * Hook để stop stream cho camera
 */
export const useStopCameraStream = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cameraId: string) =>
      cameraStreamingService.stopStream(cameraId),
    onSuccess: (_, cameraId: string) => {
      // Xóa cache active stream
      queryClient.removeQueries({
        queryKey: CAMERA_STREAMING_KEYS.activeStream(cameraId),
      })

      // Invalidate camera devices
      queryClient.invalidateQueries({
        queryKey: ['camera-devices'],
      })
    },
    onError: (error: Error) => {
      console.error('Lỗi khi dừng stream:', error)
    },
  })
}

/**
 * Hook để force stop stream cho camera
 */
export const useForceStopCameraStream = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cameraId: string) =>
      cameraStreamingService.forceStopStream(cameraId),
    onSuccess: (_, cameraId: string) => {
      // Xóa cache active stream
      queryClient.removeQueries({
        queryKey: CAMERA_STREAMING_KEYS.activeStream(cameraId),
      })

      // Invalidate camera devices
      queryClient.invalidateQueries({
        queryKey: ['camera-devices'],
      })
    },
    onError: (error: Error) => {
      console.error('Lỗi khi buộc dừng stream:', error)
    },
  })
}

/**
 * Hook để stop tất cả streams
 */
export const useStopAllCameraStreams = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => cameraStreamingService.stopAllStreams(),
    onSuccess: () => {
      // Xóa tất cả cache active streams
      queryClient.removeQueries({
        queryKey: CAMERA_STREAMING_KEYS.all,
      })

      // Invalidate camera devices
      queryClient.invalidateQueries({
        queryKey: ['camera-devices'],
      })
    },
    onError: (error: Error) => {
      console.error('Lỗi khi dừng tất cả streams:', error)
    },
  })
}

/**
 * Hook tổng hợp để manage stream cho một camera
 * @param cameraId - Camera ID
 */
export const useCameraStreamManager = (cameraId: string) => {
  const queryClient = useQueryClient()
  const [hasAttemptedStart, setHasAttemptedStart] = useState(false)
  const [startError, setStartError] = useState<Error | null>(null)

  // Lấy cached stream data từ start stream API
  const activeStreamData = queryClient.getQueryData<StreamResponseDto>(
    CAMERA_STREAMING_KEYS.activeStream(cameraId),
  )

  const startStream = useStartCameraStream()
  const stopStream = useStopCameraStream()
  const forceStopStream = useForceStopCameraStream()

  // Helper functions
  const handleStartStream = () => {
    if (cameraId && !startStream.isPending) {
      setStartError(null)
      setHasAttemptedStart(true)
      startStream.mutate(cameraId, {
        onError: (error) => {
          console.log('errorerror', error)
          setStartError(error)
        },
      })
    }
  }

  const handleStopStream = () => {
    if (cameraId) {
      stopStream.mutate(cameraId, {
        onSuccess: () => {
          setHasAttemptedStart(false)
          setStartError(null)
        },
      })
    }
  }

  const handleForceStopStream = () => {
    if (cameraId) {
      forceStopStream.mutate(cameraId, {
        onSuccess: () => {
          setHasAttemptedStart(false)
          setStartError(null)
        },
      })
    }
  }

  // Reset attempt state khi camera thay đổi
  if (hasAttemptedStart && !cameraId) {
    setHasAttemptedStart(false)
    setStartError(null)
  }

  // Computed states
  const isStreaming = activeStreamData?.isActive || false
  const streamUrl = activeStreamData?.streamUrl || null
  const isLoading =
    startStream.isPending || stopStream.isPending || forceStopStream.isPending

  return {
    // Data
    streamStatus: activeStreamData,
    isStreaming,
    streamUrl,
    hasAttemptedStart,

    // Loading states
    isLoading,
    isStarting: startStream.isPending,
    isStopping: stopStream.isPending,
    isForceStopping: forceStopStream.isPending,

    // Error states
    error: startError || stopStream.error || forceStopStream.error,
    startError,

    // Actions
    startStream: handleStartStream,
    stopStream: handleStopStream,
    forceStopStream: handleForceStopStream,

    // Reset functions
    resetAttempt: () => {
      setHasAttemptedStart(false)
      setStartError(null)
    },
  }
}

/**
 * Hook để manage multiple camera streams
 * @param cameraIds - Array of camera IDs
 */
export const useMultipleCameraStreams = (cameraIds: Array<string>) => {
  const stopAllStreams = useStopAllCameraStreams()

  // Get managers for all cameras
  const streamManagers = cameraIds.map((cameraId) => ({
    cameraId,
    ...useCameraStreamManager(cameraId),
  }))

  // Computed states
  const activeStreams = streamManagers.filter((manager) => manager.isStreaming)
  const totalActiveStreams = activeStreams.length
  const isAnyStreaming = totalActiveStreams > 0

  const handleStopAllStreams = () => {
    stopAllStreams.mutate()
  }

  return {
    // Data
    streamManagers,
    activeStreams,
    totalActiveStreams,
    isAnyStreaming,

    // Loading states
    isStoppingAll: stopAllStreams.isPending,

    // Error states
    stopAllError: stopAllStreams.error,

    // Actions
    stopAllStreams: handleStopAllStreams,
  }
}
