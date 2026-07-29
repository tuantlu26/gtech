import React, { useMemo } from 'react'
import type { RevenueSummaryData } from '@/lib/parking-service/types/revenue-summary.types'
import type { ExitVehicleFilters } from '@/hooks/useExitVehicles'
import { formatCurrency } from '@/utils/currencyFormatter'
import { RevenueSummaryCategory } from '@/lib/parking-service/types/revenue-summary.types'
import { useLanes } from '@/hooks/useParkingDevices'
import { useIdentityGroupsForSelect } from '@/hooks/useIdentityGroups'

// Helper function to format currency for revenue summary
// Returns empty string for zero values, formatCurrency for non-zero values
const formatRevenueCurrency = (value: number | undefined | null): string => {
  const numValue = Number(value) || 0
  return numValue === 0 ? '0' : formatCurrency(numValue)
}

interface RevenueSummaryTableProps {
  data: Array<RevenueSummaryData>
  isLoading: boolean
  category: string // Tab category name for display
  // Thêm props để truyền filters và date range cho navigation
  filters?: {
    fromDate?: string
    toDate?: string
    groupId?: string
  }
}

// Component bảng Excel-like cho Revenue Summary
export const RevenueSummaryTable = React.memo(
  ({ data, isLoading, category, filters }: RevenueSummaryTableProps) => {
    const categoryNum = parseInt(category)

    // Lấy dữ liệu để lookup từ tên sang ID
    const { data: lanes = [] } = useLanes()
    const { data: identityGroups = [] } = useIdentityGroupsForSelect()

    // Xử lý click vào ô "Số lượt ra"
    const handleCountClick = (item: RevenueSummaryData) => {
      // Tạo base filters cho exit vehicles
      const baseFilters: ExitVehicleFilters = {
        fromDate: filters?.fromDate,
        toDate: filters?.toDate,
      }

      // Tạo search params dựa trên category
      let searchParams: ExitVehicleFilters = baseFilters

      switch (categoryNum) {
        case RevenueSummaryCategory.IDENTITY_GROUP:
          // Tab "Theo nhóm định danh": lookup tên → ID của nhóm định danh
          if (item.identifier) {
            const identityGroup = identityGroups.find(
              (group) => group.name === item.identifier,
            )
            searchParams = {
              ...baseFilters,
              identityGroup: identityGroup?.id || item.identifier, // Fallback về tên nếu không tìm thấy ID
            }
          }
          break
        case RevenueSummaryCategory.PARKING_FEE:
          // Tab "Theo phí gửi xe": xử lý nested rows
          if (item.isChildRow) {
            // Click vào child row (phí gửi xe cụ thể)
            // additionalIdentifier chứa phí gửi xe, parentId chứa nhóm phí
            searchParams = {
              ...baseFilters,
              // Có thể thêm logic filter theo phí gửi xe nếu cần
            }
          } else if (item.isParentRow) {
            // Click vào parent row (nhóm phí gửi xe)
            searchParams = {
              ...baseFilters,
              // Có thể thêm logic filter theo nhóm phí gửi xe nếu cần
            }
          } else {
            // Trường hợp fallback cho single row
            const identityGroup = identityGroups.find(
              (group) => group.name === item.identifier,
            )
            searchParams = {
              ...baseFilters,
              identityGroup: identityGroup?.id || item.identifier,
            }
          }
          break
        case RevenueSummaryCategory.LANE:
          // Tab "Theo làn": lookup tên → ID của làn
          if (item.identifier) {
            const lane = lanes.find((lane) => lane.name === item.identifier)
            searchParams = {
              ...baseFilters,
              deviceId: lane?.id || item.identifier, // Fallback về tên nếu không tìm thấy ID
            }
          }
          break
        case RevenueSummaryCategory.USER:
          // Tab "Theo người dùng": xử lý làn và người tạo
          if (item.isChildRow) {
            // Click vào child row (làn cụ thể)
            // additionalIdentifier chứa tên làn, parentId chứa tên người tạo
            const lane = lanes.find(
              (lane) => lane.name === item.additionalIdentifier,
            )
            searchParams = {
              ...baseFilters,
              deviceId: lane?.id || item.additionalIdentifier, // Lookup làn từ tên → ID
              creator: item.parentId, // Người tạo sử dụng tên trực tiếp
            }
          } else if (item.isParentRow) {
            // Click vào parent row (người dùng)
            searchParams = {
              ...baseFilters,
              creator: item.identifier, // Người tạo sử dụng tên trực tiếp
            }
          }
          break

        default:
          searchParams = baseFilters
          break
      }

      // Xây dựng URL với query parameters cho tab mới
      const queryString = new URLSearchParams()

      // Thêm các params khác nhau vào URL
      Object.entries(searchParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryString.append(key, value.toString())
        }
      })

      // Tạo URL đầy đủ cho tab mới
      const baseUrl = window.location.origin
      const targetUrl = `${baseUrl}/reports/exit-vehicles?${queryString.toString()}`

      // Mở tab mới
      window.open(targetUrl, '_blank')
    }

    // Tính toán tổng số
    const totals = useMemo(() => {
      if (data.length === 0) {
        return {
          totalCount: 0,
          totalAmount: 0,
          discountAmount: 0,
          actualAmount: 0,
          prePayment: { cash: 0, qrVimo: 0, card: 0, epass: 0 },
          exitPayment: { cash: 0, qrVimo: 0, card: 0, epass: 0 },
        }
      }

      // Với tab "Theo người dùng" và "Theo phí gửi xe", chỉ tính parent row để tránh tính trùng lặp
      const filteredData =
        categoryNum === RevenueSummaryCategory.USER ||
        categoryNum === RevenueSummaryCategory.PARKING_FEE
          ? data.filter((item) => item.isParentRow || !item.isChildRow) // Chỉ tính parent row hoặc item không phải child row
          : data

      return filteredData.reduce(
        (acc, item) => ({
          totalCount: acc.totalCount + (item.totalCount || 0),
          totalAmount: acc.totalAmount + (item.totalAmount || 0),
          discountAmount: acc.discountAmount + (item.discountAmount || 0),
          actualAmount: acc.actualAmount + (item.actualAmount || 0),
          prePayment: {
            cash: acc.prePayment.cash + (item.prePayment?.cash || 0),
            qrVimo: acc.prePayment.qrVimo + (item.prePayment?.qrVimo || 0),
            card: acc.prePayment.card + (item.prePayment?.card || 0),
            epass: acc.prePayment.epass + (item.prePayment?.epass || 0),
          },
          exitPayment: {
            cash: acc.exitPayment.cash + (item.exitPayment?.cash || 0),
            qrVimo: acc.exitPayment.qrVimo + (item.exitPayment?.qrVimo || 0),
            card: acc.exitPayment.card + (item.exitPayment?.card || 0),
            epass: acc.exitPayment.epass + (item.exitPayment?.epass || 0),
          },
        }),
        {
          totalCount: 0,
          totalAmount: 0,
          discountAmount: 0,
          actualAmount: 0,
          prePayment: { cash: 0, qrVimo: 0, card: 0, epass: 0 },
          exitPayment: { cash: 0, qrVimo: 0, card: 0, epass: 0 },
        },
      )
    }, [data])

    // Lấy header label cho cột thứ 2 dựa trên category
    const getSecondColumnHeader = () => {
      switch (categoryNum) {
        case RevenueSummaryCategory.IDENTITY_GROUP:
          return 'Nhóm định danh'
        case RevenueSummaryCategory.LANE:
          return 'Làn'
        case RevenueSummaryCategory.USER:
          return 'Làn' // Theo thiết kế, tab "Người dùng" cũng hiển thị cột "Làn"
        case RevenueSummaryCategory.PARKING_FEE:
          return 'Phí' // Tab "Theo phí gửi xe" hiển thị cột "Phí"
        default:
          return 'Nhóm định danh'
      }
    }

    // Lấy header label cho cột thứ 1 dựa trên category
    const getFirstColumnHeader = () => {
      switch (categoryNum) {
        case RevenueSummaryCategory.IDENTITY_GROUP:
          return 'Nhóm định danh'
        case RevenueSummaryCategory.LANE:
          return 'Làn'
        case RevenueSummaryCategory.USER:
          return 'Người dùng'
        case RevenueSummaryCategory.PARKING_FEE:
          return 'Nhóm định danh' // Tab "Theo phí gửi xe" cột đầu là "Nhóm định danh"
        default:
          return 'Nhóm định danh'
      }
    }

    // Lấy giá trị hiển thị cho cột thứ 2 dựa trên category
    const getSecondColumnValue = (item: RevenueSummaryData) => {
      switch (categoryNum) {
        case RevenueSummaryCategory.IDENTITY_GROUP:
          return item.name || item.identifier || '-'
        case RevenueSummaryCategory.LANE:
          return item.name || item.identifier || '-'
        case RevenueSummaryCategory.USER:
          // Cho tab "Người dùng", hiển thị thông tin làn
          return item.identifier || item.additionalIdentifier || '-'
        case RevenueSummaryCategory.PARKING_FEE:
          // Cho tab "Theo phí gửi xe", hiển thị thông tin phí gửi xe
          return item.additionalIdentifier || item.identifier || '-'
        default:
          return item.name || item.identifier || '-'
      }
    }

    // Lấy giá trị hiển thị cho cột thứ 1 (tên chính) dựa trên category
    const getFirstColumnValue = (item: RevenueSummaryData) => {
      switch (categoryNum) {
        case RevenueSummaryCategory.USER:
          // Cho tab "Người dùng", cột đầu hiển thị tên user
          return item.name || item.additionalIdentifier || 'admin'
        case RevenueSummaryCategory.PARKING_FEE:
          // Cho tab "Theo phí gửi xe", cột đầu hiển thị tên phí gửi xe
          return item.name || item.identifier || '-'
        default:
          return item.name || item.identifier || '-'
      }
    }

    // Kiểm tra có hiển thị cột thứ 3 không
    const shouldShowSecondColumn = () => {
      // Với tab "Theo nhóm định danh" và "Theo làn", không hiển thị cột thứ 3 vì trùng với cột thứ 2
      return (
        categoryNum !== RevenueSummaryCategory.IDENTITY_GROUP &&
        categoryNum !== RevenueSummaryCategory.LANE
      )
    }

    if (isLoading) {
      return (
        <div className="flex justify-center items-center py-8">
          <div className="text-gray-500">Đang tải dữ liệu...</div>
        </div>
      )
    }

    if (data.length === 0) {
      return (
        <div className="flex justify-center items-center py-8">
          <div className="text-gray-500">Không có dữ liệu</div>
        </div>
      )
    }

    // Render table cho tab "Theo người dùng" và "Theo phí gửi xe" với nested rows
    if (
      categoryNum === RevenueSummaryCategory.USER ||
      categoryNum === RevenueSummaryCategory.PARKING_FEE
    ) {
      if (data.length === 0) {
        return (
          <div className="flex justify-center items-center py-8">
            <div className="text-gray-500">
              {categoryNum === RevenueSummaryCategory.USER
                ? 'Không có dữ liệu người dùng'
                : 'Không có dữ liệu phí gửi xe'}
            </div>
          </div>
        )
      }

      // Render bảng với parent/child rows
      return (
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 bg-white text-sm">
            {/* Table Header */}
            <thead>
              {/* Main header row */}
              <tr className="bg-gray-100">
                <th
                  rowSpan={2}
                  className="border border-gray-300 px-3 py-2 text-left font-medium"
                >
                  #
                </th>
                <th
                  rowSpan={2}
                  className="border border-gray-300 px-3 py-2 text-left font-medium"
                >
                  {getFirstColumnHeader()}
                </th>
                <th
                  rowSpan={2}
                  className="border border-gray-300 px-3 py-2 text-left font-medium"
                >
                  {getSecondColumnHeader()}
                </th>
                <th
                  rowSpan={2}
                  className="border border-gray-300 px-3 py-2 text-center font-medium"
                >
                  Số lượt ra
                </th>
                <th
                  rowSpan={2}
                  className="border border-gray-300 px-3 py-2 text-center font-medium"
                >
                  Tổng doanh thu
                </th>
                <th
                  rowSpan={2}
                  className="border border-gray-300 px-3 py-2 text-center font-medium"
                >
                  Giảm giá
                </th>
                <th
                  rowSpan={2}
                  className="border border-gray-300 px-3 py-2 text-center font-medium"
                >
                  Doanh thu thực
                </th>
                {/* Trả trước group */}
                <th
                  colSpan={4}
                  className="border border-gray-300 px-3 py-2 text-center font-medium bg-green-50 text-green-700"
                >
                  Trả trước
                </th>
                {/* Thu tại bốt group */}
                <th
                  colSpan={4}
                  className="border border-gray-300 px-3 py-2 text-center font-medium bg-blue-50 text-blue-700"
                >
                  Thu tại bốt
                </th>
              </tr>
              {/* Sub header row for payment methods */}
              <tr className="bg-gray-50">
                {/* Trả trước sub-headers */}
                <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-green-700">
                  Tiền mặt
                </th>
                <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-green-700">
                  Quét QR Vimo
                </th>
                <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-green-700">
                  Thẻ ngân hàng
                </th>
                <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-green-700">
                  EPASS
                </th>
                {/* Thu tại bốt sub-headers */}
                <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-blue-700">
                  Tiền mặt
                </th>
                <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-blue-700">
                  Quét QR Vimo
                </th>
                <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-blue-700">
                  Thẻ ngân hàng
                </th>
                <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-blue-700">
                  EPASS
                </th>
              </tr>
            </thead>

            {/* Table Body - Sử dụng data structure mới với rowspan */}
            <tbody>
              {(() => {
                // Group data để tính rowspan
                const userGroups = new Map<string, Array<any>>()

                data.forEach((item) => {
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
                const rows: Array<any> = []
                let userIndex = 1

                userGroups.forEach((childRows, userId) => {
                  const parentRow = data.find(
                    (item) => item.isParentRow && item.identifier === userId,
                  )
                  if (!parentRow) return

                  childRows.forEach((childRow, childIndex) => {
                    rows.push(
                      <tr key={`${userId}-${childIndex}`} className="bg-white">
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

                        {/* Làn - hiển thị từng làn */}
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          {childRow.name}
                        </td>

                        {/* Dữ liệu cho từng làn */}
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          <span
                            className="text-blue-600 underline cursor-pointer hover:text-blue-800"
                            onClick={() => handleCountClick(childRow)}
                          >
                            {(childRow.totalCount || 0).toLocaleString()}
                          </span>
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          {formatRevenueCurrency(childRow.totalAmount || 0)}
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          {formatRevenueCurrency(childRow.discountAmount || 0)}
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          {formatRevenueCurrency(childRow.actualAmount || 0)}
                        </td>

                        {/* Trả trước columns */}
                        <td className="border border-gray-300 px-2 py-2 text-center text-green-700">
                          {formatRevenueCurrency(
                            childRow.prePayment?.cash || 0,
                          )}
                        </td>
                        <td className="border border-gray-300 px-2 py-2 text-center text-green-700">
                          {formatRevenueCurrency(
                            childRow.prePayment?.qrVimo || 0,
                          )}
                        </td>
                        <td className="border border-gray-300 px-2 py-2 text-center text-green-700">
                          {formatRevenueCurrency(
                            childRow.prePayment?.card || 0,
                          )}
                        </td>
                        <td className="border border-gray-300 px-2 py-2 text-center text-green-700">
                          {formatRevenueCurrency(
                            childRow.prePayment?.epass || 0,
                          )}
                        </td>

                        {/* Thu tại bốt columns */}
                        <td className="border border-gray-300 px-2 py-2 text-center text-blue-700">
                          {formatRevenueCurrency(
                            childRow.exitPayment?.cash || 0,
                          )}
                        </td>
                        <td className="border border-gray-300 px-2 py-2 text-center text-blue-700">
                          {formatRevenueCurrency(
                            childRow.exitPayment?.qrVimo || 0,
                          )}
                        </td>
                        <td className="border border-gray-300 px-2 py-2 text-center text-blue-700">
                          {formatRevenueCurrency(
                            childRow.exitPayment?.card || 0,
                          )}
                        </td>
                        <td className="border border-gray-300 px-2 py-2 text-center text-blue-700">
                          {formatRevenueCurrency(
                            childRow.exitPayment?.epass || 0,
                          )}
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
              <tr className="bg-green-600 text-white font-semibold">
                {categoryNum === RevenueSummaryCategory.USER ||
                categoryNum === RevenueSummaryCategory.PARKING_FEE ? (
                  <td
                    className="border border-green-500 px-3 py-2 text-center"
                    colSpan={3}
                  >
                    Tổng số
                  </td>
                ) : (
                  <>
                    <td className="border border-green-500 px-3 py-2 text-center">
                      Tổng số
                    </td>
                    <td className="border border-green-500 px-3 py-2 text-center">
                      {/* Số lượng user */}
                      {data.filter((item) => item.isParentRow).length}
                    </td>
                    <td className="border border-green-500 px-3 py-2 text-center">
                      {/* Số lượng làn */}
                      {data.filter((item) => item.isChildRow).length}
                    </td>
                  </>
                )}
                <td className="border border-green-500 px-3 py-2 text-center">
                  {totals.totalCount}
                </td>
                <td className="border border-green-500 px-3 py-2 text-center">
                  {formatRevenueCurrency(totals.totalAmount)}
                </td>
                <td className="border border-green-500 px-3 py-2 text-center">
                  {formatRevenueCurrency(totals.discountAmount)}
                </td>
                <td className="border border-green-500 px-3 py-2 text-center">
                  {formatRevenueCurrency(totals.actualAmount)}
                </td>
                {/* Trả trước cells */}
                <td className="border border-green-500 px-2 py-2 text-center">
                  {formatRevenueCurrency(totals.prePayment.cash)}
                </td>
                <td className="border border-green-500 px-2 py-2 text-center">
                  {formatRevenueCurrency(totals.prePayment.qrVimo)}
                </td>
                <td className="border border-green-500 px-2 py-2 text-center">
                  {formatRevenueCurrency(totals.prePayment.card)}
                </td>
                <td className="border border-green-500 px-2 py-2 text-center">
                  {formatRevenueCurrency(totals.prePayment.epass)}
                </td>
                {/* Thu tại bốt cells */}
                <td className="border border-green-500 px-2 py-2 text-center">
                  {formatRevenueCurrency(totals.exitPayment.cash)}
                </td>
                <td className="border border-green-500 px-2 py-2 text-center">
                  {formatRevenueCurrency(totals.exitPayment.qrVimo)}
                </td>
                <td className="border border-green-500 px-2 py-2 text-center">
                  {formatRevenueCurrency(totals.exitPayment.card)}
                </td>
                <td className="border border-green-500 px-2 py-2 text-center">
                  {formatRevenueCurrency(totals.exitPayment.epass)}
                </td>
              </tr>
              {/* Additional summary row for payment totals */}
              <tr className="bg-green-500 text-white text-xl">
                <td className="border border-green-400 px-3 py-1" colSpan={7} />
                <td
                  className="border border-green-400 px-2 py-1 text-center"
                  colSpan={4}
                >
                  Tổng tiền trả trước:{' '}
                  {formatRevenueCurrency(
                    totals.prePayment.cash +
                      totals.prePayment.qrVimo +
                      totals.prePayment.card +
                      totals.prePayment.epass,
                  )}
                </td>
                <td
                  className="border border-green-400 px-2 py-1 text-center"
                  colSpan={4}
                >
                  Tổng tiền thu tại bốt:{' '}
                  {formatRevenueCurrency(
                    totals.exitPayment.cash +
                      totals.exitPayment.qrVimo +
                      totals.exitPayment.card +
                      totals.exitPayment.epass,
                  )}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )
    }

    // Render table thông thường cho các tab khác
    return (
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300 bg-white text-sm">
          {/* Table Header */}
          <thead>
            {/* Main header row */}
            <tr className="bg-gray-100">
              <th
                rowSpan={2}
                className="border border-gray-300 px-3 py-2 text-left font-medium"
              >
                #
              </th>
              <th
                rowSpan={2}
                className="border border-gray-300 px-3 py-2 text-left font-medium"
              >
                {getFirstColumnHeader()}
              </th>
              {/* Chỉ hiển thị cột thứ 3 nếu shouldShowSecondColumn() */}
              {shouldShowSecondColumn() && (
                <th
                  rowSpan={2}
                  className="border border-gray-300 px-3 py-2 text-left font-medium"
                >
                  {getSecondColumnHeader()}
                </th>
              )}
              <th
                rowSpan={2}
                className="border border-gray-300 px-3 py-2 text-center font-medium"
              >
                Số lượt ra
              </th>
              <th
                rowSpan={2}
                className="border border-gray-300 px-3 py-2 text-center font-medium"
              >
                Tổng doanh thu
              </th>
              <th
                rowSpan={2}
                className="border border-gray-300 px-3 py-2 text-center font-medium"
              >
                Giảm giá
              </th>
              <th
                rowSpan={2}
                className="border border-gray-300 px-3 py-2 text-center font-medium"
              >
                Doanh thu thực
              </th>
              {/* Trả trước group */}
              <th
                colSpan={4}
                className="border border-gray-300 px-3 py-2 text-center font-medium bg-green-50 text-green-700"
              >
                Trả trước
              </th>
              {/* Thu tại bốt group */}
              <th
                colSpan={4}
                className="border border-gray-300 px-3 py-2 text-center font-medium bg-blue-50 text-blue-700"
              >
                Thu tại bốt
              </th>
            </tr>
            {/* Sub header row for payment methods */}
            <tr className="bg-gray-50">
              {/* Trả trước sub-headers */}
              <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-green-700">
                Tiền mặt
              </th>
              <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-green-700">
                Quét QR Vimo
              </th>
              <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-green-700">
                Thẻ ngân hàng
              </th>
              <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-green-700">
                EPASS
              </th>
              {/* Thu tại bốt sub-headers */}
              <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-blue-700">
                Tiền mặt
              </th>
              <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-blue-700">
                Quét QR Vimo
              </th>
              <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-blue-700">
                Thẻ ngân hàng
              </th>
              <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-blue-700">
                EPASS
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody>
            {data.map((item, index) => (
              <tr key={item.id || index} className="hover:bg-gray-50">
                <td className="border border-gray-300 px-3 py-2 text-center">
                  {index + 1}
                </td>
                <td className="border border-gray-300 px-3 py-2 font-medium">
                  {getFirstColumnValue(item)}
                </td>
                {/* Chỉ hiển thị cột thứ 3 nếu shouldShowSecondColumn() */}
                {shouldShowSecondColumn() && (
                  <td className="border border-gray-300 px-3 py-2 font-medium">
                    {getSecondColumnValue(item)}
                  </td>
                )}
                <td className="border border-gray-300 px-3 py-2 text-center font-semibold text-blue-600">
                  <span
                    className="underline cursor-pointer hover:text-blue-800"
                    onClick={() => handleCountClick(item)}
                  >
                    {(item.totalCount || 0).toLocaleString()}
                  </span>
                </td>
                <td className="border border-gray-300 px-3 py-2 text-center">
                  {formatRevenueCurrency(item.totalAmount || 0)}
                </td>
                <td className="border border-gray-300 px-3 py-2 text-center">
                  {formatRevenueCurrency(item.discountAmount || 0)}
                </td>
                <td className="border border-gray-300 px-3 py-2 text-center font-semibold">
                  {formatRevenueCurrency(item.actualAmount || 0)}
                </td>
                {/* Trả trước columns */}
                <td className="border border-gray-300 px-2 py-2 text-center text-green-700 font-medium">
                  {formatRevenueCurrency(item.prePayment?.cash || 0)}
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center text-green-700 font-medium">
                  {formatRevenueCurrency(item.prePayment?.qrVimo || 0)}
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center text-green-700 font-medium">
                  {formatRevenueCurrency(item.prePayment?.card || 0)}
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center text-green-700 font-medium">
                  {formatRevenueCurrency(item.prePayment?.epass || 0)}
                </td>
                {/* Thu tại bốt columns */}
                <td className="border border-gray-300 px-2 py-2 text-center text-blue-700 font-medium">
                  {formatRevenueCurrency(item.exitPayment?.cash || 0)}
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center text-blue-700 font-medium">
                  {formatRevenueCurrency(item.exitPayment?.qrVimo || 0)}
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center text-blue-700 font-medium">
                  {formatRevenueCurrency(item.exitPayment?.card || 0)}
                </td>
                <td className="border border-gray-300 px-2 py-2 text-center text-blue-700 font-medium">
                  {formatRevenueCurrency(item.exitPayment?.epass || 0)}
                </td>
              </tr>
            ))}
          </tbody>

          {/* Summary Footer */}
          <tfoot>
            <tr className="bg-green-600 text-white font-semibold">
              {categoryNum === RevenueSummaryCategory.USER ||
              categoryNum === RevenueSummaryCategory.PARKING_FEE ? (
                <td
                  className="border border-green-500 px-3 py-2 text-center"
                  colSpan={3}
                >
                  Tổng số
                </td>
              ) : (
                <>
                  <td className="border border-r-0 border-green-500 px-3 py-2 text-center">
                    Tổng số
                  </td>
                  <td className="border-b border-green-500"></td>

                  {/* Chỉ hiển thị cột thứ 3 nếu shouldShowSecondColumn() */}
                  {shouldShowSecondColumn() && (
                    <td className="border-b border-green-500 px-3 py-2 text-center">
                      {/* Cột thứ 3 - để trống */}
                    </td>
                  )}
                </>
              )}
              <td className="border border-green-500 px-3 py-2 text-center">
                {totals.totalCount}
              </td>

              <td className="border border-green-500 px-3 py-2 text-center">
                {formatRevenueCurrency(totals.totalAmount)}
              </td>
              <td className="border border-green-500 px-3 py-2 text-center">
                {formatRevenueCurrency(totals.discountAmount)}
              </td>
              <td className="border border-green-500 px-3 py-2 text-center">
                {formatRevenueCurrency(totals.actualAmount)}
              </td>
              {/* Trả trước cells */}
              <td className="border border-green-500 px-2 py-2 text-center">
                {formatRevenueCurrency(totals.prePayment.cash)}
              </td>
              <td className="border border-green-500 px-2 py-2 text-center">
                {formatRevenueCurrency(totals.prePayment.qrVimo)}
              </td>
              <td className="border border-green-500 px-2 py-2 text-center">
                {formatRevenueCurrency(totals.prePayment.card)}
              </td>
              <td className="border border-green-500 px-2 py-2 text-center">
                {formatRevenueCurrency(totals.prePayment.epass)}
              </td>
              {/* Thu tại bốt cells */}
              <td className="border border-green-500 px-2 py-2 text-center">
                {formatRevenueCurrency(totals.exitPayment.cash)}
              </td>
              <td className="border border-green-500 px-2 py-2 text-center">
                {formatRevenueCurrency(totals.exitPayment.qrVimo)}
              </td>
              <td className="border border-green-500 px-2 py-2 text-center">
                {formatRevenueCurrency(totals.exitPayment.card)}
              </td>
              <td className="border border-green-500 px-2 py-2 text-center">
                {formatRevenueCurrency(totals.exitPayment.epass)}
              </td>
            </tr>
            {/* Additional summary row for payment totals */}
            <tr className="bg-green-500 text-white text-xl">
              <td className="border border-green-400 px-3 py-1" colSpan={7} />
              <td
                className="border border-green-400 px-2 py-1 text-center"
                colSpan={4}
              >
                Tổng tiền trả trước:{' '}
                {formatRevenueCurrency(
                  totals.prePayment.cash +
                    totals.prePayment.qrVimo +
                    totals.prePayment.card +
                    totals.prePayment.epass,
                )}
              </td>
              <td
                className="border border-green-400 px-2 py-1 text-center"
                colSpan={4}
              >
                Tổng tiền thu tại bốt:{' '}
                {formatRevenueCurrency(
                  totals.exitPayment.cash +
                    totals.exitPayment.qrVimo +
                    totals.exitPayment.card +
                    totals.exitPayment.epass,
                )}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    )
  },
)

RevenueSummaryTable.displayName = 'RevenueSummaryTable'
