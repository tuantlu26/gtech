import React, { useCallback, useMemo } from 'react'
import { FileSpreadsheet, RefreshCw, Trash2 } from 'lucide-react'
import { MultiSelect } from '../ui/multi-select'
import type {
  VoucherUsageFilters,
  VoucherUsageStats,
} from '@/hooks/useVoucherUsage'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { Checkbox } from '@/components/ui/checkbox'
import { VoucherUsageStatsCards } from '@/components/reports/VoucherUsageStatsCards'
import { useCreatorsForSelectWithDisplayName } from '@/hooks/useCreators'
import { useVoucherTypesForMultiSelect } from '@/hooks/useVoucherTypes'

interface VoucherUsageFilterFormProps {
  filters: VoucherUsageFilters
  onFiltersChange: (filters: VoucherUsageFilters) => void
  isLoading?: boolean
  isRefreshing?: boolean
  onResetFilters?: () => void
  onReload?: () => void
  onExportExcel?: () => void
  stats?: VoucherUsageStats
}

/**
 * Component form filter cho voucher usage
 * Bao gồm: từ khóa, voucher, áp dụng bởi, ngày áp dụng, checkbox lọc theo số tiền và action buttons
 */
export const VoucherUsageFilterForm = React.memo<VoucherUsageFilterFormProps>(
  ({
    filters,
    onFiltersChange,
    isLoading = false,
    isRefreshing = false,
    onResetFilters,
    onReload,
    onExportExcel,
    stats,
  }) => {
    // Handle filter changes
    const handleFilterChange = useCallback(
      (key: keyof VoucherUsageFilters, value: any) => {
        const newFilters = { ...filters, [key]: value }
        // Reset về trang đầu khi filter thay đổi
        if (key !== 'pageIndex' && key !== 'pageSize') {
          newFilters.pageIndex = 0
        }
        onFiltersChange(newFilters)
      },
      [filters, onFiltersChange],
    )

    // Tính số bộ lọc đang được áp dụng
    const activeFiltersCount = useMemo(() => {
      let count = 0

      // Từ khóa
      if (filters.searchText?.trim()) {
        count++
      }

      // Voucher IDs
      if (filters.voucherIds && filters.voucherIds.length > 0) {
        count++
      }

      // Áp dụng bởi
      if (filters.appliedBy && filters.appliedBy.length > 0) {
        count++
      }

      // Khoảng thời gian (từ ngày và đến ngày tính là 1 filter)
      if (filters.fromDate || filters.toDate) {
        count++
      }

      // Checkbox lọc theo số tiền giảm giá
      if ((filters.minDiscountAmount || 0) > 0) {
        count++
      }

      return count
    }, [filters])

    // Handle reset filters - sử dụng callback từ parent nếu có
    const handleReset = useCallback(() => {
      if (onResetFilters) {
        onResetFilters()
      } else {
        // Fallback logic nếu không có callback
        onFiltersChange({
          pageIndex: 0,
          pageSize: 10,
          searchText: '',
          voucherIds: [], // Thay đổi từ voucherName thành voucherIds
          appliedBy: [],
          fromDate: '',
          toDate: '',
          minDiscountAmount: 0,
          sortBy: 'd.created_utc',
          sortOrder: 'desc',
        })
      }
    }, [onFiltersChange, onResetFilters])

    // Handle date range submit from DateRangePicker
    const handleDateRangeSubmit = useCallback(
      (fromDate: string | undefined, toDate: string | undefined) => {
        const newFilters = { ...filters }

        // Process fromDate
        if (fromDate) {
          // Nếu đã có format YYYY-MM-DD HH:mm:ss từ DateRangePicker, giữ nguyên
          if (fromDate.match(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)) {
            newFilters.fromDate = fromDate
          } else {
            // Fallback logic cho các format khác
            const adjustedFromDate = fromDate.includes('T')
              ? fromDate.replace(/T.*/, ' 00:00:00')
              : `${fromDate} 00:00:00`
            newFilters.fromDate = adjustedFromDate
          }
        } else {
          newFilters.fromDate = ''
        }

        // Process toDate
        if (toDate) {
          // Nếu đã có format YYYY-MM-DD HH:mm:ss từ DateRangePicker, giữ nguyên
          if (toDate.match(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)) {
            newFilters.toDate = toDate
          } else {
            // Fallback logic cho các format khác
            const adjustedToDate = toDate.includes('T')
              ? toDate.replace(/T.*/, ' 23:59:59')
              : `${toDate} 23:59:59`
            newFilters.toDate = adjustedToDate
          }
        } else {
          newFilters.toDate = ''
        }

        // Reset về trang đầu khi filter thay đổi
        newFilters.pageIndex = 0

        onFiltersChange(newFilters)
      },
      [filters, onFiltersChange],
    )

    const { data: creators = [] } = useCreatorsForSelectWithDisplayName()
    const { voucherOptionsForMultiSelect } = useVoucherTypesForMultiSelect()

    return (
      <div className="border border-gray-200 rounded-lg p-2">
        {/* Từ khóa, Voucher, Áp dụng bởi */}
        <div className="grid grid-cols-1 2xl:grid-cols-2 gap-2 mb-2">
          {/* Từ khóa */}
          <div className="space-y-2 w-full">
            <label className="text-sm font-medium text-gray-700">Từ khóa</label>
            <Input
              placeholder="Tìm kiếm theo biển số, tên voucher..."
              value={filters.searchText || ''}
              onChange={(e) => handleFilterChange('searchText', e.target.value)}
              disabled={isLoading}
              className="w-full"
            />
          </div>

          {/* Voucher - Thay đổi thành MultiSelect */}
          <div className="space-y-2 w-full">
            <label className="text-sm font-medium text-gray-700">Voucher</label>
            <MultiSelect
              options={voucherOptionsForMultiSelect}
              selectedValues={filters.voucherIds || []}
              onSelectionChange={(value) => {
                handleFilterChange('voucherIds', value)
              }}
              placeholder="Chọn voucher"
              className="w-full"
            />
          </div>

          {/* Áp dụng bởi */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Áp dụng bởi
            </label>
            <MultiSelect
              options={creators}
              selectedValues={filters.appliedBy || []}
              onSelectionChange={(value) => {
                handleFilterChange('appliedBy', value)
              }}
              placeholder="Chọn người áp dụng"
              className="w-full"
            />
          </div>

          {/* Ngày áp dụng */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Ngày áp dụng
            </label>
            <DateRangePicker
              fromValue={filters.fromDate}
              toValue={filters.toDate}
              onSubmit={(fromDate, toDate) => {
                handleDateRangeSubmit(fromDate, toDate)
              }}
              fromPlaceholder="Chọn ngày bắt đầu"
              toPlaceholder="Chọn ngày kết thúc"
            />
          </div>
        </div>

        {/* Checkbox và Action buttons */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div className="flex gap-x-2">
            {stats && <VoucherUsageStatsCards stats={stats} />}
            {/* Checkbox */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="minDiscountFilter"
                checked={(filters.minDiscountAmount || 0) > 0}
                onCheckedChange={(checked) => {
                  handleFilterChange('minDiscountAmount', checked ? 1 : 0)
                }}
                disabled={isLoading}
              />
              <label
                htmlFor="minDiscountFilter"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Chỉ hiển thị các lượt giảm giá lớn hơn 0 VNĐ
              </label>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleReset}
              size="sm"
              className="cursor-pointer relative font-bold text-sm"
              disabled={isLoading}
            >
              <Trash2 className="h-4 w-4" />
              Xóa bộ lọc
              {activeFiltersCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#53c41a] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                  {activeFiltersCount}
                </span>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={onReload}
              size="sm"
              className="cursor-pointer font-bold text-sm"
              disabled={isRefreshing || isLoading}
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              Tải lại
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer font-bold text-sm"
              onClick={onExportExcel}
              disabled={isLoading}
            >
              <FileSpreadsheet className="h-4 w-4" />
              Xuất excel
            </Button>
          </div>
        </div>
      </div>
    )
  },
)

VoucherUsageFilterForm.displayName = 'VoucherUsageFilterForm'
