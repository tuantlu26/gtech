import * as React from 'react'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

interface DatePickerProps {
  selected?: Date
  onSelect?: (date?: Date) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  showTime?: boolean // Thêm prop để cho phép chọn thời gian
  showSeconds?: boolean // Thêm prop để cho phép chọn giây
  clearable?: boolean // Thêm prop để cho phép xóa
}

export function DatePicker({
  selected,
  onSelect,
  placeholder = 'Chọn ngày',
  disabled = false,
  className,
  showTime = false, // Mặc định không hiển thị time
  showSeconds = false, // Mặc định không hiển thị giây
  clearable = false,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [timeValue, setTimeValue] = React.useState('')

  // Refs cho scroll containers
  const hoursRef = React.useRef<HTMLDivElement>(null)
  const minutesRef = React.useRef<HTMLDivElement>(null)
  const secondsRef = React.useRef<HTMLDivElement>(null)

  // Cập nhật time value khi selected date thay đổi
  React.useEffect(() => {
    if (selected && showTime) {
      const hours = selected.getHours().toString().padStart(2, '0')
      const minutes = selected.getMinutes().toString().padStart(2, '0')
      const seconds = selected.getSeconds().toString().padStart(2, '0')

      if (showSeconds) {
        setTimeValue(`${hours}:${minutes}:${seconds}`)
      } else {
        setTimeValue(`${hours}:${minutes}`)
      }
    }
  }, [selected, showTime, showSeconds])

  // Hàm scroll đến giá trị được chọn
  const scrollToValue = React.useCallback(
    (hours: number, minutes: number, seconds: number) => {
      const buttonHeight = 24 // h-6 = 24px

      if (hoursRef.current) {
        hoursRef.current.scrollTop = hours * buttonHeight
      }
      if (minutesRef.current) {
        minutesRef.current.scrollTop = minutes * buttonHeight
      }
      if (secondsRef.current) {
        secondsRef.current.scrollTop = seconds * buttonHeight
      }
    },
    [],
  )

  // Effect để scroll đến giá trị hiện tại khi mở modal
  React.useEffect(() => {
    if (open && showTime && selected) {
      const hours = selected.getHours()
      const minutes = selected.getMinutes()
      const seconds = selected.getSeconds()

      // Delay nhỏ để đảm bảo DOM đã render
      setTimeout(() => {
        scrollToValue(hours, minutes, seconds)
      }, 100)
    }
  }, [open, showTime, selected, scrollToValue])

  // Format time cho hiển thị
  const formatTimeDisplay = React.useCallback((date: Date | undefined) => {
    if (!date) return '00:00:00'
    return format(date, 'HH:mm:ss')
  }, [])

  // Xử lý thay đổi thời gian (scroll picker)
  const handleTimeChange = React.useCallback(
    (hours: number, minutes: number, seconds: number) => {
      if (!selected) return

      const newDate = new Date(selected)
      newDate.setHours(hours, minutes, seconds, 0)
      onSelect?.(newDate)

      // Cập nhật timeValue
      const hoursStr = hours.toString().padStart(2, '0')
      const minutesStr = minutes.toString().padStart(2, '0')
      const secondsStr = seconds.toString().padStart(2, '0')

      if (showSeconds) {
        setTimeValue(`${hoursStr}:${minutesStr}:${secondsStr}`)
      } else {
        setTimeValue(`${hoursStr}:${minutesStr}`)
      }

      // Scroll để đưa giá trị được chọn lên đầu
      scrollToValue(hours, minutes, seconds)
    },
    [selected, onSelect, showSeconds, scrollToValue],
  )

  // Xử lý chọn ngày
  const handleDateSelect = (date?: Date) => {
    if (!date) {
      onSelect?.(undefined)
      return
    }

    const newDate = new Date(date)

    // Nếu có showTime và đã có timeValue, áp dụng thời gian
    if (showTime && timeValue) {
      const timeParts = timeValue.split(':').map(Number)
      const hours = timeParts[0] || 0
      const minutes = timeParts[1] || 0
      const seconds = showSeconds ? timeParts[2] || 0 : 0

      if (!isNaN(hours) && !isNaN(minutes) && !isNaN(seconds)) {
        newDate.setHours(hours, minutes, seconds, 0)
      }
    } else if (showTime) {
      // Nếu chưa có time, set time mặc định là hiện tại
      const now = new Date()
      newDate.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), 0)

      const hours = now.getHours().toString().padStart(2, '0')
      const minutes = now.getMinutes().toString().padStart(2, '0')
      const seconds = now.getSeconds().toString().padStart(2, '0')

      if (showSeconds) {
        setTimeValue(`${hours}:${minutes}:${seconds}`)
      } else {
        setTimeValue(`${hours}:${minutes}`)
      }
    }

    onSelect?.(newDate)

    // Chỉ đóng popover nếu không có time selection
    if (!showTime) {
      setOpen(false)
    }
  }

  // Xử lý xóa giá trị
  const handleClear = () => {
    onSelect?.(undefined)
    setTimeValue('')
    setOpen(false)
  }

  // Format hiển thị
  const formatDisplay = (date: Date) => {
    if (showTime) {
      if (showSeconds) {
        return format(date, 'dd/MM/yyyy, HH:mm:ss')
      }
      return format(date, 'dd/MM/yyyy, HH:mm')
    }
    return format(date, 'dd/MM/yyyy')
  }

  // Get current time values
  const currentHours = selected ? selected.getHours() : 0
  const currentMinutes = selected ? selected.getMinutes() : 0
  const currentSeconds = selected ? selected.getSeconds() : 0

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-start text-left font-normal hover:bg-gray-100 hover:text-gray-700',
            !selected && 'text-muted-foreground',
            className,
          )}
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {selected ? formatDisplay(selected) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 flex" align="start">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={handleDateSelect}
          initialFocus
        />
        {showTime && (
          <div className="border-l p-4 space-y-3">
            <Label className="text-sm font-medium">Thời gian</Label>

            {/* Time display */}
            <div className="text-center text-sm font-medium text-gray-700">
              {formatTimeDisplay(selected)}
            </div>

            {/* 3 cột cho giờ/phút/giây */}
            <div className="flex gap-2">
              {/* Hours column */}
              <div className="flex flex-col items-center">
                <Label className="text-xs text-muted-foreground mb-1">
                  Giờ
                </Label>
                <div
                  ref={hoursRef}
                  className="h-48 w-12 overflow-y-auto border border-gray-300 rounded"
                >
                  {Array.from({ length: 24 }, (_, i) => (
                    <button
                      key={i}
                      type="button"
                      className={cn(
                        'w-full h-6 text-xs hover:bg-blue-100 flex items-center justify-center',
                        currentHours === i && 'bg-blue-500 text-white',
                      )}
                      onClick={() =>
                        handleTimeChange(i, currentMinutes, currentSeconds)
                      }
                    >
                      {i.toString().padStart(2, '0')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Minutes column */}
              <div className="flex flex-col items-center">
                <Label className="text-xs text-muted-foreground mb-1">
                  Phút
                </Label>
                <div
                  ref={minutesRef}
                  className="h-48 w-12 overflow-y-auto border border-gray-300 rounded"
                >
                  {Array.from({ length: 60 }, (_, i) => (
                    <button
                      key={i}
                      type="button"
                      className={cn(
                        'w-full h-6 text-xs hover:bg-blue-100 flex items-center justify-center',
                        currentMinutes === i && 'bg-blue-500 text-white',
                      )}
                      onClick={() =>
                        handleTimeChange(currentHours, i, currentSeconds)
                      }
                    >
                      {i.toString().padStart(2, '0')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Seconds column */}
              {showSeconds && (
                <div className="flex flex-col items-center">
                  <Label className="text-xs text-muted-foreground mb-1">
                    Giây
                  </Label>
                  <div
                    ref={secondsRef}
                    className="h-48 w-12 overflow-y-auto border border-gray-300 rounded"
                  >
                    {Array.from({ length: 60 }, (_, i) => (
                      <button
                        key={i}
                        type="button"
                        className={cn(
                          'w-full h-6 text-xs hover:bg-blue-100 flex items-center justify-center',
                          currentSeconds === i && 'bg-blue-500 text-white',
                        )}
                        onClick={() =>
                          handleTimeChange(currentHours, currentMinutes, i)
                        }
                      >
                        {i.toString().padStart(2, '0')}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {clearable && selected && (
          <div className="border-t p-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleClear}
              className="w-full"
            >
              Xóa
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
