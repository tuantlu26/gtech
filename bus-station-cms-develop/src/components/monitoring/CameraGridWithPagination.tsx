import React, { useCallback, useRef, useState } from 'react'
import { DropdownIcon, ShowCameraAreaIcon } from '../ui/icons'
import { CameraStreamItem } from './CameraStreamItem'
import type { CameraDevice } from '@/types/camera-device.types'

// Định nghĩa type cho Camera sử dụng trong component

// Component grid camera chia nhóm theo area
interface CameraGridWithPaginationProps {
  pageSize: number
  camerasByArea: Array<{
    areaParentName: string
    areaName: string
    cameras: Array<any>
    id: string
  }>
  onCameraClick: (id: string) => void
  lastClickedCameraId?: string
  setFavoriteIds: React.Dispatch<React.SetStateAction<Array<string>>>
  favoriteIds: Array<string>
}

// Adapter function to convert Camera to CameraDevice
const convertCameraToDevice = (camera: CameraDevice): CameraDevice => {
  return {
    id: camera.id,
    name: camera.name,
    ip: camera.ip,
    port: camera.port,
    username: camera.name,
    password: camera.password,
    path: camera.path,
    brand: 'hikvision',
    device_area_id: null,
    model: null,
    resolution: '1920x1080',
    frame_rate: 25,
    is_active: camera.is_active,
    is_streaming: camera.is_active,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    device_area: null,
    encoding_device: null,
  }
}

export const CameraGridWithPagination: React.FC<
  CameraGridWithPaginationProps
> = ({
  pageSize,
  onCameraClick,
  lastClickedCameraId,
  camerasByArea,
  setFavoriteIds,
  favoriteIds,
}) => {
  // Xác định số cột grid dựa vào pageSize
  const gridCols =
    pageSize === 1 ? 1 : pageSize === 4 ? 2 : pageSize === 16 ? 4 : 2

  // Tạo ref cho từng camera để fullscreen
  const cardRefs = useRef<Array<HTMLDivElement | null>>([])
  // Tạo ref cho từng img để chụp ảnh
  const imgRefs = useRef<Array<HTMLImageElement | null>>([])

  // Reset ref khi camerasByArea thay đổi để tránh giữ lại DOM cũ
  React.useEffect(() => {
    cardRefs.current = []
    imgRefs.current = []
  }, [camerasByArea])

  // State quản lý thu gọn/mở rộng từng nhóm camera
  const [collapsedGroups, setCollapsedGroups] = useState<
    Record<number, boolean>
  >({})

  // Hàm xử lý toggle favorite cho 1 camera
  const handleToggleFavorite = useCallback(
    (id: string) => {
      setFavoriteIds((prev: Array<string>) => {
        let updated: Array<string>
        if (prev.includes(id)) {
          updated = prev.filter((item: string) => item !== id)
        } else {
          updated = [...prev, id]
        }
        localStorage.setItem('favoriteCameraIds', JSON.stringify(updated))
        return updated
      })
    },
    [setFavoriteIds],
  )

  // Xử lý toggle thu gọn/mở rộng nhóm
  const handleToggleGroup = (groupIdx: number) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupIdx]: !prev[groupIdx],
    }))
  }
  return (
    <div className="flex flex-col gap-3 w-full h-full">
      {camerasByArea.map((group, groupIdx) => (
        <div
          key={group.id}
          className="bg-[#F5F7FB] rounded-xl p-3 border border-[#EDEDED]"
        >
          {/* Header nhóm */}
          <div className="flex items-center mb-2">
            <span className="font-bold text-md flex items-center text-[#181818]">
              <ShowCameraAreaIcon />
              <span className="ml-2 mr-1">{group.areaParentName}</span> -
              <span className="ml-2 mr-1">
                {group.areaName} ({group.cameras.length})
              </span>
            </span>
            {/* Dropdown icon để thu gọn/mở rộng, chỉ hiện nếu đủ camera */}
            {(() => {
              const minToCollapse = pageSize === 16 ? 4 : 2
              return group.cameras.length > minToCollapse ? (
                <button
                  type="button"
                  className={`transition-transform ml-auto ${collapsedGroups[groupIdx] ? 'rotate-180' : ''}`}
                  onClick={() => handleToggleGroup(groupIdx)}
                >
                  <DropdownIcon />
                </button>
              ) : null
            })()}
          </div>

          {/* Grid camera sử dụng CameraStreamItem */}
          <div
            className="grid gap-3 w-full"
            style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)` }}
          >
            {(collapsedGroups[groupIdx]
              ? group.cameras.slice(0, pageSize === 16 ? 4 : 2)
              : group.cameras
            ).map((cam, idx) => (
              <CameraStreamItem
                pageSize={pageSize}
                key={cam.id}
                camera={convertCameraToDevice(cam)}
                onCameraClick={onCameraClick}
                lastClickedCameraId={lastClickedCameraId}
                index={groupIdx * 100 + idx}
                favoriteIds={favoriteIds}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
