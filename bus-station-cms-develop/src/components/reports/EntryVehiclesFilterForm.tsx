import React, { useCallback } from 'react'
import type { EntryVehicleFilters } from '@/hooks/useEntryVehicles'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TreeMultiSelect } from '@/components/ui/tree-multi-select'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { MultiSelect } from '@/components/ui/multi-select'
import { IdentityGroupMultiSelect } from '@/components/ui/identity-group-multi-select'
import { useCustomerGroupsForSelect } from '@/hooks/useCustomerGroups'
import { useIdentityGroupsForSelect } from '@/hooks/useIdentityGroups'
import { useLanes } from '@/hooks/useParkingDevices'
import { useCreatorsForSelect } from '@/hooks/useCreators'
import { LaneType } from '@/lib/parking-service/types'
import { VehicleType, VehicleTypeLabels } from '@/types/enums'

interface EntryVehiclesFilterFormProps {
  filters: EntryVehicleFilters
  onFiltersChange: (filters: EntryVehicleFilters) => void
}

// Component form tìm kiếm và lọc
export const EntryVehiclesFilterForm = React.memo(
  ({ filters, onFiltersChange }: EntryVehiclesFilterFormProps) => {
    // Fetch data cho dropdown
    const { data: customerGroups = [] } = useCustomerGroupsForSelect()
    const { data: identityGroups = [] } = useIdentityGroupsForSelect()
    const { data: lanes = [], isLoading: isLoadingLanes } = useLanes()
    const { data: creators = [] } = useCreatorsForSelect()

    // Lọc chỉ lấy những làn vào (laneType = '0') cho báo cáo xe vào bãi
    const entryLanes = lanes.filter((lane) => lane.laneType === LaneType.ENTRY)

    // Xử lý thay đổi filter
    const handleFilterChange = useCallback(
      (key: keyof EntryVehicleFilters, value: string | Array<string>) => {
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
          createdBy: values.join(','),
        })
      },
      [filters, onFiltersChange],
    )

    // Xử lý thay đổi identity group filter (multi-select)
    const handleIdentityGroupChange = useCallback(
      (values: Array<string>) => {
        onFiltersChange({
          ...filters,
          accessKeyCollectionId: values.join(','),
        })
      },
      [filters, onFiltersChange],
    )

    return (
      <div className="border border-[#ededed] rounded-lg">
        <div className="p-2">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Từ khóa */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Từ khóa
              </label>
              <div className="relative">
                <Input
                  placeholder="Nhập từ khóa tìm kiếm..."
                  value={filters.keyword || ''}
                  onChange={(e) =>
                    handleFilterChange('keyword', e.target.value)
                  }
                  className="pl-10"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    className="h-4 w-4 text-blue-500"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            </div>
            <div className="flex gap-x-2">
              {/* Làn */}
              <div className="space-y-2 w-full">
                <label className="text-sm font-medium text-gray-700">Làn</label>
                <Select
                  value={filters.deviceId || ''}
                  onValueChange={(value) =>
                    handleFilterChange('deviceId', value)
                  }
                  disabled={isLoadingLanes}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Làn" />
                  </SelectTrigger>
                  <SelectContent>
                    {entryLanes.map((lane) => (
                      <SelectItem key={lane.id} value={lane.id}>
                        {lane.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* Người tạo */}
              <div className="space-y-2 w-full">
                <label className="text-sm font-medium text-gray-700">
                  Người tạo
                </label>
                <MultiSelect
                  options={creators}
                  selectedValues={
                    filters.createdBy?.split(',').filter(Boolean) || []
                  }
                  onSelectionChange={handleCreatorChange}
                  placeholder="Chọn người tạo"
                  className="w-full"
                />
              </div>
            </div>
            {/* Nhóm khách hàng */}
            <div className="space-y-2 w-full">
              <label className="text-sm font-medium text-gray-700">
                Nhóm khách hàng
              </label>
              <TreeMultiSelect
                options={customerGroups.map((group) => ({
                  id: group.id!,
                  name: group.name,
                  code: group.code,
                  parentId: group.parentId,
                }))}
                value={filters.customerGroupIds || []}
                onValueChange={(values) =>
                  handleFilterChange('customerGroupIds', values)
                }
                placeholder="Chọn nhóm khách hàng"
                searchPlaceholder="Tìm kiếm nhóm khách hàng..."
                emptyMessage="Không tìm thấy nhóm nào"
                className="w-full"
                clearable
                initialExpandedNodes={
                  new Set(customerGroups.map((group) => group.id!))
                }
              />
            </div>
            {/* Ngày giờ vào */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Ngày giờ vào
              </label>
              <DateRangePicker
                fromValue={filters.fromDate}
                toValue={filters.toDate}
                onFromChange={(date) =>
                  handleFilterChange('fromDate', date || '')
                }
                onToChange={(date) => handleFilterChange('toDate', date || '')}
                onSubmit={(fromDate, toDate) => {
                  onFiltersChange({
                    ...filters,
                    fromDate: fromDate || undefined,
                    toDate: toDate || undefined,
                  })
                }}
                fromPlaceholder="Từ ngày"
                toPlaceholder="Đến ngày"
              />
            </div>
            {/* Nhóm định danh */}
            <div className="space-y-2 w-full">
              <label className="text-sm font-medium text-gray-700">
                Nhóm định danh
              </label>
              <IdentityGroupMultiSelect
                options={identityGroups.map((group) => ({
                  id: group.id,
                  name: group.name,
                  vehicleTypeLabel:
                    group.vehicleType === 0
                      ? 'Ô tô'
                      : group.vehicleType === 1
                        ? 'Xe máy'
                        : 'Xe đạp',
                  type: group.type,
                }))}
                selectedValues={
                  filters.accessKeyCollectionId?.split(',').filter(Boolean) ||
                  []
                }
                onSelectionChange={handleIdentityGroupChange}
                placeholder="Chọn nhóm định danh..."
                className="w-full"
              />
            </div>
            <div className="flex gap-x-2 items-center">
              {/* Loại phương tiện */}
              <div className="space-y-2 ">
                <label className="text-sm font-medium text-gray-700">
                  Loại phương tiện
                </label>
                <Select
                  value={filters.vehicleType || ''}
                  onValueChange={(value) =>
                    handleFilterChange('vehicleType', value)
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

              {/* Checkbox */}
              <div className="flex mt-5 w-2/3 justify-end items-center gap-2">
                <input
                  type="checkbox"
                  id="prepaid-checkbox"
                  className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  checked={Boolean(filters.hasPrepaid)}
                  onChange={(e) =>
                    handleFilterChange(
                      'hasPrepaid',
                      e.target.checked ? 'true' : '',
                    )
                  }
                />
                <label
                  htmlFor="prepaid-checkbox"
                  className="text-sm  font-medium text-gray-700 cursor-pointer line-clamp-2"
                >
                  Sự kiện có áp dụng trả trước
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  },
)

EntryVehiclesFilterForm.displayName = 'EntryVehiclesFilterForm'
