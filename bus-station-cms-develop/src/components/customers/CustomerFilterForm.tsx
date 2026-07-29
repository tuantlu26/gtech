import React, { useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { TreeMultiSelect } from '@/components/ui/tree-multi-select'
import { useCustomerGroupsForSelect } from '@/hooks/useCustomerGroups'

interface CustomerFilters {
  keyword: string
  customerGroupIds: Array<string>
}

interface CustomerFilterFormProps {
  filters: CustomerFilters
  onFiltersChange: (filters: CustomerFilters) => void
}

/**
 * Component form tìm kiếm và lọc customers
 */
export const CustomerFilterFormComponent = React.memo(
  ({ filters, onFiltersChange }: CustomerFilterFormProps) => {
    const { data: customerGroups } = useCustomerGroupsForSelect()

    // Handler cho filter changes
    const handleFilterChange = useCallback(
      (key: keyof CustomerFilters, value: any) => {
        onFiltersChange({
          ...filters,
          [key]: value,
        })
      },
      [filters, onFiltersChange],
    )

    return (
      <div className="border border-gray-200 rounded-lg p-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {/* Từ khóa */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Từ khóa
            </label>
            <Input
              placeholder="Tên khách hàng | Số điện thoại | Địa chỉ"
              value={filters.keyword || ''}
              onChange={(e) => handleFilterChange('keyword', e.target.value)}
            />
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
              value={filters.customerGroupIds}
              onValueChange={(values) =>
                handleFilterChange(
                  'customerGroupIds',
                  values,
                )
              }
              placeholder="Chọn nhóm khách hàng"
              searchPlaceholder="Tìm kiếm nhóm khách hàng..."
              emptyMessage="Không tìm thấy nhóm nào"
              className="w-full"
              clearable
              initialExpandedNodes={
                new Set(customerGroups?.map((group) => group.id!) || [])
              }
            />
          </div>
        </div>
      </div>
    )
  },
)

CustomerFilterFormComponent.displayName = 'CustomerFilterFormComponent'