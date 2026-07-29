import { useEffect, useState } from 'react'
import { Download, PlayIcon, X } from 'lucide-react'
import type { RecordingFile } from '@/types/camera-device.types'
import { cameraSocketService } from '@/lib/camera-socket.service'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { CustomModal } from '@/components/ui/custom-modal'

const CameraPlaybackDev = () => {
  const [recordings, setRecordings] = useState<Array<RecordingFile>>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedVideo, setSelectedVideo] = useState<{
    url: string
    fileName: string
  } | null>(null)

  useEffect(() => {
    const fetchRecordings = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const response = await cameraSocketService.getRecordings()
        if (response.success) {
          setRecordings(response.data.camera)
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to fetch recordings',
        )
      } finally {
        setIsLoading(false)
      }
    }

    fetchRecordings()
  }, [])

  // Xử lý xem video
  const handlePlay = (filePath: string, fileName: string) => {
    // Lấy phần path sau /recordings/
    const relativePath = filePath.split('/recordings/')[1]
    if (!relativePath) return

    // Tạo URL để xem video
    const videoUrl = `${cameraSocketService.getBaseUrl()}api/recordings/${relativePath}/download`
    setSelectedVideo({
      url: videoUrl,
      fileName,
    })
  }

  // Xử lý tải video về
  const handleDownload = async (filePath: string, fileName: string) => {
    try {
      // Lấy phần path sau /recordings/
      const relativePath = filePath.split('/recordings/')[1]
      if (!relativePath) return

      const videoUrl = `${cameraSocketService.getBaseUrl()}api/recordings/${relativePath}/download`

      // Fetch video với authorization
      const response = await fetch(videoUrl, {
        headers: {
          Authorization: `Bearer ${cameraSocketService.getToken()}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to download video')
      }

      // Tạo blob từ response
      const blob = await response.blob()

      // Tạo URL từ blob
      const url = window.URL.createObjectURL(blob)

      // Tạo thẻ a để tải về
      const link = document.createElement('a')
      link.href = url
      link.download = fileName // Set tên file
      document.body.appendChild(link)
      link.click()

      // Cleanup
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading video:', error)
    }
  }

  if (isLoading) {
    return <div className="p-4">Đang tải danh sách video...</div>
  }

  if (error) {
    return <div className="p-4 text-red-500">Lỗi: {error}</div>
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-4 p-4">
        {recordings.map((recording) => (
          <div
            key={recording.fileName}
            className="relative group cursor-pointer overflow-hidden transition-all flex items-center justify-center bg-black rounded border border-gray-200"
            style={{ width: '100%', aspectRatio: '16/9' }}
          >
            {/* Thumbnail (có thể thay bằng ảnh thật sau) */}
            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
              <span className="text-white text-sm">{recording.cameraId}</span>
            </div>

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
                <p className="truncate flex-1 mr-2">{recording.fileName}</p>
                <p>{(recording.fileSize / 1024 / 1024).toFixed(2)} MB</p>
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
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="hover:scale-110 transition-transform text-white"
                        onClick={() =>
                          handlePlay(recording.filePath, recording.fileName)
                        }
                      >
                        <PlayIcon
                          style={{
                            width: '22px',
                            height: '22px',
                          }}
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Xem video</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="hover:scale-110 transition-transform text-white"
                        onClick={() =>
                          handleDownload(recording.filePath, recording.fileName)
                        }
                      >
                        <Download
                          style={{
                            width: '22px',
                            height: '22px',
                          }}
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Tải về</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Video Player Modal */}
      <CustomModal
        isOpen={!!selectedVideo}
        onClose={() => setSelectedVideo(null)}
        className="max-w-4xl p-0 overflow-hidden bg-black"
      >
        <div className="relative">
          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-md">
            {selectedVideo?.fileName}
          </div>
          <button
            type="button"
            className="absolute top-2 right-2 text-white hover:text-gray-300 z-10"
            onClick={() => setSelectedVideo(null)}
          >
            <X className="w-6 h-6" />
          </button>
          {selectedVideo && (
            <video
              src={selectedVideo.url}
              controls
              autoPlay
              className="w-full h-full"
              style={{ maxHeight: '100vh' }}
            >
              <track kind="captions" />
            </video>
          )}
        </div>
      </CustomModal>
    </>
  )
}

export default CameraPlaybackDev
