// Figma: https://www.figma.com/design/qh0UR8zO7wVWUawXzxEtQd/GTECH?node-id=2483-29387
import { useState, useEffect } from 'react'
import { CustomModal } from '../ui/custom-modal'
import { Checkbox } from '../ui/checkbox'
import { Button } from '../ui/button'
import { ChevronDown, ChevronUp, X, Search } from 'lucide-react'
import { Input } from '../ui/input'
import { CameraIcon } from '../ui/icons'
import { CAMERAS } from '../monitoring/cameras.mock'
import type { Camera } from '../monitoring/cameras.mock'

type CameraWithChecked = Camera & { checked: boolean }

// UI modal cài đặt hiển thị camera giống ảnh, dùng CustomModal
export default function CameraSettingModal({
  open,
  onClose,
  onConfirm,
  selectedCount = 0,
  selectedIds = [],
}: {
  open: boolean
  onClose: () => void
  onConfirm?: (ids: number[]) => void
  selectedCount?: number
  selectedIds?: number[]
}) {
  // Group cameras theo type, set checked theo selectedIds
  function groupCamerasByType(cameras: Camera[], checkedIds: number[]) {
    const map: Record<string, CameraWithChecked[]> = {}
    cameras.forEach((cam) => {
      if (!map[cam.type]) map[cam.type] = []
      map[cam.type].push({ ...cam, checked: checkedIds.includes(cam.id) })
    })
    return Object.entries(map).map(([type, cams], idx) => {
      const allChecked = (cams as CameraWithChecked[]).every((c) => c.checked)
      return {
        id: idx + 1,
        name: type,
        checked: allChecked,
        cameras: cams,
        count: cams.length,
        expanded: true,
      }
    })
  }
  const [groups, setGroups] = useState(() =>
    groupCamerasByType(CAMERAS, selectedIds),
  )
  // Khi selectedIds thay đổi (mở modal), đồng bộ lại checked
  useEffect(() => {
    setGroups(groupCamerasByType(CAMERAS, selectedIds))
  }, [open, selectedIds])

  // Tích group: check/uncheck tất cả camera trong group
  const handleGroupCheck = (groupIdx: number, checked: boolean) => {
    setGroups((gs) =>
      gs.map((g, i) =>
        i === groupIdx
          ? {
              ...g,
              checked,
              cameras: g.cameras.map((c: CameraWithChecked) => ({
                ...c,
                checked,
              })),
            }
          : g,
      ),
    )
  }
  // Tích camera: update checked, cập nhật checked group nếu tất cả camera đều checked
  const handleCameraCheck = (
    groupIdx: number,
    camIdx: number,
    checked: boolean,
  ) => {
    setGroups((gs) =>
      gs.map((g, i) => {
        if (i !== groupIdx) return g
        const newCams = g.cameras.map((c: CameraWithChecked, j: number) =>
          j === camIdx ? { ...c, checked } : c,
        )
        const allChecked = newCams.every((c: CameraWithChecked) => c.checked)
        return { ...g, cameras: newCams, checked: allChecked }
      }),
    )
  }
  // Lấy danh sách id camera được tích
  const getCheckedCameraIds = () => {
    return groups.flatMap((g) =>
      (g.cameras as CameraWithChecked[])
        .filter((c: CameraWithChecked) => c.checked)
        .map((c: CameraWithChecked) => c.id),
    )
  }
  return (
    <CustomModal
      isOpen={open}
      onClose={onClose}
      title={null}
      className="w-[680px] max-w-full rounded-2xl shadow-lg"
      contentClassName="p-0"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b px-10 pt-10 pb-6">
        <div className="text-[18px] font-bold text-[#181818]">
          Cài đặt hiển thị camera
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-gray-100">
          <X className="w-6 h-6 text-[#747474]" />
        </button>
      </div>
      {/* Search */}
      <div className="px-10 pt-6">
        <div className="relative pb-3 border-b">
          <div className="absolute left-3 top-5 transform -translate-y-1/2">
            <Search className="h-6 w-6 text-[#747474]" />
          </div>
          <Input
            placeholder="Tìm kiếm camera"
            className="pl-10 pr-3 py-3 h-10 bg-white border border-[#d7d7d7] rounded-xl text-[#747474] placeholder:text-[#747474] focus:border-[#2D5BFF] focus:ring-1 focus:ring-[#2D5BFF]"
          />
        </div>
      </div>
      {/* Group list */}
      <div className="space-y-6 px-10 py-6">
        {groups.map((group, groupIdx: number) => (
          <div
            key={group.id}
            className="bg-[#F5F5F5] rounded border border-[#EDEDED]"
          >
            <div className="flex items-center p-3">
              <Checkbox
                checked={group.checked}
                className="mr-2 h-6 w-6"
                onCheckedChange={(v) => handleGroupCheck(groupIdx, !!v)}
              />
              <span className="font-bold text-[#181818] flex-1 text-base">
                {group.name}
              </span>
              <span className="text-xs border-[#2D5BFF] text-[#2D5BFF] border font-bold rounded px-2 py-1 mr-2">
                {group.count} Camera
              </span>
              <button
                type="button"
                className="p-1"
                onClick={() =>
                  setGroups((gs) =>
                    gs.map((g, i) =>
                      i === groupIdx ? { ...g, expanded: !g.expanded } : g,
                    ),
                  )
                }
              >
                {group.expanded ? (
                  <ChevronUp className="w-4 h-4 text-[#2D5BFF]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#2D5BFF]" />
                )}
              </button>
            </div>
            {/* Danh sách camera trong group */}
            {group.expanded && group.cameras.length > 0 && (
              <div className="bg-white border-t border-[#E4E4E7] px-2">
                {group.cameras.map((cam: CameraWithChecked, camIdx: number) => (
                  <div
                    key={cam.id}
                    className="flex items-center py-2 px-2 border-b border-[#E4E4E7] last:border-b-0"
                  >
                    <Checkbox
                      checked={cam.checked}
                      className="mr-10 h-6 w-6"
                      onCheckedChange={(v) =>
                        handleCameraCheck(groupIdx, camIdx, !!v)
                      }
                    />
                    <span className="text-[14px] flex-1 text-[#5C5C5C] flex items-center gap-2">
                      <CameraIcon />
                      {cam.name}
                    </span>
                    <span
                      className={`w-3 h-3 rounded-full ml-2 ${
                        cam.status === 'Đèn xanh' || cam.status === 'green'
                          ? 'bg-green-500'
                          : 'bg-red-500'
                      }`}
                    ></span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      {/* Footer */}
      <div className="flex items-center justify-end gap-4 px-10 py-6 border-t bg-white rounded-b-2xl">
        <Button
          variant="outline"
          size="lg"
          className="rounded-lg bg-[#ECF0FF] text-[#2D5BFF] font-extrabold text-base px-8 py-3 w-32"
          onClick={onClose}
        >
          Bỏ qua
        </Button>
        <Button
          className="rounded-lg bg-[#2D5BFF] text-white font-extrabold text-base px-8 py-3"
          onClick={() => onConfirm?.(getCheckedCameraIds())}
          size="lg"
        >
          Xác nhận ({selectedCount} Camera)
        </Button>
      </div>
    </CustomModal>
  )
}
