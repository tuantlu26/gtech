import React, { useState } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'

interface IdentityGroupOption {
  id: string
  name: string
  vehicleTypeLabel?: string
  type?: string
}

interface IdentityGroupMultiSelectProps {
  options: Array<IdentityGroupOption>
  selectedValues: Array<string>
  onSelectionChange: (values: Array<string>) => void
  placeholder?: string
  className?: string
}

// Helper functions để style Badge
const getTypeLabel = (group: IdentityGroupOption) => {
  switch (group.type?.toUpperCase()) {
    case 'VIP':
      return 'Vip'
    case 'MONTHLY':
      return 'Tháng'
    case 'DAILY':
    default:
      return 'Ngày'
  }
}

const getTypeColor = (group: IdentityGroupOption) => {
  switch (group.type?.toUpperCase()) {
    case 'VIP':
      return 'bg-purple-500 text-white'
    case 'MONTHLY':
      return 'bg-blue-500 text-white'
    case 'DAILY':
    default:
      return 'bg-gray-500 text-white'
  }
}

const getVehicleTypeColor = (vehicleType: string) => {
  switch (vehicleType.toLowerCase()) {
    case 'ô tô':
      return 'bg-orange-50 text-orange-600'
    case 'xe đạp':
      return 'bg-green-50 text-green-600'
    case 'xe máy':
      return 'bg-blue-200 text-blue-600'
    default:
      return 'bg-orange-500 text-white'
  }
}

/**
 * Component MultiSelect dành riêng cho Identity Groups với hiển thị Badge
 */
export function IdentityGroupMultiSelect({
  options,
  selectedValues,
  onSelectionChange,
  placeholder = 'Chọn nhóm định danh...',
  className,
}: IdentityGroupMultiSelectProps) {
  const [open, setOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')

  // Lọc options theo search
  const filteredOptions = React.useMemo(() => {
    if (!searchValue) return options
    return options.filter((option) =>
      option.name.toLowerCase().includes(searchValue.toLowerCase()),
    )
  }, [options, searchValue])

  // Lấy tên của các options được chọn
  const selectedOptions = React.useMemo(() => {
    return selectedValues
      .map((value) => options.find((option) => option.id === value))
      .filter(Boolean) as Array<IdentityGroupOption>
  }, [selectedValues, options])

  // Toggle selection
  const toggleSelection = (optionId: string) => {
    const newSelection = selectedValues.includes(optionId)
      ? selectedValues.filter((id) => id !== optionId)
      : [...selectedValues, optionId]
    onSelectionChange(newSelection)
  }

  // Xóa một tag
  const removeTag = (optionId: string) => {
    onSelectionChange(selectedValues.filter((id) => id !== optionId))
  }

  return (
    <div className={cn('w-full', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn(
              'w-full justify-between p-2 hover:bg-gray-100 cursor-pointer',
              selectedOptions.length > 0 && 'h-auto', // Auto height when has selections
            )}
          >
            <div className="flex flex-wrap gap-1 flex-1 min-h-0">
              {selectedOptions.length === 0 ? (
                <span className="text-muted-foreground flex items-center min-h-[1.5rem]">
                  {placeholder}
                </span>
              ) : (
                selectedOptions.map((option) => (
                  <Badge
                    key={option.id}
                    variant="secondary"
                    className="text-xs flex items-center gap-1 h-6"
                  >
                    <span className="truncate max-w-[150px]">
                      {option.name}
                    </span>
                    <button
                      type="button"
                      className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer hover:bg-gray-200 p-0.5"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          removeTag(option.id)
                        }
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                      }}
                      onClick={() => removeTag(option.id)}
                    >
                      <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                    </button>
                  </Badge>
                ))
              )}
            </div>
            {/* Hiển thị icon xóa tất cả nếu có giá trị được chọn, ngược lại hiển thị chevron */}
            {selectedOptions.length > 0 ? (
              <button
                type="button"
                className="flex items-center justify-center shrink-0"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onSelectionChange([])
                }}
                onMouseDown={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                }}
              >
                <X
                  className="self-center cursor-pointer transition-opacity bg-gray-300 rounded-full p-1"
                  style={{
                    width: '20px',
                    height: '20px',
                  }}
                />
              </button>
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 opacity-50 self-start mt-1" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[var(--radix-popover-trigger-width)] max-h-[300px] p-0"
          align="start"
        >
          {/* Tắt filter tự động của Command vì chúng ta đang tự quản lý filter */}
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Tìm kiếm..."
              value={searchValue}
              onValueChange={setSearchValue}
            />
            <CommandList>
              <CommandEmpty>Không tìm thấy kết quả</CommandEmpty>
              {filteredOptions.map((option) => (
                <CommandItem
                  key={option.id}
                  value={option.id}
                  onSelect={() => toggleSelection(option.id)}
                >
                  {selectedValues.includes(option.id) && (
                    <Check className={cn('mr-2 h-4 w-4')} />
                  )}
                  <div className="flex items-center justify-between w-full">
                    <span className="flex-1">{option.name}</span>
                    <div className="flex items-center gap-1 ml-2">
                      {option.vehicleTypeLabel && (
                        <Badge
                          variant="secondary"
                          className={`text-xs ${getVehicleTypeColor(
                            option.vehicleTypeLabel,
                          )} border-none`}
                        >
                          {option.vehicleTypeLabel}
                        </Badge>
                      )}
                      <Badge
                        variant="secondary"
                        className={`text-xs ${getTypeColor(option)} border-none`}
                      >
                        {getTypeLabel(option)}
                      </Badge>
                    </div>
                  </div>
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
