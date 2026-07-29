import React, { useCallback } from 'react'
import type { TransactionFilters } from '@/hooks/useTransactions'
import { Input } from '@/components/ui/input'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MultiSelect } from '@/components/ui/multi-select'
import { useCreatorsForSelect } from '@/hooks/useCreators'

interface RevenueFilterFormProps {
  filters: TransactionFilters
  onFiltersChange: (filters: TransactionFilters) => void
}

// Component form tìm kiếm và lọc cho doanh thu - sử dụng chung cho tất cả tab
export const RevenueFilterForm = React.memo(
  ({ filters, onFiltersChange }: RevenueFilterFormProps) => {
    // Fetch data cho dropdown
    const { data: creators = [] } = useCreatorsForSelect()

    // Xử lý thay đổi filter
    const handleFilterChange = useCallback(
      (
        key: keyof TransactionFilters,
        value: string | boolean | number | undefined,
      ) => {
        onFiltersChange({
          ...filters,
          [key]: value,
        })
      },
      [filters, onFiltersChange],
    )

    // Xử lý thay đổi creator filter (multi-select)
    const handleCreatorChange = useCallback(
      (values: Array<string>) => {
        onFiltersChange({
          ...filters,
          creator: values.join(','),
        })
      },
      [filters, onFiltersChange],
    )

    return (
      <div className="p-2 border border-[#ededed] rounded-lg bg-white">
        <div className="grid grid-cols-3 gap-2">
          {/* Hàng đầu tiên - Từ khóa tìm kiếm */}
          <div className="w-full">
            <label className="text-sm font-semibold text-gray-700">
              Từ khóa
            </label>
            <Input
              placeholder="Mã | Người tạo"
              value={filters.searchKeyword || ''}
              onChange={(e) =>
                handleFilterChange('searchKeyword', e.target.value)
              }
              className="w-full"
            />
          </div>

          {/* Phương thức thanh toán */}
          <div className="w-full">
            <label className="text-sm font-semibold text-gray-700">
              Phương thức thanh toán
            </label>
            <Select
              value={filters.method || ''}
              onValueChange={(value) =>
                handleFilterChange('method', value || undefined)
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Phương thức thanh toán" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Tiền mặt</SelectItem>
                <SelectItem value="1">Quét QR Vimo</SelectItem>
                <SelectItem value="2">Thẻ ngân hàng</SelectItem>
                <SelectItem value="3">Epass</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Trạng thái */}
          <div className="w-full">
            <label className="text-sm font-semibold text-gray-700">
              Trạng thái
            </label>
            <Select
              value={filters.status || ''}
              onValueChange={(value) =>
                handleFilterChange('status', value || undefined)
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Thành công</SelectItem>
                <SelectItem value="1">Đang chờ</SelectItem>
                <SelectItem value="2">Đã huỷ</SelectItem>
                <SelectItem value="3">Thất bại</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Thời gian giao dịch  */}
          <div className="w-full">
            <label className="text-sm font-semibold text-gray-700">
              Thời gian giao dịch
            </label>
            <DateRangePicker
              fromValue={filters.fromDate}
              toValue={filters.toDate}
              onFromChange={(date) =>
                handleFilterChange('fromDate', date || undefined)
              }
              onToChange={(date) =>
                handleFilterChange('toDate', date || undefined)
              }
              onSubmit={(fromDate, toDate) => {
                onFiltersChange({
                  ...filters,
                  fromDate: fromDate || undefined,
                  toDate: toDate || undefined,
                })
              }}
              fromPlaceholder="26/05/2025 00:00:00"
              toPlaceholder="07/07/2025 23:59:59"
            />
          </div>

          {/* Người tạo */}
          <div className="w-full">
            <label className="text-sm font-semibold text-gray-700">
              Người tạo
            </label>
            <MultiSelect
              options={creators}
              selectedValues={filters.creator?.split(',').filter(Boolean) || []}
              onSelectionChange={handleCreatorChange}
              placeholder="Chọn người tạo"
              className="w-full"
            />
          </div>

          {/* Chỉ còn lại Checkbox */}
          <div className="w-full flex items-end mb-2">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="showOnlyPositiveAmount"
                checked={filters.showOnlyPositiveAmount || false}
                onChange={(e) =>
                  handleFilterChange('showOnlyPositiveAmount', e.target.checked)
                }
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label
                htmlFor="showOnlyPositiveAmount"
                className="text-sm font-semibold text-gray-700"
              >
                Chỉ hiển thị giao dịch có giá trị lớn hơn 0
              </label>
            </div>
          </div>
        </div>
      </div>
    )
  },
)

RevenueFilterForm.displayName = 'RevenueFilterForm'
