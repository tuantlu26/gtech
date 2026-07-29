import React, { useRef } from 'react'
import {
  CloseCameraIcon,
  DropdownIcon,
  FullOneCameraIcon,
  ShowCameraAreaIcon,
} from '@/components/ui/icons'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

// cameras: Array<{ label, icon, count, cameras: Array<{ id, name, image }> }>
export default function CameraGrid({
  cameraGroups,
  viewMode,
  fullCameraId,
}: {
  cameraGroups: Array<{
    label: string
    icon?: React.ReactNode
    count: number
    cameras: Array<{
      id: number
      name: string
      image: string
      icons?: Array<{
        icon: React.ReactNode
        color: string
        label?: string
        title?: string
      }>
    }>
    badgeColor: string
  }>
  fullCameraId?: number | null
  viewMode: 'behavior' | 'area'
}) {
  // Tạo mảng ref cho từng camera
  const cardRefs = useRef<Array<HTMLDivElement | null>>([])
  const [expandedGroupIdx, setExpandedGroupIdx] = React.useState<number | null>(
    null,
  )

  const handleToggleExpand = (groupIdx: number) => {
    setExpandedGroupIdx((prev) => (prev === groupIdx ? null : groupIdx))
  }

  // Xử lý khi bấm xem full 1 camera
  const handleFullscreen = (idx: number) => {
    const el = cardRefs.current[idx]
    if (el) {
      if (el.requestFullscreen) {
        el.requestFullscreen()
      } else if ((el as any).webkitRequestFullscreen) {
        ;(el as any).webkitRequestFullscreen()
      }
    }
  }

  // Sau khi render, nếu có fullCameraId thì mở fullscreen camera đó
  React.useEffect(() => {
    if (fullCameraId != null) {
      // Tìm index của camera có id = fullCameraId
      let foundIdx: number | undefined
      cameraGroups.some((group) => {
        const idx = group.cameras.findIndex((cam) => cam.id === fullCameraId)
        if (idx !== -1) {
          foundIdx = idx
          return true
        }
        return false
      })
      if (foundIdx !== undefined) {
        handleFullscreen(foundIdx)
      }
    }
  }, [fullCameraId, cameraGroups])

  // Không cần TablePagination, render từng group
  return (
    <div className="space-y-2 h-fit">
      {cameraGroups?.map((group, groupIdx) => (
        <div key={groupIdx} className="mb-4">
          {/* Header group */}
          <div className="flex relative items-center gap-2 px-3 border-t border-x py-2 bg-[#F5F7FB] border-[#E4E4E7] rounded-t-xl">
            {/* Render nhiều icon nếu có */}
            {group.icon && viewMode === 'behavior' ? (
              <span
                style={{ color: group.badgeColor }}
                className={`text-[${group.badgeColor}]`}
              >
                {group.icon}
              </span>
            ) : (
              <ShowCameraAreaIcon />
            )}
            <span className="font-bold text-xs text-[#181818]">
              {group.label} ({group.count})
            </span>

            {group.cameras.length > 4 && (
              <span
                className={`ml-auto text-[#747474] cursor-pointer text-base transition-transform ${expandedGroupIdx === groupIdx ? 'rotate-180' : 'rotate-0'}`}
                onClick={() => handleToggleExpand(groupIdx)}
              >
                <DropdownIcon />
              </span>
            )}
          </div>
          {/* Grid camera */}
          <div className="grid grid-cols-4 gap-3 px-3 pb-3 bg-[#F5F7FB] border-b border-x rounded-b-xl">
            {(expandedGroupIdx === groupIdx
              ? group.cameras
              : group.cameras.slice(0, 4)
            ).map((cam, idx) => (
              <div
                key={cam.id}
                ref={(el) => {
                  cardRefs.current[idx] = el
                }}
                className="relative rounded overflow-hidden shadow group aspect-[4/3] flex flex-col justify-end min-w-0 max-w-full"
              >
                <div
                  style={{
                    background:
                      'linear-gradient(0deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.32) 100%)',
                    borderRadius: 8,
                  }}
                  className="flex justify-between w-full h-6 py-1 px-2 absolute top-0 right-0 z-30 items-center"
                >
                  <div className="flex gap-1 flex-1">
                    {cam.icons &&
                      cam.icons.length > 0 &&
                      viewMode === 'area' &&
                      cam.icons.map((ic, idx) => (
                        <Tooltip key={idx}>
                          <TooltipTrigger asChild>
                            <div
                              style={{ color: undefined }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.color =
                                  ic?.color || '#fff'
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.color = ''
                              }}
                              className="text-white transition-colors duration-200"
                            >
                              {ic?.icon}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent side="top">
                            {ic.label || ic.title || ''}
                          </TooltipContent>
                        </Tooltip>
                      ))}
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-pointer">
                        <CloseCameraIcon />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="top">Đóng</TooltipContent>
                  </Tooltip>
                </div>

                {/* Ảnh camera */}
                <img
                  src={cam.image}
                  alt={cam.name}
                  className="absolute inset-0 w-full h-full object-cover rounded"
                  loading="lazy"
                />
                {/* Overlay mờ dưới */}
                <div className="relative z-10 px-2 pb-1 bg-gradient-to-t from-black/60 to-transparent text-white flex items-center justify-between min-h-[18px]">
                  <p className="text-xs font-bold truncate flex-1 mr-2 drop-shadow">
                    {cam.name}
                  </p>

                  {/* Icon fullscreen góc phải dưới */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="cursor-pointer"
                        onClick={() => handleFullscreen(idx)}
                      >
                        <FullOneCameraIcon />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top">Phóng to</TooltipContent>
                  </Tooltip>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
