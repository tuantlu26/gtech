import * as React from 'react'
import { Loader2 } from 'lucide-react'
import { useVehicleRenewalHistory } from '@/hooks/useTransactions'
import { formatCurrency } from '@/utils/currencyFormatter'
import { formatDateTime } from '@/utils/dateFormatter'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface VehicleRenewalHistoryRowProps {
  vehicleId: string
}

/**
 * Component hiển thị lịch sử gia hạn phương tiện trong sub-row
 */
export const VehicleRenewalHistoryRow: React.FC<VehicleRenewalHistoryRowProps> =
  React.memo(({ vehicleId }) => {
    const { data: renewalHistory, isLoading } =
      useVehicleRenewalHistory(vehicleId)

    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="ml-2 text-sm text-gray-600">
            Đang tải lịch sử gia hạn...
          </span>
        </div>
      )
    }

    if (!renewalHistory || renewalHistory.length === 0) {
      return (
        <div className="flex items-center justify-center py-4">
          <span className="text-sm text-gray-500">Chưa có lịch sử gia hạn</span>
        </div>
      )
    }

    return (
      <div className="bg-gray-50 p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th></th>
                <th className="px-3 py-2 text-left text-sm font-bold text-gray-800">
                  Người tạo
                </th>
                <th className="px-3 py-2 text-left text-sm font-bold text-gray-800">
                  Số tiền
                </th>
                <th className="px-3 py-2 text-left text-sm font-bold text-gray-800">
                  Thời gian ghi nhận gia hạn
                </th>
                <th className="px-3 py-2 text-left text-sm font-bold text-gray-800">
                  Mô tả
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {renewalHistory.map((transaction, index) => (
                <tr key={transaction.id || index} className="hover:bg-gray-50">
                  <td className="px-3 py-2 text-sm text-[#006c9c] font-bold">
                    #{index + 1}
                  </td>
                  <td className="px-3 py-2 text-sm text-gray-900 font-medium">
                    {transaction.createdBy || 'N/A'}
                  </td>
                  <td className="px-3 py-2 text-sm text-gray-900 font-medium">
                    {formatCurrency(transaction.amount)}
                  </td>
                  <td className="px-3 py-2 text-sm text-gray-900 font-medium">
                    {transaction.createdUtc
                      ? formatDateTime(transaction.createdUtc)
                      : '-'}
                  </td>
                  <td className="px-3 py-2 text-sm text-gray-900 max-w-xs truncate font-medium">
                    {transaction.description &&
                    transaction.description !== '-' ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="">{transaction.description}</span>
                        </TooltipTrigger>
                        <TooltipContent className="text-sm font-medium max-w-[250px]">
                          <p>{transaction.description}</p>
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  })

VehicleRenewalHistoryRow.displayName = 'VehicleRenewalHistoryRow'
