import React, { useCallback } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TreeMultiSelect } from '@/components/ui/tree-multi-select'
import { MultiSelect } from '@/components/ui/multi-select'
import { IdentityGroupMultiSelect } from '@/components/ui/identity-group-multi-select'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { useCustomerGroupsForSelect } from '@/hooks/useCustomerGroups'
import { useLanes } from '@/hooks/useParkingDevices'
import { useIdentityGroupsForWarningEvents } from '@/hooks/useAlarms'
import { useCreatorsForSelect } from '@/hooks/useCreators'
import { LaneType } from '@/lib/parking-service/types'
import { ALARM_TYPES } from '@/lib/parking-service/types/alarm.types'

interface FilterValues {
  searchTerm: string
  selectedAlarmCode: string
  selectedCreatedBy: string
  selectedLane: string
  selectedCustomerGroup: string
  selectedCustomerGroupIds: Array<string>
  selectedAccessKeyGroup: string
  selectedDateRange: {
    from?: string
    to?: string
  }
}

interface WarningEventsFilterFormProps {
  filters: FilterValues
  onFiltersChange: (filters: FilterValues) => void
  isLoading?: boolean
}

/**
 * Component form bộ lọc cho warning events
 * Logic tương tự ExitVehiclesFilterForm với customer groups và identity groups từ API
 */

export const WarningEventsFilterForm = React.memo(
  ({
    filters,
    onFiltersChange,
    isLoading = false,
  }: WarningEventsFilterFormProps) => {
    // Fetch customer groups từ API
    const { data: customerGroups = [] } = useCustomerGroupsForSelect()
    // Fetch lanes từ API
    const { data: lanes = [], isLoading: isLoadingLanes } = useLanes()

    // Fetch identity groups từ API cho warning events
    const { data: identityGroups = [] } = useIdentityGroupsForWarningEvents()

    // Fetch creators từ API
    const { data: creators = [] } = useCreatorsForSelect()

    // Xử lý thay đổi filter
    const handleFilterChange = useCallback(
      (
        field: keyof FilterValues,
        value: string | Array<string> | { from?: string; to?: string },
      ) => {
        onFiltersChange({
          ...filters,
          [field]: value,
        })
      },
      [filters, onFiltersChange],
    )

    // Xử lý thay đổi creator filter (multi-select)
    const handleCreatorChange = useCallback(
      (values: Array<string>) => {
        onFiltersChange({
          ...filters,
          selectedCreatedBy: values.join(','),
        })
      },
      [filters, onFiltersChange],
    )

    // Xử lý thay đổi identity group filter (multi-select)
    const handleIdentityGroupChange = useCallback(
      (values: Array<string>) => {
        onFiltersChange({
          ...filters,
          selectedAccessKeyGroup: values.join(','),
        })
      },
      [filters, onFiltersChange],
    )

    return (
      <div className="border border-[#ededed] rounded-lg p-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {/* Tìm kiếm */}
          <div className="relative">
            <label className="block text-xs font-bold text-[#5C5C5C] mb-1">
              Tìm kiếm
            </label>
            <Search className="absolute left-3 top-8 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Biển số | Định danh | Mô tả"
              value={filters.searchTerm}
              onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
              className="pl-10 mt-1"
              disabled={isLoading}
            />
          </div>

          <div className="flex gap-x-2">
            {/* Filter Làn */}
            <div className="space-y-2 w-full">
              <label className="block text-xs font-bold text-[#5C5C5C] mb-1">
                Làn
              </label>
              <Select
                value={filters.selectedLane}
                onValueChange={(value) =>
                  handleFilterChange('selectedLane', value)
                }
                disabled={isLoading || isLoadingLanes}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Làn" />
                </SelectTrigger>
                <SelectContent>
                  {lanes.map((lane) => (
                    <SelectItem key={lane.id} value={lane.id}>
                      {lane.name} (
                      {lane.laneType === LaneType.ENTRY ? 'Vào' : 'Ra'})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Filter Người tạo */}
            <div className="space-y-2 w-full">
              <label className="block text-xs font-bold text-[#5C5C5C] mb-1">
                Người tạo
              </label>
              <MultiSelect
                options={creators}
                selectedValues={
                  filters.selectedCreatedBy
                    ? filters.selectedCreatedBy.split(',').filter(Boolean)
                    : []
                }
                onSelectionChange={handleCreatorChange}
                placeholder="Chọn người tạo"
                className="w-full"
              />
            </div>
          </div>

          {/* Filter Ngày tạo */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#5C5C5C] mb-1">
              Ngày tạo
            </label>
            <DateRangePicker
              fromValue={filters.selectedDateRange.from}
              toValue={filters.selectedDateRange.to}
              onFromChange={(date) =>
                handleFilterChange('selectedDateRange', {
                  ...filters.selectedDateRange,
                  from: date || undefined,
                })
              }
              onToChange={(date) =>
                handleFilterChange('selectedDateRange', {
                  ...filters.selectedDateRange,
                  to: date || undefined,
                })
              }
              onSubmit={(fromDate, toDate) => {
                handleFilterChange('selectedDateRange', {
                  from: fromDate || undefined,
                  to: toDate || undefined,
                })
              }}
              fromPlaceholder="Từ ngày"
              toPlaceholder="Đến ngày"
            />
          </div>

          {/* Filter Cảnh báo */}
          <div className="space-y-2 w-full">
            <label className="block text-xs font-bold text-[#5C5C5C] mb-1">
              Cảnh báo
            </label>
            <Select
              value={filters.selectedAlarmCode}
              onValueChange={(value) =>
                handleFilterChange('selectedAlarmCode', value)
              }
              disabled={isLoading}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Cảnh báo" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(ALARM_TYPES).map(([code, alarm]) => (
                  <SelectItem key={code} value={code}>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${alarm.color.split(' ')[0]}`}
                      />
                      {alarm.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filter Nhóm định danh */}
          <div className="space-y-2 w-full">
            <label className="block text-xs font-bold text-[#5C5C5C] mb-1">
              Nhóm định danh
            </label>
            <IdentityGroupMultiSelect
              options={identityGroups.map((group) => ({
                id: group.id,
                name: group.name,
                vehicleTypeLabel: group.vehicleTypeLabel,
                type: group.type,
              }))}
              selectedValues={
                filters.selectedAccessKeyGroup
                  ? filters.selectedAccessKeyGroup.split(',').filter(Boolean)
                  : []
              }
              onSelectionChange={handleIdentityGroupChange}
              placeholder="Chọn nhóm định danh..."
              className="w-full"
            />
          </div>

          {/* Filter Nhóm khách hàng */}
          <div className="space-y-2 w-full">
            <label className="block text-xs font-bold text-[#5C5C5C] mb-1">
              Nhóm khách hàng
            </label>
            <TreeMultiSelect
              options={customerGroups.map((group) => ({
                id: group.id!,
                name: group.name,
                code: group.code,
                parentId: group.parentId,
              }))}
              value={filters.selectedCustomerGroupIds}
              onValueChange={(values) =>
                handleFilterChange('selectedCustomerGroupIds', values)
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
        </div>
      </div>
    )
  },
)

WarningEventsFilterForm.displayName = 'WarningEventsFilterForm'
