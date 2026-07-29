import React from 'react'
import { Search } from 'lucide-react'
import type { TablePageHeaderProps } from './types'
import { Input } from '@/components/ui/input'
import { MultiSelect } from '@/components/ui/multi-select'

export const TablePageHeader: React.FC<TablePageHeaderProps> = ({
  searchPlaceholder = 'Tìm kiếm...',
  searchValue = '',
  onSearchChange,
  actions,
  showSearch = true,
  // Props cho multi-select nhóm khách hàng
  showCustomerGroupSelect = false,
  customerGroupOptions = [],
  customerGroupValue,
  onCustomerGroupChange,
  customerGroupPlaceholder = 'Nhóm khách hàng',
  // Props cho total count
  totalCount,
  totalCountLabel = 'Tổng số bản ghi',
}) => {
  // Chuyển đổi options format cho MultiSelect
  const multiSelectOptions = React.useMemo(() => {
    return customerGroupOptions.map((option) => ({
      id: option.value.toString(),
      name: option.label,
    }))
  }, [customerGroupOptions])

  // Chuyển đổi selectedValues cho MultiSelect (từ single value thành array)
  const selectedValues = React.useMemo(() => {
    if (!customerGroupValue) return []
    if (Array.isArray(customerGroupValue))
      return customerGroupValue.map((v) => v.toString())
    return [customerGroupValue.toString()]
  }, [customerGroupValue])

  // Memoize callback để tránh re-render không cần thiết
  const handleCustomerGroupChange = React.useCallback(
    (values: Array<string>) => {
      onCustomerGroupChange?.(values)
    },
    [onCustomerGroupChange],
  )

  const handleSearchChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onSearchChange?.(e.target.value)
    },
    [onSearchChange],
  )

  return (
    <div className="space-y-4">
      {/* Search and Actions section */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-x-4 w-full">
          {/* Actions section */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full">
            {/* Search input */}
            {showSearch && onSearchChange && (
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={searchPlaceholder}
                  value={searchValue}
                  onChange={handleSearchChange}
                  className="pl-10"
                />
              </div>
            )}

            {/* MultiSelect nhóm khách hàng - chỉ hiển thị khi enabled */}
            {showCustomerGroupSelect &&
              multiSelectOptions.length > 0 &&
              onCustomerGroupChange && (
                <div className="min-w-[300px] max-w-[600px]">
                  <MultiSelect
                    options={multiSelectOptions}
                    selectedValues={selectedValues}
                    onSelectionChange={handleCustomerGroupChange}
                    placeholder={customerGroupPlaceholder}
                  />
                </div>
              )}
          </div>

          {/* Total count section */}
          {totalCount !== undefined && (
            <div className="bg-[#0c68e921] text-[#0c68e9] font-semibold text-sm rounded-md py-1.5 px-3 whitespace-nowrap">
              {totalCountLabel}{' '}
              <span className="text-[#063ba7] text-lg">{totalCount}</span>
            </div>
          )}
        </div>

        {/* Custom actions */}
        {actions && (
          <div className="flex items-center justify-end w-full">{actions}</div>
        )}
      </div>
    </div>
  )
}
