import { useCallback } from 'react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { ChevronDown } from 'lucide-react'
import type { DateRange } from 'react-day-picker'
import { Calendar as CalendarComponent } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const DateRangePicker = ({
  dateRange,
  onDateRangeChange,
}: {
  dateRange: DateRange | undefined
  onDateRangeChange: (range: DateRange | undefined) => void
}) => {
  const formatDateRange = useCallback((range: DateRange | undefined) => {
    if (!range?.from) return '20/12/2025 - 25/12/2025' // Default như trong design

    if (!range.to) {
      return format(range.from, 'dd/MM/yyyy', { locale: vi })
    }

    return `${format(range.from, 'dd/MM/yyyy', { locale: vi })} - ${format(range.to, 'dd/MM/yyyy', { locale: vi })}`
  }, [])

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            ' w-[250px] border justify-between px-4 py-3 text-left font-normal hover:bg-gray-100',
            !dateRange && 'text-muted-foreground',
          )}
        >
          <div className="flex flex-col gap-1">
            <span className="text-sm text-gray-900">
              {formatDateRange(dateRange)}
            </span>
          </div>
          <ChevronDown className="size-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <CalendarComponent
          mode="range"
          defaultMonth={dateRange?.from}
          selected={dateRange}
          onSelect={onDateRangeChange}
          numberOfMonths={2}
        />
      </PopoverContent>
    </Popover>
  )
}

export default DateRangePicker
