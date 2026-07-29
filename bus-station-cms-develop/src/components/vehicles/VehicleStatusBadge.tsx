import * as React from 'react'
import type { VehicleStatus } from '@/types/parking-vehicle.types'
import { Badge } from '@/components/ui/badge'

// Status options cho badge
const STATUS_OPTIONS = [
  { value: 'active', label: 'Đang hoạt động', color: 'bg-green-500' },
  { value: 'inactive', label: 'Ngừng hoạt động', color: 'bg-gray-500' },
  { value: 'expired', label: 'Đã hết hạn', color: 'bg-red-500' },
] as const

/**
 * Component hiển thị badge trạng thái vehicle
 */
export const VehicleStatusBadge = React.memo(
  ({ status }: { status: VehicleStatus }) => {
    const statusInfo = STATUS_OPTIONS.find((opt) => opt.value === status)
    if (!statusInfo) return null

    return (
      <Badge variant="secondary" className={`text-white ${statusInfo.color}`}>
        {statusInfo.label}
      </Badge>
    )
  },
)
VehicleStatusBadge.displayName = 'VehicleStatusBadge'
