import React from 'react'
import { GridIcon } from '../ui/icons'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface CameraGridSelectorProps {
  pageSize: number
  setPageSize: (n: number) => void
  WINDOW_DIVISIONS: Array<number>
  showGridDropdown: boolean
  setShowGridDropdown: (v: boolean) => void
}

const CameraGridSelector: React.FC<CameraGridSelectorProps> = ({
  pageSize,
  setPageSize,
  WINDOW_DIVISIONS,
  showGridDropdown,
  setShowGridDropdown,
}) => (
  <Popover open={showGridDropdown} onOpenChange={setShowGridDropdown}>
    <PopoverTrigger asChild>
      <button className="flex items-center justify-center" type="button">
        <GridIcon />
      </button>
    </PopoverTrigger>
    <PopoverContent align="end" className="w-[240px] p-4">
      <div className="font-bold text-base mb-2">SL Camera trong 1 trang</div>
      <div className="flex gap-3">
        {WINDOW_DIVISIONS.map((num) => (
          <button
            key={num}
            className={`flex flex-col items-center justify-center w-12 h-12 rounded border transition-all
              ${pageSize === num ? 'border-blue-500 bg-gray-100' : 'border-gray-300 bg-gray-50'}
            `}
            onClick={() => {
              setPageSize(num)
              setShowGridDropdown(false)
            }}
          >
            <div className="text-lg font-bold text-gray-700">{num}</div>
          </button>
        ))}
      </div>
    </PopoverContent>
  </Popover>
)

export default CameraGridSelector
