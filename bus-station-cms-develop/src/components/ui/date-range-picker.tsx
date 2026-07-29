import React, { useCallback, useEffect, useRef, useState } from 'react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { CalendarIcon, ChevronDown } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

interface DateRangePickerProps {
  fromValue?: string
  toValue?: string
  onFromChange?: (date: string) => void
  onToChange?: (date: string) => void
  onSubmit?: (fromDate: string | undefined, toDate: string | undefined) => void
  fromPlaceholder?: string
  toPlaceholder?: string
  className?: string
}

export function DateRangePicker({
  fromValue,
  toValue,
  //   onFromChange,
  //   onToChange,
  onSubmit,
  fromPlaceholder = 'Từ ngày',
  toPlaceholder = 'Đến ngày',
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false)
  const [activeInput, setActiveInput] = useState<'from' | 'to'>('from')

  // Temporary values - chỉ submit khi đóng modal hoặc click OK
  const [tempFromValue, setTempFromValue] = useState<string | undefined>()
  const [tempToValue, setTempToValue] = useState<string | undefined>()

  // Refs cho scroll containers
  const hoursRef = useRef<HTMLDivElement>(null)
  const minutesRef = useRef<HTMLDivElement>(null)
  const secondsRef = useRef<HTMLDivElement>(null)

  // Hàm format date thành string local
  const formatLocalDateTime = useCallback((date: Date) => {
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    const seconds = date.getSeconds().toString().padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  }, [])

  // Chuyển đổi string thành Date object - sử dụng temp values khi modal mở
  const parseDateTime = useCallback(
    (dateString: string | undefined): Date | undefined => {
      if (!dateString) return undefined

      try {
        // Nếu có format YYYY-MM-DD HH:mm:ss, parse trực tiếp
        if (dateString.match(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/)) {
          // Replace space with T để tạo ISO-like format cho local parsing
          const isoLike = dateString.replace(' ', 'T')
          return new Date(isoLike)
        }
        // Fallback cho các format khác
        return new Date(dateString)
      } catch {
        return undefined
      }
    },
    [],
  )

  const fromDate = open
    ? tempFromValue
      ? parseDateTime(tempFromValue)
      : fromValue
        ? parseDateTime(fromValue)
        : undefined
    : fromValue
      ? parseDateTime(fromValue)
      : undefined
  const toDate = open
    ? tempToValue
      ? parseDateTime(tempToValue)
      : toValue
        ? parseDateTime(toValue)
        : undefined
    : toValue
      ? parseDateTime(toValue)
      : undefined

  // Format date cho hiển thị (bao gồm cả giờ và giây)
  const formatDateTime = useCallback((date: Date | undefined) => {
    if (!date) return ''
    return format(date, 'dd/MM/yyyy HH:mm:ss', { locale: vi })
  }, [])

  // Format time cho header
  const formatTimeDisplay = useCallback((date: Date | undefined) => {
    if (!date) return '00:00:00'
    return format(date, 'HH:mm:ss')
  }, [])

  // Xử lý khi chọn ngày từ calendar
  const handleDateSelect = useCallback(
    (date: Date | undefined) => {
      if (!date) return

      // Giữ nguyên giờ phút nếu đã có, nếu không thì set mặc định
      const currentDate = activeInput === 'from' ? fromDate : toDate
      const newDate = new Date(date)

      if (currentDate) {
        // Giữ nguyên giờ phút của ngày hiện tại
        newDate.setHours(currentDate.getHours())
        newDate.setMinutes(currentDate.getMinutes())
        newDate.setSeconds(currentDate.getSeconds())
      } else {
        // Set giờ mặc định
        if (activeInput === 'from') {
          newDate.setHours(0, 0, 0, 0) // 00:00 cho từ ngày
        } else {
          newDate.setHours(23, 59, 59, 999) // 23:59 cho đến ngày
        }
      }

      if (activeInput === 'from') {
        setTempFromValue(formatLocalDateTime(newDate))
        // Chuyển sang input "to" sau khi chọn "from"
        setActiveInput('to')
      } else {
        setTempToValue(formatLocalDateTime(newDate))
        // Không đóng popover, để user có thể tiếp tục chỉnh sửa
      }
    },
    [activeInput, fromDate, toDate, formatLocalDateTime],
  )

  // Xử lý thay đổi giờ
  const handleTimeChange = useCallback(
    (hours: number, minutes: number, seconds: number) => {
      const currentDate = activeInput === 'from' ? fromDate : toDate
      if (!currentDate) return

      const newDate = new Date(currentDate)
      newDate.setHours(hours, minutes, seconds, 0)

      if (activeInput === 'from') {
        setTempFromValue(formatLocalDateTime(newDate))
      } else {
        setTempToValue(formatLocalDateTime(newDate))
      }

      // Scroll để đưa giá trị được chọn lên đầu
      scrollToValue(hours, minutes, seconds)
    },
    [activeInput, fromDate, toDate, formatLocalDateTime],
  )

  // Hàm scroll đến giá trị được chọn
  const scrollToValue = useCallback(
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

  // Effect để scroll đến giá trị hiện tại khi mở modal hoặc chuyển input
  useEffect(() => {
    if (open) {
      const currentDate = activeInput === 'from' ? fromDate : toDate
      if (currentDate) {
        const hours = currentDate.getHours()
        const minutes = currentDate.getMinutes()
        const seconds = currentDate.getSeconds()

        // Delay nhỏ để đảm bảo DOM đã render
        setTimeout(() => {
          scrollToValue(hours, minutes, seconds)
        }, 100)
      }
    }
  }, [open, activeInput, fromDate, toDate, scrollToValue])

  // Xử lý focus vào input - ngăn đóng dropdown
  const handleInputClick = useCallback(
    (inputType: 'from' | 'to', e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setActiveInput(inputType)
      if (!open) {
        setOpen(true)
        // Khởi tạo temp values từ props khi mở modal
        setTempFromValue(fromValue)
        setTempToValue(toValue)
      }
    },
    [open, fromValue, toValue],
  )

  // Xử lý chuyển đổi giữa from/to mà không đóng dropdown
  const handleInputSwitch = useCallback(
    (inputType: 'from' | 'to', e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setActiveInput(inputType)
      // Không thay đổi trạng thái open
    },
    [],
  )

  // Xử lý khi đóng popover
  const handleOpenChange = useCallback(
    (isOpen: boolean) => {
      setOpen(isOpen)
      if (!isOpen) {
        // Reset active input khi đóng
        setActiveInput('from')
        // Khi đóng, nếu có temp values, trigger callback
        if (tempFromValue || tempToValue) {
          onSubmit?.(tempFromValue, tempToValue)
        }
      }
    },
    [tempFromValue, tempToValue, onSubmit],
  )

  // Xử lý submit (OK button)
  const handleSubmit = useCallback(() => {
    setOpen(false)
    setActiveInput('from')
    // Khi submit, trigger callback với temp values
    if (tempFromValue || tempToValue) {
      onSubmit?.(tempFromValue, tempToValue)
    }
  }, [tempFromValue, tempToValue, onSubmit])

  // Get current time values
  const currentDate = activeInput === 'from' ? fromDate : toDate
  const currentHours = currentDate ? currentDate.getHours() : 0
  const currentMinutes = currentDate ? currentDate.getMinutes() : 0
  const currentSeconds = currentDate ? currentDate.getSeconds() : 0

  return (
    <div className={cn('w-full', className)}>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <div className="relative">
            {/* Container với border chung */}
            <div className="flex border border-gray-300 rounded-lg overflow-hidden bg-white focus-within:ring-2 focus-within:ring-primary/50 focus-within:border-primary">
              {/* Input "Từ ngày" */}
              <button
                type="button"
                className={cn(
                  'flex-1 flex items-center px-3 py-2 text-left text-sm hover:bg-gray-50 transition-colors',
                  activeInput === 'from' && open && 'bg-blue-100',
                )}
                onClick={(e) => handleInputClick('from', e)}
              >
                <CalendarIcon className="mr-2 h-4 w-4 text-gray-400" />
                <span
                  className={cn(fromDate ? 'text-gray-900' : 'text-gray-500')}
                >
                  {formatDateTime(fromDate) || fromPlaceholder}
                </span>
              </button>

              {/* Separator */}
              <div className="w-px bg-gray-300" />

              {/* Input "Đến ngày" */}
              <button
                type="button"
                className={cn(
                  'flex-1 flex items-center px-3 py-2 text-left text-sm hover:bg-gray-50 transition-colors',
                  activeInput === 'to' && open && 'bg-blue-100',
                )}
                onClick={(e) => handleInputClick('to', e)}
              >
                <span
                  className={cn(toDate ? 'text-gray-900' : 'text-gray-500')}
                >
                  {formatDateTime(toDate) || toPlaceholder}
                </span>
                <ChevronDown className="ml-auto h-4 w-4 text-gray-400" />
              </button>
            </div>
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-4">
            {/* Header hiển thị input đang active */}
            <div className="mb-3 text-sm font-medium text-gray-700">
              {activeInput === 'from'
                ? 'Chọn ngày bắt đầu'
                : 'Chọn ngày kết thúc'}
            </div>

            {/* Main content: Calendar + Time picker side by side */}
            <div className="flex gap-4">
              {/* Calendar bên trái */}
              <div>
                <Calendar
                  mode="single"
                  selected={activeInput === 'from' ? fromDate : toDate}
                  onSelect={handleDateSelect}
                  locale={vi}
                  initialFocus
                />
              </div>

              {/* Time picker bên phải */}
              <div className="flex flex-col justify-center">
                <div className="text-center mb-4 text-sm font-medium text-gray-700">
                  {formatTimeDisplay(currentDate)}
                </div>

                {/* 3 cột cho giờ/phút/giây */}
                <div className="flex gap-2">
                  {/* Hours column */}
                  <div className="flex flex-col items-center">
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
                  <div className="flex flex-col items-center">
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
                </div>
              </div>
            </div>

            {/* Buttons để chuyển đổi giữa from/to */}
            <div className="flex gap-2 mt-4 pt-3 border-t">
              <button
                type="button"
                className={cn(
                  'flex-1 px-3 py-1 text-xs rounded border',
                  activeInput === 'from'
                    ? 'bg-blue-100 border-blue-300 text-blue-700'
                    : 'bg-gray-100 border-gray-300 text-gray-600 hover:bg-gray-200',
                )}
                onClick={(e) => handleInputSwitch('from', e)}
              >
                Từ ngày
              </button>
              <button
                type="button"
                className={cn(
                  'flex-1 px-3 py-1 text-xs rounded border',
                  activeInput === 'to'
                    ? 'bg-blue-100 border-blue-300 text-blue-700'
                    : 'bg-gray-100 border-gray-300 text-gray-600 hover:bg-gray-200',
                )}
                onClick={(e) => handleInputSwitch('to', e)}
              >
                Đến ngày
              </button>
            </div>

            {/* OK Button */}
            <div className="mt-3 pt-3 border-t">
              <Button
                onClick={handleSubmit}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                size="sm"
              >
                OK
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
