import React, { useCallback } from 'react'
import type { VehicleFilterForm } from '@/lib/parking-service/types/vehicle.types'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { IdentityGroupMultiSelect } from '@/components/ui/identity-group-multi-select'
import { TreeMultiSelect } from '@/components/ui/tree-multi-select'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { DatePicker } from '@/components/ui/date-picker'
import DateTimePicker from '@/components/ui/date-time-picker'
import 'react-datepicker/dist/react-datepicker.css'
import {
  VehicleType,
  VehicleTypeLabels,
} from '@/lib/parking-service/types/vehicle.types'
import { useIdentityGroupsForSelect } from '@/hooks/useIdentityGroups'
import { useCustomerGroupsForSelect } from '@/hooks/useCustomerGroups'
import { formatLocalDateTime } from '@/utils/dateHelpers'

interface VehicleFilterFormProps {
  filters: VehicleFilterForm
  onFiltersChange: (filters: VehicleFilterForm) => void
  // Thêm prop để expose trạng thái có filter active
  hasActiveFilters?: boolean
}

// Thay thế DatePickerField bằng DateTimePicker
const DatePickerField = DateTimePicker
DatePickerField.displayName = 'DatePickerField'

/**
 * Component form tìm kiếm và lọc vehicles
 */
export const VehicleFilterFormComponent = React.memo(
  ({ filters, onFiltersChange }: VehicleFilterFormProps) => {
    const { data: identityGroups } = useIdentityGroupsForSelect()
    const { data: customerGroups } = useCustomerGroupsForSelect()

    // Options cho IdentityGroupMultiSelect
    const identityGroupOptions = React.useMemo(
      () =>
        (identityGroups || []).map((group: any) => ({
          id: group.id,
          name: group.group_name || group.name || group.id,
          vehicleTypeLabel:
            group.vehicleType === 0 || group.vehicle_type === 0
              ? 'Ô tô'
              : group.vehicleType === 1 || group.vehicle_type === 1
                ? 'Xe máy'
                : 'Xe đạp',
          type: group.type || 'DAILY',
        })),
      [identityGroups],
    )

    // Handler cho filter changes
    const handleFilterChange = useCallback(
      (key: keyof VehicleFilterForm, value: any) => {
        // Xử lý giá trị rỗng
        let processedValue = value
        if (value === '' || (Array.isArray(value) && value.length === 0)) {
          processedValue = undefined
        }

        onFiltersChange({
          ...filters,
          [key]: processedValue,
          pageIndex: 0, // Reset về trang đầu khi filter
        })
      },
      [filters, onFiltersChange],
    )

    return (
      <div className="border border-gray-200 rounded-lg p-2">
        <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-2">
          {/* Từ khóa */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Từ khóa
            </label>
            <Input
              placeholder="Biển số | Tên | Khách hàng | Định danh | Ghi chú"
              value={filters.keyword || ''}
              onChange={(e) => handleFilterChange('keyword', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {/* Nhóm định danh */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Nhóm định danh
              </label>
              <IdentityGroupMultiSelect
                options={identityGroupOptions}
                selectedValues={
                  Array.isArray(filters.collectionId)
                    ? filters.collectionId
                    : filters.collectionId
                      ? [filters.collectionId]
                      : []
                }
                onSelectionChange={(values: Array<string>) =>
                  handleFilterChange('collectionId', values)
                }
                placeholder="Nhóm định danh"
              />
            </div>

            {/* Loại phương tiện */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Loại phương tiện
              </label>
              <Select
                value={filters.vehicleType || ''}
                onValueChange={(value) =>
                  handleFilterChange('vehicleType', value || undefined)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Loại phương tiện" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={VehicleType.CAR}>
                    {VehicleTypeLabels[VehicleType.CAR]}
                  </SelectItem>
                  <SelectItem value={VehicleType.MOTORBIKE}>
                    {VehicleTypeLabels[VehicleType.MOTORBIKE]}
                  </SelectItem>
                  <SelectItem value={VehicleType.BICYCLE}>
                    {VehicleTypeLabels[VehicleType.BICYCLE]}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Nhóm khách hàng */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Nhóm khách hàng
            </label>
            <TreeMultiSelect
              options={
                customerGroups?.map((group) => ({
                  id: group.id!,
                  name: group.name,
                  code: group.code,
                  parentId: group.parentId,
                })) || []
              }
              value={filters.customerGroupIds || []}
              onValueChange={(values) =>
                handleFilterChange(
                  'customerGroupIds',
                  values.length > 0 ? values : undefined,
                )
              }
              placeholder="Nhóm khách hàng"
              searchPlaceholder="Tìm kiếm nhóm khách hàng..."
              emptyMessage="Không tìm thấy nhóm nào"
              className="w-full"
              clearable
              initialExpandedNodes={
                new Set(customerGroups?.map((group) => group.id!) || [])
              }
            />
          </div>

          {/* Hoạt động từ ngày */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Hoạt động từ ngày
            </label>
            <DatePicker
              selected={
                filters.activateFrom
                  ? new Date(filters.activateFrom)
                  : undefined
              }
              onSelect={(date) =>
                handleFilterChange(
                  'activateFrom',
                  date ? formatLocalDateTime(date) : undefined,
                )
              }
              placeholder="Chọn ngày"
            />
          </div>

          {/* Ngày hoạt động đến */}
          {/* <div className="space-y-2 w-full">
            <label className="text-sm font-medium text-gray-700">
              Ngày hoạt động đến
            </label>
            <DatePickerField
              value={filters.activateTo}
              onChange={(date) => handleFilterChange('activateTo', date)}
              placeholder="Chọn ngày"
            />
          </div> */}

          {/* Ngày hết hạn */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Ngày hết hạn
            </label>
            <DateRangePicker
              fromValue={filters.expiryFrom}
              toValue={filters.expiryTo}
              onFromChange={(date) => handleFilterChange('expiryFrom', date)}
              onToChange={(date) => handleFilterChange('expiryTo', date)}
              onSubmit={(fromDate, toDate) => {
                onFiltersChange({
                  ...filters,
                  expiryFrom: fromDate || undefined,
                  expiryTo: toDate || undefined,
                  pageIndex: 0, // Reset về trang đầu khi filter
                })
              }}
              fromPlaceholder="Từ ngày"
              toPlaceholder="Đến ngày"
            />
          </div>

          {/* Cập nhật lần cuối */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Cập nhật lần cuối
            </label>
            <DateRangePicker
              fromValue={filters.updatedFrom}
              toValue={filters.updatedTo}
              onFromChange={(date) => handleFilterChange('updatedFrom', date)}
              onToChange={(date) => handleFilterChange('updatedTo', date)}
              onSubmit={(fromDate, toDate) => {
                console.log('DateRangePicker onSubmit called:', {
                  fromDate,
                  toDate,
                })
                onFiltersChange({
                  ...filters,
                  updatedFrom: fromDate || undefined,
                  updatedTo: toDate || undefined,
                  pageIndex: 0, // Reset về trang đầu khi filter
                })
              }}
              fromPlaceholder="Từ ngày"
              toPlaceholder="Đến ngày"
            />
          </div>
        </div>
      </div>
    )
  },
)

VehicleFilterFormComponent.displayName = 'VehicleFilterFormComponent'
