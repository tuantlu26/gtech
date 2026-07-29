import { X } from 'lucide-react'
import React, { useState } from 'react'
import { CustomModal } from '@/components/ui/custom-modal'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'

// Danh sách loại cảnh báo (theo Figma)
export const WARNING_TYPES = [
  { key: 'fire', label: 'Cảnh báo khói cháy', color: '#DC3545' },
  { key: 'crowd', label: 'Phát hiện đám đông', color: '#FF7F37' },
  { key: 'weapon', label: 'Phát hiện cầm vũ khí', color: '#FFC107' },
  { key: 'fight', label: 'Phát hiện đánh nhau', color: '#0DCAF0' },
  { key: 'intrusion', label: 'Phát hiện xâm nhập', color: '#EA00FF' },
  { key: 'forgot', label: 'Phát hiện đồ bỏ quên', color: '#198754' },
  { key: 'face', label: 'Nhận diện người', color: '#0D6EFD' },
  { key: 'slip', label: 'Phát hiện người bị ngã', color: '#5D0DFD' },
]

export default function WarningFilterModal({
  open,
  onClose,
  onConfirm,
  selectedTypes = [],
}: {
  open: boolean
  onClose: () => void
  onConfirm: (types: Array<string>) => void
  selectedTypes?: Array<string>
}) {
  // State tạm cho các loại được chọn
  const [checked, setChecked] = useState<Array<string>>(selectedTypes)
  React.useEffect(() => {
    setChecked(selectedTypes)
  }, [open, selectedTypes])

  const handleCheck = (key: string, value: boolean) => {
    setChecked((prev) =>
      value ? [...prev, key] : prev.filter((k) => k !== key),
    )
  }

  return (
    <CustomModal
      isOpen={open}
      onClose={onClose}
      className="w-[360px] max-w-full rounded-2xl shadow-lg"
      contentClassName="p-10 space-y-6"
      title={null}
    >
      <div className="flex items-center justify-between">
        <p className="text-[18px] font-bold text-[#181818]">Lọc cảnh báo</p>
        <button onClick={onClose} className="p-1 rounded hover:bg-gray-100">
          <X className="w-6 h-6 text-[#747474]" />
        </button>
      </div>
      <div className="pb-2 space-y-6">
        {WARNING_TYPES.map((t) => (
          <label
            key={t.key}
            className="flex items-center gap-3 cursor-pointer select-none"
          >
            <Checkbox
              checked={checked.includes(t.key)}
              onCheckedChange={(v) => handleCheck(t.key, !!v)}
              className="size-6 rounded border-2 border-[#D0D5DD] data-[state=checked]:bg-[#2D5BFF] data-[state=checked]:border-[#2D5BFF]"
            />
            <p
              className="text-sm font-bold px-2 py-0.5"
              style={{
                color: t.color,
                borderRadius: 2,
                backgroundColor:
                  t.color && t.color.startsWith('#') && t.color.length === 7
                    ? `rgba(${parseInt(t.color.slice(1, 3), 16)},${parseInt(t.color.slice(3, 5), 16)},${parseInt(t.color.slice(5, 7), 16)},0.1)`
                    : t.color,
              }}
            >
              {t.label}
            </p>
          </label>
        ))}
      </div>
      <div className="flex items-center justify-end gap-4  bg-white rounded-b-2xl">
        <Button
          variant="outline"
          size="lg"
          className="rounded-lg bg-[#F4F6FB] text-[#2D5BFF] font-extrabold text-base px-8 py-3 w-32"
          onClick={onClose}
        >
          Bỏ qua
        </Button>
        <Button
          className="rounded-lg bg-[#2D5BFF] text-white font-extrabold text-base px-8 py-3 w-32"
          onClick={() => onConfirm(checked)}
          size="lg"
        >
          Xác nhận
        </Button>
      </div>
    </CustomModal>
  )
}
