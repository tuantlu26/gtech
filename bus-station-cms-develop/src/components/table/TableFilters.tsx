import React from 'react'
import { CalendarIcon, ChevronDown, Search } from 'lucide-react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import type { DateRange } from 'react-day-picker'
import type {
  DateFilterConfig,
  FilterConfig,
  NumberFilterConfig,
  SelectFilterConfig,
  TableFiltersProps,
  TextFilterConfig,
} from './types'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export interface TableFiltersWithApplyProps extends TableFiltersProps {
  onApply?: (localValues: Record<string, unknown>) => void
  showApplyButton?: boolean // Control việc hiển thị nút Apply
}

/**
 * Cách sử dụng showApplyButton:
 *
 * // Mode 1: Hiển thị nút Apply (default)
 * <TableFilters
 *   showApplyButton={true}
 *   onApply={(values) => console.log('Apply:', values)}
 * />
 *
 * // Mode 2: Ẩn nút Apply - filter ngay lập tức
 * <TableFilters
 *   showApplyButton={false}
 *   onChange={(key, value) => console.log('Instant filter:', key, value)}
 * />
 */

export function TableFilters({
  filters,
  values,
  onChange,
  // onReset,
  // showReset = true,
  className,
  onApply,
  showApplyButton = true, // Default hiển thị nút Apply
}: TableFiltersWithApplyProps) {
  // Local state để lưu trữ values tạm thời trước khi apply
  const [localValues, setLocalValues] =
    React.useState<Record<string, unknown>>(values)

  // Sync local values với props values khi có thay đổi từ parent
  React.useEffect(() => {
    setLocalValues(values)
  }, [values])

  // Đếm số filter đang active (dựa trên actual values, không phải local)
  // const activeFiltersCount = React.useMemo(() => {
  //   return Object.entries(values).filter(([, value]) => {
  //     if (Array.isArray(value)) return value.length > 0
  //     return value !== undefined && value !== null && value !== ''
  //   }).length
  // }, [values])

  // Handle local value change
  const handleLocalChange = (key: string, value: unknown) => {
    setLocalValues((prev) => {
      const newValues = { ...prev }

      if (value === '' || value === undefined) {
        delete newValues[key]
      } else {
        newValues[key] = value
      }

      return newValues
    })

    // Nếu không có nút Apply hoặc không có onApply, apply ngay lập tức
    if (!showApplyButton || !onApply) {
      onChange(key, value)
    }
  }

  // Áp dụng filter: gọi onApply nếu có, hoặc apply localValues vào onChange cho từng filter
  const handleApplyFilters = () => {
    if (onApply) {
      onApply(localValues)
      return
    }
    // Apply từng filter từ localValues
    Object.keys(localValues).forEach((key) => {
      if (localValues[key] !== values[key]) {
        onChange(key, localValues[key])
      }
    })
    // Remove filters không còn trong localValues
    Object.keys(values).forEach((key) => {
      if (!(key in localValues)) {
        onChange(key, undefined)
      }
    })
  }

  // Reset filters
  // const handleReset = () => {
  //   setLocalValues({})
  //   if (onReset) {
  //     onReset()
  //   } else {
  //     // Reset tất cả filters về giá trị mặc định
  //     filters.forEach((filter) => {
  //       onChange(filter.key, undefined)
  //     })
  //   }
  // }

  // Tách search filter và other filters
  const searchFilter = filters.find(
    (f) => f.type === 'search' || f.type === 'text',
  )
  const otherFilters = filters.filter(
    (f) => f.type !== 'search' && f.type !== 'text',
  )

  // Xác định có phải chỉ có 1 filter
  // const onlyOneFilter = filters.length === 1

  // Bỏ auto-apply, chỉ apply khi bấm nút
  // React.useEffect(() => {
  //   if (!onlyOneFilter) return
  //   const timeout = setTimeout(() => {
  //     handleApplyFilters()
  //   }, 1000)
  //   return () => clearTimeout(timeout)
  // }, [localValues, onlyOneFilter])

  // Check if có thay đổi so với values hiện tại để hiển thị nút Apply
  const hasChanges = React.useMemo(() => {
    return JSON.stringify(localValues) !== JSON.stringify(values)
  }, [localValues, values])

  const renderFilter = (filter: FilterConfig) => {
    switch (filter.type) {
      case 'text':
      case 'search':
        return (
          <SearchFilter
            key={filter.key}
            config={filter}
            value={(localValues[filter.key] as string) || ''}
            onChange={(value) => handleLocalChange(filter.key, value)}
          />
        )

      case 'select':
        return (
          <SelectFilter
            key={filter.key}
            config={filter}
            value={localValues[filter.key]}
            onChange={(value) => handleLocalChange(filter.key, value)}
          />
        )

      case 'date':
        return (
          <DateFilter
            key={filter.key}
            config={filter}
            value={localValues[filter.key] as Date}
            onChange={(value) => handleLocalChange(filter.key, value)}
          />
        )

      case 'daterange':
        return (
          <DateRangeFilter
            key={filter.key}
            config={filter}
            value={localValues[filter.key] as { from?: Date; to?: Date }}
            onChange={(value) => handleLocalChange(filter.key, value)}
          />
        )

      case 'number':
        return (
          <NumberFilter
            key={filter.key}
            config={filter}
            value={localValues[filter.key] as number}
            onChange={(value) => handleLocalChange(filter.key, value)}
          />
        )

      default:
        return null
    }
  }

  return (
    <div className={cn(className)}>
      {/* Main Filter Bar */}
      <div className="flex items-center gap-2">
        {/* Search Input */}
        {searchFilter && (
          <div className="flex-1 max-w-md">{renderFilter(searchFilter)}</div>
        )}

        {/* Filter Dropdowns */}
        <div className="flex items-center flex-wrap gap-3 ml-auto">
          {otherFilters.map((filter) => (
            <div key={filter.key}>{renderFilter(filter)}</div>
          ))}

          {/* Nút Áp dụng filter - chỉ hiển thị khi showApplyButton = true và có onApply */}
          {showApplyButton && onApply && (
            <Button
              variant="default"
              onClick={handleApplyFilters}
              size="sm"
              className="cursor-pointer"
              disabled={!hasChanges}
            >
              <Search className="size-4" />
            </Button>
          )}
        </div>
        {/* Reset Button */}
        {/* <Button
          variant="outline"
          onClick={handleReset}
          className="flex items-center gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          Xóa bộ lọc
        </Button> */}
      </div>

      {/* Active Filters Display */}
      {/* {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm font-medium text-gray-700">Bộ lọc:</span>
          {Object.entries(values).map(([key, value]) => {
            if (!value || (Array.isArray(value) && value.length === 0))
              return null

            const filter = filters.find((f) => f.key === key)
            if (!filter) return null

            return (
              <ActiveFilterTag
                key={key}
                filter={filter}
                value={value}
                onRemove={() => onChange(key, undefined)}
              />
            )
          })}
        </div>
      )} */}
    </div>
  )
}

// Search Filter Component
const SearchFilter: React.FC<{
  config: TextFilterConfig
  value: string
  onChange: (value: string) => void
}> = ({ config, value, onChange }) => (
  <div className="relative">
    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
    <Input
      placeholder={config.placeholder || 'Tìm kiếm'}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="pl-10 h-9 border-gray-300 rounded-lg"
    />
  </div>
)

// Select Filter Component với design giống dropdown
const SelectFilter: React.FC<{
  config: SelectFilterConfig
  value: unknown
  onChange: (value: unknown) => void
}> = ({ config, value, onChange }) => {
  // Tìm option đã chọn để hiển thị label
  const selectedOption = config.options.find((opt) => opt.value === value)
  const displayLabel = selectedOption ? selectedOption.label : config.label

  const handleValueChange = (newValue: string) => {
    // Sử dụng "__ALL__" để tránh conflict với data thực tế
    if (newValue === '__ALL__') {
      onChange(undefined)
    } else {
      onChange(newValue)
    }
  }

  return (
    <Select
      value={value ? String(value) : '__ALL__'}
      onValueChange={handleValueChange}
    >
      <SelectTrigger className="h-9 min-w-[120px] border-gray-300 rounded-lg bg-white cursor-pointer">
        <span className="text-sm">{displayLabel}</span>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__ALL__">
          Tất cả {config.label.toLowerCase()}
        </SelectItem>
        {config.options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value.toString()}
            className="cursor-pointer"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const DateFilter: React.FC<{
  config: DateFilterConfig
  value: Date | undefined
  onChange: (value: Date | undefined) => void
}> = ({ config, value, onChange }) => (
  <Popover>
    <PopoverTrigger asChild>
      <Button
        variant="outline"
        className="h-9 min-w-[120px] justify-start text-left font-normal border-gray-300 rounded-lg bg-white"
      >
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4" />
          <span className="text-sm">
            {value ? format(value, 'dd/MM/yyyy', { locale: vi }) : config.label}
          </span>
        </div>
        <ChevronDown className="h-4 w-4 ml-auto" />
      </Button>
    </PopoverTrigger>
    <PopoverContent className="w-auto p-0">
      <Calendar
        mode="single"
        selected={value}
        onSelect={onChange}
        initialFocus
      />
    </PopoverContent>
  </Popover>
)

export const DateRangeFilter: React.FC<{
  config: DateFilterConfig
  value: { from?: Date; to?: Date } | undefined
  onChange: (value: { from?: Date; to?: Date } | undefined) => void
}> = ({ config, value, onChange }) => {
  const dateRange: DateRange | undefined = value
    ? { from: value.from, to: value.to }
    : undefined

  const handleChange = (range: DateRange | undefined) => {
    onChange(range ? { from: range.from, to: range.to } : undefined)
  }

  const displayText = value?.from
    ? value.to
      ? `${format(value.from, 'dd/MM/yyyy', { locale: vi })} - ${format(value.to, 'dd/MM/yyyy', { locale: vi })}`
      : format(value.from, 'dd/MM/yyyy', { locale: vi })
    : config.label

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="h-9 min-w-[140px] w-full justify-start text-left font-normal border-gray-300 rounded-lg bg-white"
        >
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4" />
            <span className="text-sm">{displayText}</span>
          </div>
          <ChevronDown className="h-4 w-4 ml-auto" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="range"
          selected={dateRange}
          onSelect={handleChange}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}

const NumberFilter: React.FC<{
  config: NumberFilterConfig
  value: number | undefined
  onChange: (value: number | undefined) => void
}> = ({ config, value, onChange }) => (
  <Input
    type="number"
    placeholder={config.placeholder}
    value={value || ''}
    min={config.min}
    max={config.max}
    onChange={(e) =>
      onChange(e.target.value ? Number(e.target.value) : undefined)
    }
    className="h-9 min-w-[120px] border-gray-300 rounded-lg"
  />
)

// const ActiveFilterTag: React.FC<{
//   filter: FilterConfig
//   value: unknown
//   onRemove: () => void
// }> = ({ filter, value, onRemove }) => {
//   const getDisplayValue = (): string => {
//     switch (filter.type) {
//       case 'select': {
//         const selectConfig = filter
//         const option = selectConfig.options.find((opt) => opt.value === value)
//         return String(option?.label || value || '')
//       }

//       case 'date':
//         return value instanceof Date
//           ? format(value, 'dd/MM/yyyy', { locale: vi })
//           : String(value || '')

//       case 'daterange': {
//         const range = value as { from?: Date; to?: Date }
//         if (range.from && range.to) {
//           return `${format(range.from, 'dd/MM/yyyy', { locale: vi })} - ${format(range.to, 'dd/MM/yyyy', { locale: vi })}`
//         }
//         return range.from
//           ? format(range.from, 'dd/MM/yyyy', { locale: vi })
//           : String(value || '')
//       }

//       default:
//         return String(value || '')
//     }
//   }

//   return (
//     <Badge
//       variant="secondary"
//       className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 border-blue-200"
//     >
//       <span className="text-xs font-medium">{filter.label}:</span>
//       <span className="text-xs">{getDisplayValue()}</span>
//       <Button
//         variant="ghost"
//         size="sm"
//         className="h-4 w-4 p-0 ml-1 hover:bg-blue-200"
//         onClick={onRemove}
//       >
//         <X className="h-3 w-3" />
//       </Button>
//     </Badge>
//   )
// }
