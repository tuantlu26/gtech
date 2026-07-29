import { useEffect, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import CameraGrid from '@/components/ai-monitoring/CameraGrid'
import CameraSettingModal from '@/components/ai-monitoring/CameraSettingModal'
import Waring from '@/components/ai-monitoring/waring'
import WarningFilterModal from '@/components/ai-monitoring/WarningFilterModal'
import WarningDetailModal from '@/components/ai-monitoring/WarningDetailModal'
import AddCameraModal from '@/components/ai-monitoring/AddCameraModal'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  AddCameraIcon,
  FaceIcon,
  FightIcon,
  FilterIcon,
  FireIcon,
  GunIcon,
  ShowActonIcon,
  ShowAreaIcon,
  UsersIcon,
  WaringIcon,
} from '@/components/ui/icons'
import { CAMERAS } from '@/components/monitoring/cameras.mock'
import { Button } from '@/components/ui/button'

export const cameraGroups = [
  {
    label: 'Phát hiện đám cháy',
    icon: <FireIcon />, // icon lửa
    count: 5,
    badgeColor: '#DC3545',
    cameras: [
      {
        id: 1,
        name: 'Cam #2_1668&175_cou...',
        image: '/cong_ben_1.jpeg',
      },
      {
        id: 2,
        name: 'Cam #32',
        image: '/cong_ben_3.jpg',
      },
      {
        id: 3,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
      },
      {
        id: 4,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
      },
      {
        id: 5,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
      },
    ],
  },
  {
    label: 'Phát hiện đám đông',
    icon: <UsersIcon />, // icon đám đông
    count: 5,
    badgeColor: '#FF7F37',
    cameras: [
      {
        id: 5,
        name: 'Cam #2_1668&175_cou...',
        image: '/cong_ben_1.jpeg',
      },
      {
        id: 6,
        name: 'Cam #32',
        image: '/cong_ben_3.jpg',
      },
      {
        id: 7,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
      },
      {
        id: 8,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
      },
      {
        id: 9,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
      },
    ],
  },
  {
    label: 'Phát hiện vũ khí',
    icon: <GunIcon />, // icon vũ khí
    count: 4,
    badgeColor: '#FFC107',
    cameras: [
      {
        id: 9,
        name: 'Cam #2_1668&175_cou...',
        image: '/cong_ben_1.jpeg',
      },
      {
        id: 10,
        name: 'Cam #32',
        image: '/cong_ben_3.jpg',
      },
      {
        id: 11,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
      },
      {
        id: 12,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
      },
    ],
  },
  {
    label: 'Phát hiện đánh nhau',
    icon: <FightIcon />, // icon lửa
    count: 4,
    badgeColor: '#0DCAF0',
    cameras: [
      {
        id: 1,
        name: 'Cam #2_1668&175_cou...',
        image: '/cong_ben_1.jpeg',
      },
      {
        id: 2,
        name: 'Cam #32',
        image: '/cong_ben_3.jpg',
      },
      {
        id: 3,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
      },
      {
        id: 4,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
      },
    ],
  },
  {
    label: 'Nhận diện người',
    icon: <FaceIcon />, // icon lửa
    count: 3,
    badgeColor: '#0D6EFD',
    cameras: [
      {
        id: 1,
        name: 'Cam #2_1668&175_cou...',
        image: '/cong_ben_1.jpeg',
      },
      {
        id: 2,
        name: 'Cam #32',
        image: '/cong_ben_3.jpg',
      },
      {
        id: 3,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
      },
    ],
  },
]

export const areaGroups = [
  {
    label: 'Bến xe Yên Sở',
    count: 5,
    badgeColor: '#FFB800',
    cameras: [
      {
        id: 1,
        name: 'Cam #2_1668&175_cou...',
        image: '/cong_ben_1.jpeg',
        icons: [
          {
            icon: <UsersIcon />,
            color: '#2D8CFF',
            label: 'Phát hiện đám đông ',
          },
          {
            icon: <FightIcon />,
            color: '#FFD600',
            label: 'Phát hiện đánh nhau',
          },
          {
            icon: <GunIcon />,
            color: '#22C55E',
            label: 'Phát hiện vũ khí',
          },
        ],
      },
      {
        id: 2,
        name: 'Cam #32',
        image: '/cong_ben_3.jpg',
        icons: [
          {
            icon: <FireIcon />,
            color: '#DC3545',
            label: 'Phát hiện đám cháy ',
          },

          {
            icon: <FightIcon />,
            color: '#FFD600',
            label: 'Phát hiện đánh nhau',
          },
          {
            icon: <GunIcon />,
            color: '#22C55E',
            label: 'Phát hiện vũ khí',
          },
        ],
      },
      {
        id: 3,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
        icons: [
          {
            icon: <FireIcon />,
            color: '#DC3545',
            label: 'Phát hiện đám cháy ',
          },
          {
            icon: <UsersIcon />,
            color: '#2D8CFF',
            label: 'Phát hiện đám đông ',
          },

          {
            icon: <GunIcon />,
            color: '#22C55E',
            label: 'Phát hiện vũ khí',
          },
        ],
      },
      {
        id: 4,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
        icons: [
          {
            icon: <FireIcon />,
            color: '#DC3545',
            label: 'Phát hiện đám cháy ',
          },
          {
            icon: <UsersIcon />,
            color: '#2D8CFF',
            label: 'Phát hiện đám đông ',
          },
          {
            icon: <FightIcon />,
            color: '#FFD600',
            label: 'Phát hiện đánh nhau',
          },
        ],
      },
      {
        id: 5,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
        icons: [
          {
            icon: <FireIcon />,
            color: '#DC3545',
            label: 'Phát hiện đám cháy ',
          },
          {
            icon: <UsersIcon />,
            color: '#FF7F37',
            label: 'Phát hiện đám đông ',
          },
          {
            icon: <FightIcon />,
            color: '#FFD600',
            label: 'Phát hiện đánh nhau',
          },
          {
            icon: <GunIcon />,
            color: '#22C55E',
            label: 'Phát hiện vũ khí',
          },
        ],
      },
    ],
  },

  {
    label: 'Bà Triệu',
    count: 4,
    badgeColor: '#FFB800',
    cameras: [
      {
        id: 8,
        name: 'Cam #2_1668&175_cou...',
        image: '/cong_ben_1.jpeg',
        icons: [
          {
            icon: <FireIcon />,
            color: '#FF7F37',
            label: 'Phát hiện đám cháy ',
          },
          {
            icon: <UsersIcon />,
            color: '#2D8CFF',
            label: 'Phát hiện đám đông ',
          },
          {
            icon: <FightIcon />,
            color: '#FFD600',
            label: 'Phát hiện đánh nhau',
          },
          {
            icon: <GunIcon />,
            color: '#22C55E',
            label: 'Phát hiện vũ khí',
          },
        ],
      },
      {
        id: 9,
        name: 'Cam #32',
        image: '/cong_ben_3.jpg',
        icons: [
          {
            icon: <FireIcon />,
            color: '#FF7F37',
            label: 'Phát hiện đám cháy ',
          },
          {
            icon: <UsersIcon />,
            color: '#2D8CFF',
            label: 'Phát hiện đám đông ',
          },
          {
            icon: <FightIcon />,
            color: '#FFD600',
            label: 'Phát hiện đánh nhau',
          },
          {
            icon: <GunIcon />,
            color: '#22C55E',
            label: 'Phát hiện vũ khí',
          },
        ],
      },
      {
        id: 10,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
        icons: [
          {
            icon: <FireIcon />,
            color: '#FF7F37',
            label: 'Phát hiện đám cháy ',
          },
          {
            icon: <UsersIcon />,
            color: '#2D8CFF',
            label: 'Phát hiện đám đông ',
          },

          {
            icon: <GunIcon />,
            color: '#22C55E',
            label: 'Phát hiện vũ khí',
          },
        ],
      },
      {
        id: 11,
        name: 'Cam #25',
        image: '/cong_ben_xe_2.jpg',
        icons: [
          {
            icon: <FireIcon />,
            color: '#FF7F37',
            label: 'Phát hiện đám cháy ',
          },
          {
            icon: <UsersIcon />,
            color: '#2D8CFF',
            label: 'Phát hiện đám đông ',
          },
          {
            icon: <FightIcon />,
            color: '#FFD600',
            label: 'Phát hiện đánh nhau',
          },
        ],
      },
    ],
  },
]

export default function AiMonitoringPage() {
  const navigate = useNavigate()
  const search = useSearch({ from: '/ai-monitoring/' })

  const [showCameraSettingModal, setShowCameraSettingModal] = useState(false)
  const [selectedCameraIds, setSelectedCameraIds] =
    useState<Array<number> | null>(null)
  const [showWarningFilterModal, setShowWarningFilterModal] = useState(false)
  const [selectedWarningTypes, setSelectedWarningTypes] = useState<
    Array<string>
  >([])
  const [showWarningDetailModal, setShowWarningDetailModal] = useState(false)
  const [selectedWarning, setSelectedWarning] = useState<any>(null)
  const [fullCameraId, setFullCameraId] = useState<number | null>(null)
  const [showAddCameraModal, setShowAddCameraModal] = useState(false)
  const [viewMode, setViewMode] = useState<'behavior' | 'area'>('behavior')

  // Xử lý cameraId từ search params
  useEffect(() => {
    if (search.cameraId) {
      const cameraId = parseInt(search.cameraId)
      if (!isNaN(cameraId)) {
        setFullCameraId(cameraId)
        // Tự động tắt full camera sau 3 giây
        const timer = setTimeout(() => {
          setFullCameraId(null)
        }, 3000)

        return () => clearTimeout(timer)
      }
    }
  }, [search.cameraId])

  const handleAddCamera = () => {
    setShowAddCameraModal(true)
  }

  return (
    <div className="p-5 w-full h-full">
      <p className="text-2xl font-extrabold mb-3">Giám sát AI</p>
      <div className="flex gap-5 h-[calc(100vh-140px)]">
        <div className="w-2/3 h-full overflow-y-auto">
          <div className="flex sticky z-50 top-0 items-center justify-between px-4 py-2 border border-[#EDEDED] bg-[#F8F8F8] rounded-xl mb-2">
            <p className="text-sm text-[#181818] font-bold">Danh sách camera</p>
            <div className="flex items-center gap-3">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    type="button"
                    className="p-2 bg-[#ECF0FF] rounded-lg cursor-pointer"
                    onClick={handleAddCamera}
                  >
                    <AddCameraIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Thêm camera</TooltipContent>
              </Tooltip>

              <p className="w-[1px] h-8 bg-[#EDEDED]" />

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    type="button"
                    style={{
                      color: viewMode === 'behavior' ? '#2D5BFF' : '#7C7B7B',
                    }}
                    className={`p-2 bg-[#ECF0FF] rounded-lg cursor-pointer ${viewMode === 'behavior' ? 'text-[#2D5BFF]' : 'text-[#7C7B7B]'}`}
                    onClick={() => setViewMode('behavior')}
                  >
                    <ShowActonIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Hiển thị theo hành vi phát hiện</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    type="button"
                    style={{
                      color: viewMode === 'area' ? '#2D5BFF' : '#7C7B7B',
                    }}
                    className={`p-2 bg-[#ECF0FF] rounded-lg cursor-pointer ${viewMode === 'area' ? 'text-[#2D5BFF]' : 'text-[#7C7B7B]'}`}
                    onClick={() => setViewMode('area')}
                  >
                    <ShowAreaIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Hiển thị theo khu vực</TooltipContent>
              </Tooltip>
              {/*
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    onClick={() => setShowCameraSettingModal(true)}
                    type="button"
                    className="p-2 bg-[#ECF0FF] rounded-lg cursor-pointer"
                  >
                    <SettingCameraIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Cài đặt hiển thị camera</TooltipContent>
              </Tooltip> */}
            </div>
          </div>
          <CameraGrid
            cameraGroups={viewMode === 'behavior' ? cameraGroups : areaGroups}
            fullCameraId={fullCameraId}
            viewMode={viewMode}
          />
        </div>
        <div className="w-1/3 h-full relative overflow-y-auto">
          <div className="flex sticky top-0 items-center justify-between px-4 py-2 border bg-[#F8F8F8] rounded-t-lg">
            <p className="text-sm text-[#181818] font-bold">Phát hiện</p>
            <button
              type="button"
              className="p-2 bg-[#ECF0FF] rounded-lg cursor-pointer"
              onClick={() => setShowWarningFilterModal(true)}
            >
              <FilterIcon />
            </button>
          </div>

          <Waring
            onClickWarning={(warning) => {
              setSelectedWarning(warning)
              setShowWarningDetailModal(true)
            }}
          />
          <div className="py-5 flex justify-center sticky bottom-0 w-full z-50">
            <Button
              variant="outline"
              className="rounded-lg cursor-pointer border-none shadow-xl bg-[#F4F6FB] text-[#2D5BFF] font-extrabold text-base px-8 py-3"
              onClick={() => navigate({ to: '/ai-monitoring/warnings' })}
            >
              <WaringIcon /> Xem tất cả
            </Button>
          </div>
          <WarningFilterModal
            open={showWarningFilterModal}
            onClose={() => setShowWarningFilterModal(false)}
            onConfirm={(types) => {
              setSelectedWarningTypes(types)
              setShowWarningFilterModal(false)
            }}
            selectedTypes={selectedWarningTypes}
          />
          <WarningDetailModal
            open={showWarningDetailModal}
            onClose={() => setShowWarningDetailModal(false)}
            warning={selectedWarning}
            onFullCamera={(cameraId) => {
              setFullCameraId(cameraId)
              setTimeout(() => setFullCameraId(null), 500)
            }}
          />
        </div>
      </div>
      <CameraSettingModal
        open={showCameraSettingModal}
        onClose={() => setShowCameraSettingModal(false)}
        onConfirm={(ids) => {
          setSelectedCameraIds(ids)
          setShowCameraSettingModal(false)
        }}
        selectedCount={
          selectedCameraIds ? selectedCameraIds.length : CAMERAS.length
        }
        selectedIds={selectedCameraIds || []}
      />
      <AddCameraModal
        open={showAddCameraModal}
        onClose={() => setShowAddCameraModal(false)}
      />
    </div>
  )
}
