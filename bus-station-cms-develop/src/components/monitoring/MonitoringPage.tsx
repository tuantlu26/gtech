import React, { useEffect, useRef, useState } from 'react'
import { StarIcon } from 'lucide-react'
import { ClearCameraIcon, FullScreenIcon, SearchCctvIcon } from '../ui/icons'
import { CameraGridWithPagination } from './CameraGridWithPagination'
import CameraGridSelector from './CameraGridSelector'
import CameraPlaybackDev from './CameraPlaybackDev'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDeviceAreas } from '@/hooks/useDeviceAreas'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { TreeViewCamera } from '@/components/ui/TreeViewCamera'
import { useCameras } from '@/hooks/useCameraDevices'
import { cn } from '@/lib/utils'

// Trang giám sát (Monitoring)
const MonitoringPage: React.FC = () => {
  // State filter
  const [pageSize, setPageSize] = useState<number>(16)
  const [lastClickedCameraId, setLastClickedCameraId] = useState<
    string | undefined
  >(undefined)
  const [activeTab, setActiveTab] = useState<string>('live')
  const [showGridDropdown, setShowGridDropdown] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showSearch, setShowSearch] = useState(true)
  // Thêm state quản lý selectedIds và focusedId nếu chưa có
  const [selectedIds, setSelectedIds] = React.useState<Array<string>>([])
  const [focusedId, setFocusedId] = React.useState<string | undefined>(
    undefined,
  )
  const [favoriteIds, setFavoriteIds] = useState<Array<string>>([])
  const [isFavoriteActive, setIsFavoriteActive] = useState(false)
  const [lastSelectedIds, setLastSelectedIds] = useState<Array<string>>([])

  const gridRef = useRef<HTMLDivElement>(null)
  // Lấy ngày giờ hiện tại
  const now = new Date()
  const dateStr = now.toLocaleDateString('vi-VN')
  const timeStr = now.toLocaleTimeString('vi-VN')

  const WINDOW_DIVISIONS = [4, 16]

  // Lấy danh sách areas từ API
  const { data: areas = [] } = useDeviceAreas()
  const { data } = useCameras({
    page: 1,
    limit: 100,
  })

  const cameraDevices = data?.cameras || []

  // Lấy toàn bộ camera thật, gán random 1 trong 3 ảnh cho mỗi camera
  const pagedCameras = React.useMemo(() => {
    const images = ['/cong_ben_1.jpeg', '/cong_ben_3.jpg', '/cong_ben_xe_2.jpg']
    return cameraDevices.map((cam) => ({
      ...cam,
      image: images[Math.floor(Math.random() * images.length)],
    }))
  }, [cameraDevices])

  // Thêm biến lấy danh sách camera được tick dựa vào selectedIds
  const selectedCameras = React.useMemo(() => {
    return pagedCameras.filter((cam) => selectedIds.includes(String(cam.id)))
  }, [pagedCameras, selectedIds])

  // Map id -> area để tra cứu nhanh
  const areaMap = React.useMemo(() => {
    const map: Record<string, any> = {}
    areas.forEach((area) => {
      map[area.id] = area
    })
    return map
  }, [areas])

  // Tạo camerasByArea: [{ areaParentName, areaName, cameras }]
  const camerasByArea = React.useMemo(() => {
    const childAreas = areas.filter((area) => area.parent_area_id)
    return childAreas
      .map((area) => {
        const parentArea = area.parent_area_id
          ? areaMap[area.parent_area_id]
          : undefined
        const cameras = selectedCameras.filter(
          (cam) => cam.device_area_id === area.id,
        )
        return {
          id: area.id,
          areaParentName: parentArea?.area_name || '',
          areaName: area.area_name,
          cameras,
        }
      })
      .filter((group) => group.cameras.length > 0)
  }, [areas, areaMap, selectedCameras])

  // Map DeviceArea sang TreeNode cho TreeViewCamera (có type)
  const treeNodes = React.useMemo((): Array<any> => {
    // Map cameraDevices vào đúng area theo device_area_id
    const buildTree = (parentId: string | null = null): Array<any> => {
      return areas
        .filter((area) => (area.parent_area_id || null) === parentId)
        .sort((a, b) => a.sequence_index - b.sequence_index)
        .map((area) => {
          // Lấy camera thuộc area này theo device_area_id
          const cameras = cameraDevices.filter(
            (cam) => cam.device_area_id === area.id,
          )
          const cameraNodes = cameras.map((cam) => ({
            id: String(cam.id),
            name: cam.name,
            type: 'camera',
            // Xác định status: active nếu is_active && is_streaming, ngược lại inactive
            status: cam.is_active && cam.is_streaming ? 'active' : 'inactive',
          }))
          return {
            id: area.id,
            name: area.area_name,
            type: 'area',
            children: [...buildTree(area.id), ...cameraNodes],
            area_name: area.area_name,
            parent_area_id: area.parent_area_id,
            sequence_index: area.sequence_index,
            is_active: area.is_active,
            created_at: area.created_at,
            updated_at: area.updated_at,
            description: area.description,
            hierarchy_path: area.hierarchy_path,
          }
        })
    }
    return buildTree()
  }, [areas, cameraDevices])

  // Hàm lấy tất cả id camera (đệ quy)
  const getAllCameraIds = React.useCallback(
    (nodes: Array<any>): Array<string> => {
      let ids: Array<string> = []
      nodes.forEach((node) => {
        if (node.type === 'camera') {
          ids.push(node.id)
        }
        if (node.children && node.children.length > 0) {
          ids = ids.concat(getAllCameraIds(node.children))
        }
      })
      return ids
    },
    [],
  )

  // Chỉ tick id camera khi treeNodes thay đổi
  React.useEffect(() => {
    const allCameraIds = getAllCameraIds(treeNodes)
    if (
      selectedIds.length !== allCameraIds.length ||
      !selectedIds.every((id, idx) => id === allCameraIds[idx])
    ) {
      setSelectedIds(allCameraIds)
    }
  }, [treeNodes, getAllCameraIds])

  // Callback chỉ lưu id camera khi chọn
  const handleSelectedIdsChange = React.useCallback(
    (ids: Array<string>) => {
      // Lọc lại chỉ lấy id camera
      setIsFavoriteActive(false)
      const cameraIdSet = new Set(getAllCameraIds(treeNodes))
      setSelectedIds(ids.filter((id) => cameraIdSet.has(id)))
    },
    [treeNodes, getAllCameraIds],
  )

  // Xử lý nút Xoá chọn camera
  const handleClearSelectedCameras = () => {
    setSelectedIds([])
  }

  const handleFullscreen = () => {
    if (!isFullscreen) {
      if (gridRef.current?.requestFullscreen) {
        gridRef.current.requestFullscreen()
      } else if ((gridRef.current as any)?.webkitRequestFullscreen) {
        ;(gridRef.current as any).webkitRequestFullscreen()
      }
      setIsFullscreen(true)
    } else if (document.fullscreenElement) {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  const handleShowFavorite = () => {
    if (!isFavoriteActive) {
      setLastSelectedIds(selectedIds)
      setSelectedIds(favoriteIds)
      setIsFavoriteActive(true)
    } else {
      setSelectedIds(lastSelectedIds)
      setIsFavoriteActive(false)
    }
  }

  // Đọc danh sách favorite từ localStorage khi mount
  useEffect(() => {
    const stored = localStorage.getItem('favoriteCameraIds')
    if (stored) {
      try {
        setFavoriteIds(JSON.parse(stored))
      } catch {
        setFavoriteIds([])
      }
    }
  }, [])

  useEffect(() => {
    if (isFavoriteActive) {
      setSelectedIds(favoriteIds)
    }
  }, [favoriteIds])

  // Lắng nghe sự kiện thoát fullscreen để cập nhật lại state
  React.useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false)
      }
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () =>
      document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])
  // Layout 2 cột: trái là grid camera, phải là detection list
  return (
    <div className="p-5 w-full h-full">
      <div className="text-2xl font-extrabold mb-3 flex items-center gap-2">
        CCTV
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => setShowSearch(!showSearch)}
                className="p-1 cursor-pointer rounded-md hover:bg-gray-100"
              >
                <SearchCctvIcon />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              {showSearch ? 'Đóng tìm kiếm' : 'Mở tìm kiếm'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <div className="flex h-[calc(100vh-150px)] gap-3">
        {/* sidebar mới */}
        <div
          className={cn(
            'sidebar-treeview transition-all duration-300 ease-in-out overflow-hidden border rounded-lg h-full bg-white',
            showSearch
              ? 'max-w-[320px] min-w-[260px] opacity-100 pointer-events-auto p-4'
              : 'max-w-0 min-w-0 opacity-0 pointer-events-none p-0',
          )}
        >
          <TreeViewCamera
            data={treeNodes}
            selectedIds={selectedIds}
            onSelectedIdsChange={handleSelectedIdsChange}
            focusedId={focusedId}
            onNodeFocus={setFocusedId}
            searchPlaceholder="Tìm kiếm khu vực..."
            className="h-full"
          />
        </div>
        <div className="flex-1 rounded-lg border h-[calc(100vh-150px)]">
          {/* Header + Thiết lập chung */}
          <div
            className={cn(
              'overflow-y-auto rounded-lg',
              activeTab === 'playback' ? 'h-[calc(100vh-235px)]' : 'h-full',
            )}
          >
            <div className="flex items-center px-4 pt-4 pb-3 sticky top-0 bg-white z-50 justify-between gap-4">
              {/* Tabs Live view / Playback */}
              <Tabs
                value={activeTab}
                onValueChange={(value) =>
                  setActiveTab(value as 'live' | 'playback')
                }
              >
                <TabsList className="bg-transparent p-0 h-8">
                  <TabsTrigger
                    value="live"
                    className={`rounded-lg px-4 h-9 text-base font-bold border-none shadow-none
                      data-[state=active]:bg-[#2D5BFF] data-[state=active]:text-white
                      data-[state=inactive]:bg-[#F8F8F8] data-[state=inactive]:text-[#5C5C5C]
                    `}
                  >
                    Trực tiếp
                  </TabsTrigger>
                  <TabsTrigger
                    value="playback"
                    className={`rounded-lg px-4 h-9 text-base font-bold border-none shadow-none
                      data-[state=active]:bg-[#2D5BFF] data-[state=active]:text-white
                      data-[state=inactive]:bg-[#F8F8F8] data-[state=inactive]:text-[#5C5C5C]
                    `}
                  >
                    Phát lại
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <p className="text-xs text-[#181818] font-bold">
                Hôm nay {dateStr} {timeStr}
              </p>
              {/* Ngày giờ + icon */}
              <TooltipProvider>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        disabled={activeTab === 'playback'}
                        className={`w-4 h-4 cursor-pointer flex items-center justify-center transition-colors ${favoriteIds.length > 0 ? 'text-[#FF7F37]' : 'text-[#181818] opacity-60'}`}
                        onClick={handleShowFavorite}
                      >
                        {favoriteIds.length > 0 ? (
                          <StarIcon
                            style={{ width: '16px', height: '16px' }}
                            className="text-yellow-500"
                            fill="currentColor"
                          />
                        ) : (
                          <StarIcon
                            style={{ width: '16px', height: '16px' }}
                            className="text-white"
                          />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Danh sách yêu thích</TooltipContent>
                  </Tooltip>
                  <span className="text-[#E5E7EB]">|</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        disabled={activeTab === 'playback'}
                        onClick={handleClearSelectedCameras}
                        className="cursor-pointer flex items-center justify-center"
                      >
                        <ClearCameraIcon />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Xoá chọn camera</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span>
                        <CameraGridSelector
                          pageSize={pageSize}
                          setPageSize={setPageSize}
                          WINDOW_DIVISIONS={WINDOW_DIVISIONS}
                          showGridDropdown={showGridDropdown}
                          setShowGridDropdown={setShowGridDropdown}
                        />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>Chia màn</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        disabled={activeTab === 'playback'}
                        type="button"
                        className="cursor-pointer flex items-center justify-center"
                        onClick={handleFullscreen}
                      >
                        <FullScreenIcon />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Toàn màn hình</TooltipContent>
                  </Tooltip>
                </div>
              </TooltipProvider>
            </div>

            {/* Lưới ảnh camera */}

            {activeTab === 'live' && (
              <div
                ref={gridRef}
                style={{ height: '100%' }}
                className="px-4 my-fullscreen"
              >
                <CameraGridWithPagination
                  pageSize={pageSize}
                  camerasByArea={camerasByArea}
                  onCameraClick={(id: string) => {
                    setLastClickedCameraId(id)
                  }}
                  lastClickedCameraId={lastClickedCameraId}
                  setFavoriteIds={setFavoriteIds}
                  favoriteIds={favoriteIds}
                />
              </div>
            )}

            {activeTab === 'playback' && (
              <div className="w-full px-4 h-20">
                <CameraPlaybackDev />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MonitoringPage
