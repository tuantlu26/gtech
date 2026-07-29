import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Camera,
  CirclePlayIcon,
  RefreshCw,
  StarIcon,
  Volume2,
} from 'lucide-react'
import { NotConnectedIcon } from '../ui/icons'
import type {
  CameraDevice,
  StartRecordingDto,
} from '@/types/camera-device.types'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cameraSocketService } from '@/lib/camera-socket.service'

interface CameraStreamItemProps {
  pageSize: number
  camera: CameraDevice
  onCameraClick: (id: string) => void
  lastClickedCameraId?: string
  index: number
  favoriteIds?: Array<string>
  onToggleFavorite?: (id: string) => void
}

export const CameraStreamItem: React.FC<CameraStreamItemProps> = ({
  pageSize,
  camera,
  onCameraClick,
  lastClickedCameraId,
  index: _index,
  favoriteIds = [],
  onToggleFavorite,
}) => {
  // Simplified state management
  const [currentFrame, setCurrentFrame] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [streamError, setStreamError] = useState<string | null>(null)
  const [isRecording, setIsRecording] = useState(false)

  // Refs for tracking
  const imgRef = useRef<HTMLImageElement | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const isInitialized = useRef(false)
  const retryAttempts = useRef(0)
  const maxRetries = 3

  // Derive state from service instead of maintaining duplicate state
  // const connectionState = cameraSocketService.getConnectionState(
  //   camera.username,
  // )
  const isStreaming = cameraSocketService.isCameraConnected(camera.username)

  // Xử lý frame data từ WebSocket
  const handleStreamData = useCallback(
    (data: { cameraId: string; imageData: string; timestamp: number }) => {
      if (data.cameraId === camera.username) {
        setCurrentFrame(`data:image/jpeg;base64,${data.imageData}`)
        setStreamError(null)
        setIsLoading(false)
      }
    },
    [camera.username],
  )

  // Xử lý lỗi stream
  const handleStreamError = useCallback((error: string) => {
    setStreamError(error)
    setIsLoading(false)
  }, [])

  // Unified stream initialization
  const initializeStream = useCallback(async () => {
    if (isInitialized.current || isLoading) return

    setIsLoading(true)
    setStreamError(null)

    try {
      // Start stream from API
      const response = await cameraSocketService.startStream(camera.username)

      if (!response.success) {
        throw new Error(response.message || 'Failed to start stream')
      }

      // Subscribe to WebSocket for frames
      cameraSocketService.subscribeToCamera(
        camera.username,
        handleStreamData,
        handleStreamError,
      )

      isInitialized.current = true
      retryAttempts.current = 0
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error'
      setStreamError(errorMessage)

      // Retry logic
      if (retryAttempts.current < maxRetries) {
        retryAttempts.current++
        setTimeout(() => {
          initializeStream()
        }, 1000 * retryAttempts.current) // Incremental delay
      }
    } finally {
      setIsLoading(false)
    }
  }, [camera.username, isLoading, handleStreamData, handleStreamError])

  // Initialize stream when component mounts
  useEffect(() => {
    // Kiểm tra xem camera đã connected và có stream chưa
    const isConnected = cameraSocketService.isCameraConnected(camera.username)
    const isSubscribed = cameraSocketService.isCameraSubscribed(camera.username)
    const hasCallback = cameraSocketService.hasActiveCallback(camera.username)

    if (isConnected && isSubscribed && !hasCallback) {
      // Camera đã connected và subscribed nhưng không có callback
      // Chỉ cần resubscribe callback, không cần reconnect
      const resubscribed = cameraSocketService.resubscribeCallback(
        camera.username,
        handleStreamData,
        handleStreamError,
      )

      if (resubscribed) {
        console.log(`Resubscribed callback for camera ${camera.username}`)
        isInitialized.current = true
        return
      }
    }

    // Nếu chưa connected hoặc chưa có callback, thì khởi tạo stream
    if (!isConnected && !isInitialized.current) {
      console.log(`Initializing stream for camera ${camera.username}`)
      initializeStream()
    }

    // Cleanup khi component unmount - chỉ remove callback
    return () => {
      console.log(`Component unmount for camera ${camera.username}`)
      if (isInitialized.current) {
        cameraSocketService.removeCallback(camera.username)
        isInitialized.current = false
      }
    }
  }, [camera.username])

  // Global cleanup only when page unloads
  useEffect(() => {
    if (!(window as any).__cameraCleanupAdded) {
      const handleBeforeUnload = () => {
        cameraSocketService.cleanup()
      }

      window.addEventListener('beforeunload', handleBeforeUnload)
      ;(window as any).__cameraCleanupAdded = true
    }
  }, [])

  // Manual start/stop control
  const handleStartStop = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()

      if (isStreaming) {
        // Stop stream - chỉ remove callback, không unsubscribe
        cameraSocketService.stopStream(camera.username)
        cameraSocketService.unsubscribeFromCamera(camera.username)
        cameraSocketService.removeCallback(camera.username)
        setCurrentFrame(null)
        setStreamError(null)
        isInitialized.current = false
        console.log(`Manually stopped stream for camera ${camera.username}`)
      } else {
        // Start stream
        retryAttempts.current = 0
        console.log(`Manually starting stream for camera ${camera.username}`)
        initializeStream()
      }
    },
    [isStreaming, camera.username, initializeStream],
  )

  // Xử lý record camera
  const handleRecord = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation()

      try {
        if (!isRecording) {
          // Bắt đầu record
          const options: StartRecordingDto = {
            quality: 'medium',
            segmentDuration: 300, // 5 phút
          }

          const response = await cameraSocketService.startRecording(
            camera.username,
            options,
          )
          if (response.success) {
            setIsRecording(true)
          } else {
            console.error('Failed to start recording:', response.message)
          }
        } else {
          // Dừng record
          const response = await cameraSocketService.stopRecording(
            camera.username,
          )
          if (response.success) {
            setIsRecording(false)
          } else {
            console.error('Failed to stop recording:', response.message)
          }
        }
      } catch (error) {
        console.error('Error handling record:', error)
      }
    },
    [camera.username, isRecording],
  )

  // Utility functions
  const handleSelfie = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      const img = imgRef.current
      if (!img || !currentFrame) return

      // Tạo canvas với kích thước thực của ảnh
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth || img.width
      canvas.height = img.naturalHeight || img.height
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // Vẽ frame hiện tại lên canvas
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      // Chuyển canvas thành blob
      canvas.toBlob(
        (blob) => {
          if (!blob) return

          // Tạo URL và link tải về
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          // Tạo tên file với timestamp
          const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
          a.download = `${camera.name || 'camera'}_${timestamp}.png`

          // Thêm link vào DOM, click để tải về và xóa link
          document.body.appendChild(a)
          a.click()

          // Cleanup
          setTimeout(() => {
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
          }, 100)
        },
        'image/png',
        1.0,
      ) // Chất lượng 100%
    },
    [camera.name, currentFrame],
  )

  const handleFullscreen = useCallback(() => {
    const el = cardRef.current
    if (!el) return

    try {
      if ('requestFullscreen' in el) {
        el.requestFullscreen()
      } else if ('webkitRequestFullscreen' in el) {
        ;(el as any).webkitRequestFullscreen()
      }
    } catch (error) {
      console.error('Fullscreen error:', error)
    }
  }, [])

  // Placeholder handlers for future features
  const handleVolume = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      console.log('Volume control for camera:', camera.id)
    },
    [camera.id],
  )

  // Determine display status
  const getDisplayStatus = useCallback(() => {
    if (isLoading) return 'connecting'
    if (streamError) return 'error'
    if (isStreaming) return 'streaming'
    if (!camera.is_active) return 'inactive'
    return 'disconnected'
  }, [isLoading, streamError, isStreaming, camera.is_active])

  const displayStatus = getDisplayStatus()

  // Render content based on status
  const renderContent = () => {
    if (displayStatus === 'streaming' && currentFrame) {
      return (
        <img
          ref={imgRef}
          src={currentFrame}
          alt={camera.name}
          className="w-full h-full object-contain"
          loading="lazy"
        />
      )
    }

    const statusMessages = {
      connecting: 'Đang kết nối...',
      error: 'Lỗi kết nối',
      inactive: 'Camera không hoạt động',
      disconnected: 'Chưa kết nối',
      streaming: 'Đang tải video...',
    }

    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#EFEFEF] text-[#8A8A8A]">
        <NotConnectedIcon />
        <p className="mt-2 font-bold">{camera.name}</p>
        <p className="text-sm">{statusMessages[displayStatus]}</p>
      </div>
    )
  }

  const sizeIcon = pageSize === 16 ? '16px' : '24px'

  return (
    <div
      ref={cardRef}
      className={`relative group cursor-pointer overflow-hidden transition-all flex items-center justify-center bg-black rounded ${
        isRecording ? 'border-red-500 border-2' : ''
      } ${
        lastClickedCameraId === camera.id
          ? 'ring-1 ring-blue-500 border-blue-500'
          : 'border-gray-200'
      }`}
      onClick={() => onCameraClick(camera.id)}
      onDoubleClick={handleFullscreen}
      style={{ width: '100%', aspectRatio: '16/9' }}
    >
      {renderContent()}

      {/* Favorite button */}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className={`absolute top-2 right-2 transition-colors ${
                favoriteIds.includes(camera.id)
                  ? 'text-[#FF7F37]'
                  : 'text-white hover:text-yellow-200'
              }`}
              onClick={
                onToggleFavorite ? () => onToggleFavorite(camera.id) : undefined
              }
            >
              {favoriteIds.includes(camera.id) ? (
                <StarIcon
                  style={{ width: sizeIcon, height: sizeIcon }}
                  className="text-yellow-500"
                  fill="currentColor"
                />
              ) : (
                <StarIcon
                  style={{ width: sizeIcon, height: sizeIcon }}
                  className="text-white"
                />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent>
            {favoriteIds.includes(camera.id)
              ? 'Bỏ yêu thích'
              : 'Thêm vào yêu thích'}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {isRecording && (
        <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-md">
          <p>Đang ghi ...</p>
        </div>
      )}

      {/* Bottom info overlay (hidden on hover) */}
      <div
        className="absolute bottom-0 left-0 w-full group-hover:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.6) 100%)',
          borderBottomLeftRadius: '4px',
          borderBottomRightRadius: '4px',
        }}
      >
        <div className="flex justify-between items-center text-white text-sm font-bold px-2 py-1">
          <p className="truncate flex-1 mr-2">{camera.name}</p>
          <div
            className={`w-3 h-3 rounded-full ${
              displayStatus === 'streaming' ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
        </div>
      </div>

      {/* Control buttons (shown on hover) */}
      <div
        className="absolute bottom-0 left-0 w-full hidden group-hover:flex items-center justify-end px-2 py-1"
        style={{
          background: 'rgba(0,0,0,0.6)',
          borderBottomLeftRadius: '4px',
          borderBottomRightRadius: '4px',
        }}
      >
        <div className="flex gap-4">
          <button
            type="button"
            className="hover:scale-110 transition-transform"
            onClick={handleStartStop}
            title="Kết nối lại"
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <RefreshCw
                      style={{ width: sizeIcon, height: sizeIcon }}
                      className="text-white"
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Kết nối lại</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </button>
          <button
            type="button"
            className="hover:scale-110 transition-transform"
            onClick={handleSelfie}
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <Camera
                      style={{ width: sizeIcon, height: sizeIcon }}
                      className="text-white"
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Chụp Ảnh</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </button>
          <button
            type="button"
            className={`hover:scale-110 transition-transform `}
            onClick={handleRecord}
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <CirclePlayIcon
                      width={sizeIcon}
                      height={sizeIcon}
                      fill={isRecording ? 'red' : 'white'}
                      stroke={isRecording ? 'red' : 'white'}
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isRecording ? 'Dừng ghi' : 'Bắt đầu ghi'}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </button>
          <button
            type="button"
            className="hover:scale-110 transition-transform"
            onClick={handleVolume}
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <Volume2
                      style={{ width: sizeIcon, height: sizeIcon }}
                      className="text-white"
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Âm lượng</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </button>
        </div>
      </div>

      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="text-white text-sm animate-pulse">
            Đang kết nối...
          </div>
        </div>
      )}
    </div>
  )
}
