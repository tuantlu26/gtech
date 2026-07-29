import React, { useCallback } from 'react'

import type { DeviceStatus } from '@/mock-store'
import SearchableSelect from '@/components/ui/searchable-select'

interface StatusFilterProps {
  selectedStatus: DeviceStatus | null
  onStatusChange: (status: DeviceStatus | null) => void
}

// Tùy chọn trạng thái thiết bị
const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'active', label: 'Hoạt động' },
  { value: 'maintenance', label: 'Bảo trì' },
  { value: 'inactive', label: 'Ngừng hoạt động' },
]

const StatusFilter: React.FC<StatusFilterProps> = ({
  selectedStatus,
  onStatusChange,
}) => {
  // Xử lý thay đổi trạng thái
  const handleStatusChange = useCallback(
    (value: string) => {
      onStatusChange(value === '' ? null : (value as DeviceStatus))
    },
    [onStatusChange],
  )

  return (
    <div className="flex items-center gap-2">
      {/* Status Filter */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
          Trạng thái:
        </span>
        <SearchableSelect
          options={STATUS_OPTIONS}
          value={selectedStatus || ''}
          onValueChange={handleStatusChange}
          placeholder="Tất cả trạng thái"
          searchPlaceholder="Tìm kiếm trạng thái..."
          emptyMessage="Không tìm thấy trạng thái phù hợp."
        />
      </div>
    </div>
  )
}

export default StatusFilter
