import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '../ui/select'
import { CalendarIcon, Clock } from 'lucide-react'
import { Calendar } from '../ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Input } from '../ui/input'
import { format } from 'date-fns'
import { useState } from 'react'
import { MultiSelect } from '../ui/multi-select'
import { Button } from '../ui/button'

// Các hành vi lấy từ SAVED_FILTERS (id: string, name: string)
const BEHAVIOR_OPTIONS = [
  { id: '1', name: 'Đám đông' },
  { id: '2', name: 'Cảnh báo đánh nhau' },
  { id: '3', name: 'Cảnh báo vũ khí' },
  { id: '4', name: 'Cảnh báo người bị ngã' },
  { id: '5', name: 'Cảnh báo khói cháy' },
]

export default function SearchTabContent({
  selectedBehaviors,
  setSelectedBehaviors,
}: {
  selectedBehaviors: string[]
  setSelectedBehaviors: React.Dispatch<React.SetStateAction<string[]>>
}) {
  // State cho ngày/giờ
  const [fromDate, setFromDate] = useState<Date | undefined>(undefined)
  const [fromTime, setFromTime] = useState('')
  const [toDate, setToDate] = useState<Date | undefined>(undefined)
  const [toTime, setToTime] = useState('')

  // Khi chọn MultiSelect, cập nhật state cha
  const handleSelectBehaviors = (values: string[]) => {
    setSelectedBehaviors(values)
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Từ ngày */}
      <div>
        <p className="text-sm mb-2">Tìm kiếm trong khoảng thời gian</p>
        <div className="text-xs font-bold mb-1">Từ ngày</div>
        <div className="flex flex-col gap-2">
          {/* Calendar */}
          <Popover>
            <PopoverTrigger asChild>
              <button
                className="w-full h-10 flex items-center rounded-lg bg-[#F6F6F6] border-none px-3 text-left text-sm focus:outline-none"
                type="button"
              >
                <CalendarIcon className="w-4 h-4 mr-2 text-muted-foreground" />
                <span className="flex-1">
                  {fromDate ? format(fromDate, 'dd/MM/yyyy') : 'Chọn ngày'}
                </span>
              </button>
            </PopoverTrigger>
            <PopoverContent className="p-0" align="start">
              <Calendar
                mode="single"
                selected={fromDate}
                onSelect={setFromDate}
                numberOfMonths={1}
              />
            </PopoverContent>
          </Popover>
          {/* Time input */}
          <div className="w-full h-10 flex items-center rounded-lg bg-[#F6F6F6] relative">
            <Clock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              className="bg-transparent border-none p-0 h-10 text-sm pl-10"
              type="text"
              value={fromTime}
              onChange={(e) => setFromTime(e.target.value)}
              placeholder="Giờ"
            />
          </div>
        </div>
      </div>
      {/* Đến ngày */}
      <div>
        <div className="text-xs font-bold mb-1">Đến ngày</div>
        <div className="flex flex-col gap-2">
          {/* Calendar */}
          <Popover>
            <PopoverTrigger asChild>
              <button
                className="w-full h-10 flex items-center rounded-lg bg-[#F6F6F6] border-none px-3 text-left text-sm focus:outline-none"
                type="button"
              >
                <CalendarIcon className="w-4 h-4 mr-2 text-muted-foreground" />
                <span className="flex-1">
                  {toDate ? format(toDate, 'dd/MM/yyyy') : 'Chọn ngày'}
                </span>
              </button>
            </PopoverTrigger>
            <PopoverContent className="p-0" align="start">
              <Calendar
                mode="single"
                selected={toDate}
                onSelect={setToDate}
                numberOfMonths={1}
              />
            </PopoverContent>
          </Popover>
          {/* Time input */}
          <div className="w-full h-10 flex items-center rounded-lg bg-[#F6F6F6] relative">
            <Clock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              className="bg-transparent border-none p-0 h-10 text-sm pl-10 w-full"
              type="text"
              value={toTime}
              onChange={(e) => setToTime(e.target.value)}
              placeholder="Giờ"
            />
          </div>
        </div>
      </div>
      {/* Camera select */}
      <div>
        <div className="text-xs font-medium mb-1">Chọn camera</div>
        <Select>
          <SelectTrigger className="w-full bg-[#F6F6F6]">
            <SelectValue placeholder="Chọn" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Camera 1</SelectItem>
            <SelectItem value="2">Camera 2</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {/* Hành vi */}
      <div>
        <div className="text-xs font-medium mb-1">Chọn hành vi</div>
        <MultiSelect
          className="bg-[#F6F6F6]"
          options={BEHAVIOR_OPTIONS}
          selectedValues={selectedBehaviors}
          onSelectionChange={handleSelectBehaviors}
          placeholder="Chọn hành vi"
        />
      </div>
      <Button
        className="w-full mt-2 rounded-lg font-bold text-sm cursor-pointer"
        type="button"
        variant="default"
      >
        Tìm kiếm
      </Button>
    </div>
  )
}
