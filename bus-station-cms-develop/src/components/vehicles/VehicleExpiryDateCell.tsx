import * as React from 'react'
import { formatDate } from '@/utils/dateFormatter'

/**
 * Component hiển thị thông tin ngày hết hạn với cảnh báo
 */
export const VehicleExpiryDateCell = React.memo(
  ({ expiryDate }: { expiryDate: string }) => {
    const expiryDateTime = new Date(expiryDate)
    const now = new Date()
    const daysUntilExpiry = Math.ceil(
      (expiryDateTime.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    )

    // let icon = null
    let className = ''

    if (daysUntilExpiry < 0) {
      // Đã hết hạn
      // icon = <XCircle className="h-4 w-4 text-red-500" />
      className = 'text-red-600 font-medium'
    } else if (daysUntilExpiry <= 30) {
      // Sắp hết hạn trong 30 ngày
      // icon = <AlertTriangle className="h-4 w-4 text-yellow-500" />
      className = 'text-yellow-600 font-medium'
    } else {
      // icon = <CheckCircle className="h-4 w-4 text-green-500" />
      className = 'text-green-600'
    }

    return (
      <div className={`flex flex-col items-center ${className}`}>
        <span>{formatDate(expiryDate)}</span>
        {daysUntilExpiry < 0 && (
          <span className="text-xs">
            (Quá hạn {Math.abs(daysUntilExpiry)} ngày)
          </span>
        )}
        {daysUntilExpiry >= 0 && daysUntilExpiry <= 30 && (
          <span className="text-xs">(Còn {daysUntilExpiry} ngày)</span>
        )}
      </div>
    )
  },
)
VehicleExpiryDateCell.displayName = 'VehicleExpiryDateCell'
