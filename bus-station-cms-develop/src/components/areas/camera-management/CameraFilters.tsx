import React from 'react'
import { STATUS_OPTIONS } from './types'
import type { FilterConfig } from '@/components/table/types'
import type { CameraFilterProps } from './types'
import { TableFilters } from '@/components/table'

const CameraFilters: React.FC<CameraFilterProps> = ({
  searchTerm,
  filterStatus,
  onSearchChange,
  onStatusChange,
}) => {
  return (
    <TableFilters
      filters={
        [
          {
            key: 'search',
            label: 'Tìm kiếm',
            type: 'search',
            placeholder: 'Tìm kiếm camera...',
          },
          {
            key: 'status',
            label: 'Trạng thái',
            type: 'select',
            options: STATUS_OPTIONS,
          },
        ] as Array<FilterConfig>
      }
      values={{ search: searchTerm, status: filterStatus }}
      onChange={(key, value) => {
        if (key === 'search') onSearchChange(value as string)
        if (key === 'status') onStatusChange(value as any)
      }}
      onApply={(localValues) => {
        onSearchChange(localValues.search as string)
        onStatusChange(localValues.status as any)
      }}
      onReset={() => {
        onSearchChange('')
        onStatusChange(null)
      }}
      showApplyButton={false}
    />
  )
}

export default React.memo(CameraFilters)
