import React, { useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Info, Plus, Minus } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import type { PenaltyConfig } from './types'

interface PenaltiesSectionProps {
  penalties: PenaltyConfig[]
  onAddPenalty: () => void
  onRemovePenalty: (index: number) => void
  onUpdatePenalty: (
    index: number,
    field: 'minutes' | 'value',
    value: number,
  ) => void
}

// Component tối ưu với React.memo để tránh re-render không cần thiết
const PenaltiesSection = React.memo(
  ({
    penalties,
    onAddPenalty,
    onRemovePenalty,
    onUpdatePenalty,
  }: PenaltiesSectionProps) => {
    // Memoize handlers với useCallback
    const handleMinutesChange = useCallback(
      (index: number, value: string) => {
        onUpdatePenalty(index, 'minutes', Number(value))
      },
      [onUpdatePenalty],
    )

    const handleValueChange = useCallback(
      (index: number, value: string) => {
        onUpdatePenalty(index, 'value', Number(value))
      },
      [onUpdatePenalty],
    )

    const handleRemove = useCallback(
      (index: number) => {
        onRemovePenalty(index)
      },
      [onRemovePenalty],
    )

    return (
      <div className="space-y-2">
        <p className="text-sm font-bold flex items-center gap-x-1 text-gray-900">
          Cấu hình phạt quá thời gian quy định
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="size-4 text-gray-400" />
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs">
              <p className="text-sm font-medium">
                Áp dụng phí khi thời gian gửi xe vượt quá thời lượng quy định,
                ví dụ sau 300 phút sẽ bị tính thêm chi phí.
              </p>
            </TooltipContent>
          </Tooltip>
        </p>

        <div className="space-y-6">
          {penalties.map((penalty, index) => (
            <div key={index} className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex gap-2 items-center">
                  <p className="text-sm text-red-500 font-medium">{'>'}</p>
                  <Input
                    type="number"
                    value={penalty.minutes}
                    onChange={(e) => handleMinutesChange(index, e.target.value)}
                    placeholder="0"
                  />
                  <span className="text-sm text-gray-600">Phút</span>
                </div>
              </div>
              <div>
                <div className="flex gap-2 items-center">
                  <span className="text-sm text-gray-700 font-bold whitespace-nowrap">
                    Mức phạt:
                  </span>
                  <Input
                    type="number"
                    value={penalty.value}
                    onChange={(e) => handleValueChange(index, e.target.value)}
                    placeholder="0"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemove(index)}
                    disabled={penalties.length <= 1}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}

          {/* Nút thêm mức phạt trong khung nét đứt */}
          <div className="border-1 border-dashed rounded-lg">
            <Button
              type="button"
              variant="ghost"
              onClick={onAddPenalty}
              className="w-full hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
            >
              <Plus className="size-4" />
              Thêm mức phạt
            </Button>
          </div>
        </div>
      </div>
    )
  },
)

PenaltiesSection.displayName = 'PenaltiesSection'

export default PenaltiesSection
