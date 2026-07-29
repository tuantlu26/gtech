import { Search } from 'lucide-react'
import { useState } from 'react'
import { CustomModal } from '../ui/custom-modal'
import { Button } from '../ui/button'
import { Checkbox } from '../ui/checkbox'
import { Input } from '../ui/input'
import {
  CameraIcon,
  FaceIcon,
  FightIcon,
  FireIcon,
  ForgotIcon,
  GunIcon,
  IntrusionIcon,
  SelectIcon,
  SlipIcon,
  UsersIcon,
} from '@/components/ui/icons'

const GROUPS = [
  {
    id: 1,
    name: 'Khu vực 1',
    cameras: [
      { id: 1, name: 'Camera #1', status: 'online' },
      { id: 2, name: 'Camera #2', status: 'online' },
      { id: 123, name: 'Camera #123', status: 'online' },
      { id: 32, name: 'Camera #32', status: 'online' },
      { id: 21, name: 'Camera #21', status: 'offline' },
      { id: 22, name: 'Camera #22', status: 'online' },
    ],
  },
  {
    id: 2,
    name: 'Khu vực 2',
    cameras: [
      { id: 45, name: 'Camera #45', status: 'online' },
      { id: 46, name: 'Camera #46', status: 'online' },
      { id: 47, name: 'Camera #47', status: 'online' },
      { id: 48, name: 'Camera #48', status: 'online' },
      { id: 49, name: 'Camera #49', status: 'online' },
      { id: 50, name: 'Camera #50', status: 'online' },
    ],
  },
  {
    id: 3,
    name: 'Cổng chính',
    cameras: [
      { id: 100, name: 'Camera #123', status: 'online' },
      { id: 101, name: 'Camera #32', status: 'online' },
      { id: 102, name: 'Camera #21', status: 'offline' },
      { id: 103, name: 'Camera #22', status: 'online' },
    ],
  },
]

const AI_MODELS = [
  {
    label: 'Cảnh báo khói cháy',
    icon: <FireIcon />,
    color: '#DC3545',
  },
  {
    label: 'Phát hiện đám đông',
    icon: <UsersIcon />,
    color: '#FF7F37',
  },
  {
    label: 'Phát hiện vũ khí',
    icon: <GunIcon />,
    color: '#FFC107',
  },
  {
    label: 'Phát hiện đánh nhau',
    icon: <FightIcon />,
    color: '#0DCAF0',
  },
  {
    label: 'Phát hiện xâm nhập',
    icon: <IntrusionIcon />,
    color: '#EA00FF',
  },
  {
    label: 'Nhận diện người',
    icon: <FaceIcon />,
    color: '#0D6EFD',
  },
  {
    label: 'Phát hiện đồ bỏ quên',
    icon: <ForgotIcon />,
    color: '#198754',
  },
  {
    label: 'Phát hiện người bị ngã',
    icon: <SlipIcon />,
    color: '#5D0DFD',
  },
]

export default function AddCameraModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [expanded, setExpanded] = useState<Array<number>>([])
  const [selectedCameras, setSelectedCameras] = useState<Array<number>>([
    100, 103,
  ])
  const [selectedModels, setSelectedModels] = useState<Array<string>>([
    'Phát hiện đám đông',
    'Phát hiện vũ khí',
    'Nhận diện người',
  ])

  return (
    <CustomModal
      isOpen={open}
      onClose={onClose}
      className="fixed top-10 h-[90vh] w-[900px] max-w-full bg-white shadow-xl z-50 transition-transform rounded-xl border border-[#2D5BFF]"
      contentClassName="p-0"
      title={null}
    >
      <div className="text-xl font-bold mb-4 px-8 pt-8">Thêm Camera</div>
      <div className="flex h-fit gap-6 px-8">
        {/* Cột trái: Danh sách khu vực + camera */}
        <div className="w-3/5 min-h-[500px]">
          <div className="relative mb-3 pb-3 border-b">
            <Input
              placeholder="Tìm kiếm"
              className="pl-10 pr-3 py-2 h-10 bg-white border border-[#d7d7d7] rounded-xl text-[#747474] placeholder:text-[#747474] focus:border-[#2D5BFF] focus:ring-1 focus:ring-[#2D5BFF]"
            />
            <Search className="absolute left-3 top-[20px] -translate-y-1/2 h-5 w-5 text-[#747474]" />
          </div>
          <div className="space-y-2">
            {GROUPS.map((g) => {
              const allChecked = g.cameras.every((c) =>
                selectedCameras.includes(c.id),
              )
              return (
                <div key={g.id} className="rounded border">
                  <div
                    className="flex items-center border-b px-4 py-2 cursor-pointer bg-[#F5F5F5] rounded-t"
                    onClick={() =>
                      setExpanded(
                        expanded.includes(g.id)
                          ? expanded.filter((id) => id !== g.id)
                          : [...expanded, g.id],
                      )
                    }
                  >
                    <Checkbox
                      checked={allChecked}
                      className="mr-2 h-5 w-5"
                      onCheckedChange={(checked) => {
                        setSelectedCameras((prev) =>
                          checked
                            ? Array.from(
                                new Set([
                                  ...prev,
                                  ...g.cameras.map((c) => c.id),
                                ]),
                              )
                            : prev.filter(
                                (id) => !g.cameras.some((c) => c.id === id),
                              ),
                        )
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <span className="font-bold text-base text-[#000] flex-1">
                      {g.name}
                    </span>
                    <span className="text-sm font-bold text-[#2D5BFF] rounded px-2 py-1 border border-[#2D5BFF] mr-2">
                      {g.cameras.length} Camera
                    </span>
                    {expanded.includes(g.id) ? (
                      <div className="rotate-180">
                        <SelectIcon />
                      </div>
                    ) : (
                      <SelectIcon />
                    )}
                  </div>
                  {expanded.includes(g.id) && (
                    <div className="px-4 pb-2 space-y-1">
                      {g.cameras.map((c) => (
                        <div key={c.id} className="flex items-center py-1">
                          <Checkbox
                            checked={selectedCameras.includes(c.id)}
                            className="h-5 w-5 mr-10"
                            onCheckedChange={(checked) => {
                              setSelectedCameras((prev) =>
                                checked
                                  ? [...prev, c.id]
                                  : prev.filter((id) => id !== c.id),
                              )
                            }}
                          />
                          <span className="flex-1 text-sm font-bold flex items-center gap-2">
                            <span className="text-[#5C5C5C] w-4 h-4 inline-block">
                              <CameraIcon />
                            </span>
                            {c.name}
                          </span>
                          <span
                            className={
                              c.status === 'online'
                                ? 'w-3 h-3 rounded-full bg-green-400'
                                : 'w-3 h-3 rounded-full bg-red-400'
                            }
                          ></span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        {/* Cột phải: Chọn mô hình AI */}
        <div className="w-2/5 rounded-xl border min-h-[500px] flex flex-col">
          {/* Header */}
          <div className="rounded-t-xl bg-[#F8F8F8] px-4 py-2 text-sm font-bold text-[#181818] border-b border-[#EDEDED]">
            Chọn mô hình AI
          </div>
          {/* Search */}
          <div className="px-3">
            <div className="relative mb-2 pb-3 border-b mt-3">
              <Input
                placeholder="Tìm kiếm"
                className="pl-10 pr-3 py-2 h-10 bg-white border border-[#d7d7d7] rounded-xl text-[#747474] placeholder:text-[#747474] focus:border-[#2D5BFF] focus:ring-1 focus:ring-[#2D5BFF]"
              />
              <Search className="absolute left-3 top-[20px] -translate-y-1/2 h-5 w-5 text-[#747474]" />
            </div>
          </div>
          {/* Danh sách model */}
          <div className="flex flex-col gap-2 px-3">
            {AI_MODELS.map((m) => {
              const isSelected = selectedModels.includes(m.label)
              return (
                <button
                  key={m.label}
                  type="button"
                  className={
                    'flex items-center w-fit cursor-pointer gap-2 px-4 py-2 rounded-lg border text-sm font-bold bg-white transition-all text-left' +
                    (isSelected ? '' : ' text-[#747474] border-[#ECECEC]')
                  }
                  style={
                    isSelected
                      ? {
                          color: m.color,
                          borderColor: m.color,
                        }
                      : undefined
                  }
                  onClick={() =>
                    setSelectedModels((prev) =>
                      prev.includes(m.label)
                        ? prev.filter((v) => v !== m.label)
                        : [...prev, m.label],
                    )
                  }
                >
                  <span
                    className="w-5 h-5 flex items-center justify-center"
                    style={isSelected ? { color: m.color } : {}}
                  >
                    {m.icon}
                  </span>
                  {m.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>
      {/* Button dưới */}
      <div className="flex gap-3 justify-end mt-6 pb-2 px-8">
        <Button
          className="w-fit bg-[#F6F6F6] text-[#2D5BFF] font-bold rounded"
          variant="outline"
          onClick={onClose}
        >
          Bỏ qua
        </Button>
        <Button className="w-fit bg-[#2D5BFF] text-white font-bold rounded">
          Thêm
        </Button>
      </div>
    </CustomModal>
  )
}
