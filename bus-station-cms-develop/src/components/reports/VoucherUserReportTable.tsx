import React, { useMemo } from 'react'
import { formatCurrency } from '@/utils/currencyFormatter'

// Interface cho raw data từ API
interface VoucherUserReportRawData {
  identifier: string
  additionalIdentifier?: string
  quantity: number
  amount: number
  voucherType?: string
  count?: number
  discount?: number
}

// Interface cho voucher user report data sau khi xử lý
interface VoucherUserReportData {
  identifier: string
  additionalIdentifier?: string
  quantity: number
  amount: number
  isParentRow?: boolean
  isChildRow?: boolean
  parentId?: string
  id?: string
  name?: string
}

interface VoucherUserReportTableProps {
  data: Array<VoucherUserReportRawData>
  isLoading?: boolean
  emptyMessage?: string
}

/**
 * Xử lý data từ API thành nested structure
 * @param data - Raw data từ API
 * @returns Processed data với parent/child rows
 */
function processVoucherUserData(
  data: Array<VoucherUserReportRawData>,
): Array<VoucherUserReportData> {
  if (!data.length) return []

  // Group theo identifier (parent group)
  const parentGroups = new Map<string, Array<VoucherUserReportRawData>>()

  data.forEach((item) => {
    const parentId = item.identifier
    if (!parentGroups.has(parentId)) {
      parentGroups.set(parentId, [])
    }
    parentGroups.get(parentId)!.push(item)
  })

  const result: Array<VoucherUserReportData> = []

  // Xử lý từng parent group
  parentGroups.forEach((parentItems, parentId) => {
    // Tính tổng cho parent row
    const totalQuantity = parentItems.reduce(
      (sum, item) => sum + (item.quantity || item.count || 0),
      0,
    )
    const totalAmount = parentItems.reduce(
      (sum, item) => sum + (item.amount || item.discount || 0),
      0,
    )

    // Tạo parent row
    const parentRow: VoucherUserReportData = {
      identifier: parentId,
      quantity: totalQuantity,
      amount: totalAmount,
      id: parentId,
      name: parentId,
      // Flag để identify parent row
      isParentRow: true,
    }

    result.push(parentRow)

    // Tạo child rows
    parentItems.forEach((item) => {
      const childRow: VoucherUserReportData = {
        identifier: `${parentId}_${item.additionalIdentifier || 'unknown'}`,
        additionalIdentifier: item.additionalIdentifier,
        quantity: item.quantity || item.count || 0,
        amount: item.amount || item.discount || 0,
        id: `${parentId}_${item.additionalIdentifier || 'unknown'}`,
        name: item.additionalIdentifier || 'unknown',
        // Flag để identify child row
        isChildRow: true,
        parentId: parentId,
      }

      result.push(childRow)
    })
  })

  return result
}

/**
 * Component table cho voucher user report với nested rows
 */
export const VoucherUserReportTable: React.FC<VoucherUserReportTableProps> = ({
  data,
  isLoading = false,
  emptyMessage = 'Không có dữ liệu',
}) => {
  // Xử lý data thành nested structure
  const processedData = useMemo(() => processVoucherUserData(data), [data])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-gray-500">Đang tải dữ liệu...</div>
      </div>
    )
  }

  if (processedData.length === 0) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-gray-500">{emptyMessage}</div>
      </div>
    )
  }

  // Render bảng với parent/child rows
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse border border-gray-300 bg-white text-sm">
        {/* Table Header */}
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-gray-300 px-3 py-2 text-left font-medium">
              #
            </th>
            <th className="border border-gray-300 px-3 py-2 text-left font-medium">
              Người dùng
            </th>
            <th className="border border-gray-300 px-3 py-2 text-left font-medium">
              Voucher
            </th>
            <th className="border border-gray-300 px-3 py-2 text-center font-medium">
              Đã dùng
            </th>
            <th className="border border-gray-300 px-3 py-2 text-center font-medium">
              Tổng tiền đã giảm
            </th>
          </tr>
        </thead>

        {/* Table Body */}
        <tbody>
          {(() => {
            // Group data để tính rowspan
            const userGroups = new Map<string, Array<any>>()

            processedData.forEach((item) => {
              if (item.isParentRow) {
                userGroups.set(item.identifier, [])
              } else if (item.isChildRow) {
                const parentId = item.parentId
                if (parentId && userGroups.has(parentId)) {
                  userGroups.get(parentId)!.push(item)
                }
              }
            })

            // Render rows với rowspan
            const rows: Array<React.ReactElement> = []
            let userIndex = 1

            userGroups.forEach((childRows, userId) => {
              const parentRow = processedData.find(
                (item) => item.isParentRow && item.identifier === userId,
              )
              if (!parentRow) return

              childRows.forEach((childRow, childIndex) => {
                rows.push(
                  <tr
                    key={`${userId}-${childIndex}`}
                    className="bg-white hover:bg-gray-50"
                  >
                    {/* Số thứ tự - chỉ hiển thị ở row đầu của user */}
                    {childIndex === 0 && (
                      <td
                        className="border border-gray-300 px-3 py-2 text-center font-semibold"
                        rowSpan={childRows.length}
                      >
                        {userIndex}
                      </td>
                    )}

                    {/* Tên người dùng - merge cell với rowspan */}
                    {childIndex === 0 && (
                      <td
                        className="border border-gray-300 px-3 py-2 font-bold"
                        rowSpan={childRows.length}
                      >
                        {parentRow.name}
                      </td>
                    )}

                    {/* Voucher - hiển thị từng voucher */}
                    <td className="border border-gray-300 px-3 py-2">
                      {childRow.name}
                    </td>

                    {/* Đã dùng */}
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      <span className="text-blue-600 underline cursor-pointer hover:text-blue-800">
                        {(childRow.quantity || 0).toLocaleString()}
                      </span>
                    </td>

                    {/* Tổng tiền đã giảm */}
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      {formatCurrency(childRow.amount || 0)}
                    </td>
                  </tr>,
                )
              })

              userIndex++
            })

            return rows
          })()}
        </tbody>

        {/* Summary Footer */}
        <tfoot>
          <tr className="bg-green-50 font-semibold text-green-800">
            <td className="border border-gray-300 px-3 py-2 text-center">
              Tổng số
            </td>
            <td className="border border-gray-300 px-3 py-2 text-center">
              {(() => {
                const userGroups = new Map<string, Array<any>>()
                processedData.forEach((item) => {
                  if (item.isParentRow) {
                    userGroups.set(item.identifier, [])
                  }
                })
                return userGroups.size
              })()}
            </td>
            <td className="border border-gray-300 px-3 py-2 text-center">
              {(() => {
                const childCount = processedData.filter(
                  (item) => item.isChildRow,
                ).length
                return childCount
              })()}
            </td>
            <td className="border border-gray-300 px-3 py-2 text-center">
              {(() => {
                const totalQuantity = processedData
                  .filter((item) => item.isChildRow)
                  .reduce((sum, item) => sum + (item.quantity || 0), 0)
                return totalQuantity.toLocaleString()
              })()}
            </td>
            <td className="border border-gray-300 px-3 py-2 text-center">
              {(() => {
                const totalAmount = processedData
                  .filter((item) => item.isChildRow)
                  .reduce((sum, item) => sum + (item.amount || 0), 0)
                return formatCurrency(totalAmount)
              })()}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
