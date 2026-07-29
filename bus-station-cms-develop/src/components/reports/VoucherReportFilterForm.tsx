import React, { useCallback, useEffect } from 'react'
import { MultiSelect } from '../ui/multi-select'
import type { VoucherReportFilters } from '@/hooks/useVoucherReport'
import { useVoucherTypes } from '@/hooks/useVoucherTypes'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { useCreatorsForSelect } from '@/hooks/useCreators'

interface VoucherReportFilterFormProps {
  filters: VoucherReportFilters
  onFiltersChange: (filters: VoucherReportFilters) => void
  isLoading?: boolean
}

/**
 * Component form filter cho voucher report
 * Bao gồm: Voucher dropdown, Áp dụng bởi dropdown, phạm vi thời gian và action buttons
 */
export const VoucherReportFilterForm = React.memo<VoucherReportFilterFormProps>(
  ({ filters, onFiltersChange }) => {
    // Fetch voucher types từ API
    const { voucherOptions: apiVoucherOptions } = useVoucherTypes()

    // Fetch users from API
    const { data: creators = [] } = useCreatorsForSelect()

    // Handle filter changes
    const handleFilterChange = useCallback(
      (key: keyof VoucherReportFilters, value: any) => {
        const newFilters = { ...filters, [key]: value }
        onFiltersChange(newFilters)
      },
      [filters, onFiltersChange],
    )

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

        onFiltersChange(newFilters)
      },
      [filters, onFiltersChange],
    )

    // Khởi tạo giá trị mặc định cho date range nếu chưa có
    useEffect(() => {
      if (!filters.fromDate || !filters.toDate) {
        const today = new Date()
        const year = today.getFullYear()
        const month = String(today.getMonth() + 1).padStart(2, '0')
        const day = String(today.getDate()).padStart(2, '0')

        const defaultFromDate = `${year}-${month}-${day} 00:00:00`
        const defaultToDate = `${year}-${month}-${day} 23:59:59`

        onFiltersChange({
          ...filters,
          fromDate: filters.fromDate || defaultFromDate,
          toDate: filters.toDate || defaultToDate,
        })
      }
    }, [filters, onFiltersChange])

    // Convert date string for DateRangePicker (ISO format) - luôn trả về giá trị mặc định
    const convertDateForPicker = (dateString: string | undefined) => {
      if (!dateString) {
        // Trả về ngày hiện tại nếu không có giá trị
        const today = new Date()
        const year = today.getFullYear()
        const month = String(today.getMonth() + 1).padStart(2, '0')
        const day = String(today.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }
      try {
        // Nếu có format YYYY-MM-DD HH:mm:ss, trả về toàn bộ string để DateRangePicker xử lý
        if (dateString.match(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/)) {
          return dateString
        }
        // Nếu đã là ISO format hoặc YYYY-MM-DD
        if (dateString.match(/^\d{4}-\d{2}-\d{2}/)) {
          return dateString.split('T')[0] // Remove time part nếu có T
        }
        return dateString
      } catch {
        // Fallback về ngày hiện tại nếu có lỗi
        const today = new Date()
        const year = today.getFullYear()
        const month = String(today.getMonth() + 1).padStart(2, '0')
        const day = String(today.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }
    }

    // Get voucher options based on report type
    const getVoucherOptions = useCallback(() => {
      // Cả hai tab đều hiển thị danh sách voucher từ API
      // Dùng data từ API cho cả voucher và user tab
      if (apiVoucherOptions.length > 0) {
        return apiVoucherOptions
      }

      // Fallback nếu API chưa load xong
      return [
        { value: '1', label: 'Voucher 10%' },
        { value: '2', label: 'Voucher 20%' },
        { value: '3', label: 'Voucher 50%' },
        { value: '5', label: 'Voucher 100%' },
      ]
    }, [apiVoucherOptions])

    // Get default category value
    const getDefaultCategoryValue = useCallback(() => {
      // Cả hai tab đều dùng voucherIds để hiển thị voucher được chọn
      return filters.voucherIds || []
    }, [filters.voucherIds])

    // Get voucher placeholder text
    const getVoucherPlaceholder = useCallback(() => {
      // Cả hai tab đều hiển thị danh sách voucher
      return 'Chọn voucher'
    }, [])

    const voucherOptions = getVoucherOptions()

    return (
      <div className="border border-gray-200 rounded-lg p-2 bg-white space-y-2">
        {/* Filter Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {/* Voucher/User Type Dropdown */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Voucher
            </label>
            <MultiSelect
              // key={`${filters.reportType}-${filters.voucherIds?.join(',')}`} // Force re-render khi thay đổi reportType hoặc voucherIds
              options={voucherOptions.map((option) => ({
                id: option.value,
                name: option.label,
              }))}
              selectedValues={getDefaultCategoryValue()}
              onSelectionChange={(selectedValues) => {
                // Khi chọn voucher, cả hai tab đều set voucherIds
                if (filters.reportType === 'user') {
                  // Tab "Theo người dùng": category=2, voucherIds=selected vouchers
                  handleFilterChange('category', 2)
                  handleFilterChange('voucherIds', selectedValues)
                } else {
                  // Tab "Theo voucher": category=4, voucherIds=selected vouchers
                  handleFilterChange('category', 4)
                  handleFilterChange('voucherIds', selectedValues)
                }
              }}
              placeholder={getVoucherPlaceholder()}
              className="w-full"
            />
          </div>

          {/* Áp dụng bởi Dropdown */}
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

          {/* Phạm vi thời gian */}
          <div className="space-y-2 col-span-2">
            <label className="text-sm font-medium text-gray-700">
              Phạm vi thời gian
            </label>
            <DateRangePicker
              fromValue={convertDateForPicker(filters.fromDate)}
              toValue={convertDateForPicker(filters.toDate)}
              onSubmit={(fromDate, toDate) =>
                handleDateRangeSubmit(fromDate, toDate)
              }
              fromPlaceholder="Từ ngày"
              toPlaceholder="Đến ngày"
            />
          </div>
        </div>
      </div>
    )
  },
)
