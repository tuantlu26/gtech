import { useQuery } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import { VoucherReportService } from '@/lib/parking-service/services'
import { downloadExcelFile } from '@/utils/export-universal'

// Hàm format date từ datetime-local sang DD/MM/YYYY
function formatDateForFilename(dateString: string): string {
  if (!dateString) return ''

  try {
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return ''

    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear()

    return `${day}/${month}/${year}`
  } catch {
    return ''
  }
}

// Hàm tạo date range string cho filename
function createDateRangeString(fromDate?: string, toDate?: string): string {
  if (!fromDate && !toDate) return ''

  const formattedFromDate = fromDate ? formatDateForFilename(fromDate) : ''
  const formattedToDate = toDate ? formatDateForFilename(toDate) : ''

  if (formattedFromDate && formattedToDate) {
    return ` từ ${formattedFromDate} đến ${formattedToDate}`
  } else if (formattedFromDate) {
    return ` từ ${formattedFromDate}`
  } else if (formattedToDate) {
    return ` đến ${formattedToDate}`
  }

  return ''
}

// Hàm xử lý data cho export Excel của tab "Theo người dùng"
function processVoucherUserExportData(data: Array<any>): Array<any> {
  if (!data.length) return []

  const result: Array<any> = []

  // Group theo identifier (parent group)
  const parentGroups = new Map<string, Array<any>>()

  data.forEach((item) => {
    const parentId = item.identifier
    if (!parentGroups.has(parentId)) {
      parentGroups.set(parentId, [])
    }
    parentGroups.get(parentId)!.push(item)
  })

  let userIndex = 1

  // Xử lý từng parent group
  parentGroups.forEach((parentItems, parentId) => {
    parentItems.forEach((item, childIndex) => {
      const row: any = {
        STT: childIndex === 0 ? userIndex : '', // Chỉ hiển thị STT cho child đầu tiên
        'Người dùng': childIndex === 0 ? parentId : '', // Chỉ hiển thị tên user cho child đầu tiên
        Voucher: item.additionalIdentifier || 'N/A',
        'Đã dùng': (item.quantity || 0).toLocaleString(),
        'Tổng tiền đã giảm': (item.amount || 0).toLocaleString('vi-VN'),
      }
      result.push(row)
    })
    userIndex++
  })

  return result
}

// Local type definitions
interface VoucherReportSummaryItem {
  identifier: string
  additionalIdentifier?: string
  quantity: number
  amount: number
  voucherType?: string
  count?: number
  discount?: number
}

interface VoucherReportSummarizeResponse {
  quantity: number
  amount: number
  data: Array<VoucherReportSummaryItem>
  totalCount?: number
  totalDiscount?: number
  period?: string
  categoryName?: string
}

// Interface cho filters
export interface VoucherReportFilters {
  fromDate?: string
  toDate?: string
  category?: number
  reportType?: 'voucher' | 'user'
  voucherIds?: Array<string> // IDs của các voucher cụ thể (dùng cho GUID filter) - hỗ trợ multiple selection
  appliedBy?: Array<string> // Username của người áp dụng (dùng cho TEXT filter)
}

// Interface cho stats
export interface VoucherReportStats {
  totalUsed: number
  totalDiscountAmount: number
  totalVouchers: number
}

// Interface cho voucher report data
export interface VoucherReportData {
  items: Array<VoucherReportItem>
  totalCount: number
  totalDiscountAmount: number
  period: string
  categoryName: string
}

// Interface cho voucher report item
export interface VoucherReportItem {
  id: string
  voucherName: string
  usedCount: number
  totalDiscount: number
  percentage?: string
}

// Hook chính cho voucher report
export const useVoucherReport = (filters: VoucherReportFilters = {}) => {
  const [isRefreshing, setIsRefreshing] = useState(false)
  const voucherReportService = new VoucherReportService()

  // Xây dựng query key - bao gồm cả voucherId để trigger refetch
  const queryKey = ['voucher-report', filters]

  // Query để fetch voucher report data
  const {
    data: apiResponse,
    isLoading,
    error,
    refetch,
  } = useQuery<VoucherReportSummarizeResponse>({
    queryKey,
    queryFn: async () => {
      const { fromDate, toDate, category, reportType, voucherIds, appliedBy } =
        filters

      // Xác định category dựa trên report type
      const apiCategory = category || (reportType === 'user' ? 2 : 4)

      // Fetch data dựa trên date range
      if (fromDate && toDate) {
        return await voucherReportService.getReportByDateRange({
          fromDate,
          toDate,
          category: apiCategory,
          voucherIds,
          appliedBy,
        })
      } else {
        // Fallback về today report
        return await voucherReportService.getTodayReport(
          apiCategory,
          voucherIds,
          appliedBy,
        )
      }
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: false,
    enabled: true,
  })

  // Map API response to our expected format
  const voucherReportData: VoucherReportData | undefined = apiResponse
    ? {
        items: apiResponse.data.map(
          (item: VoucherReportSummaryItem, index: number) => {
            return {
              id: `item-${index}`,
              voucherName: item.identifier || item.voucherType || 'Voucher',
              usedCount: item.quantity || item.count || 0,
              totalDiscount: item.amount || item.discount || 0,
              percentage: item.identifier || item.voucherType,
            }
          },
        ),
        totalCount: apiResponse.quantity || apiResponse.totalCount || 0,
        totalDiscountAmount:
          apiResponse.amount || apiResponse.totalDiscount || 0,
        period: apiResponse.period || '',
        categoryName: apiResponse.categoryName || '',
      }
    : undefined

  // Tính toán statistics từ dữ liệu
  const stats: VoucherReportStats = {
    totalUsed: voucherReportData?.totalCount || 0,
    totalDiscountAmount: voucherReportData?.totalDiscountAmount || 0,
    totalVouchers: voucherReportData ? voucherReportData.items.length : 0,
  }

  // Refresh function
  const refresh = useCallback(async () => {
    setIsRefreshing(true)
    try {
      await refetch()
    } finally {
      setIsRefreshing(false)
    }
  }, [refetch])

  // Export function - implement thực tế sử dụng downloadExcelFile
  const exportExcel = useCallback(async () => {
    try {
      // Tạo export data cho tab "Theo người dùng"
      if (filters.reportType === 'user') {
        if (
          !apiResponse ||
          !apiResponse.data ||
          apiResponse.data.length === 0
        ) {
          alert('Không có dữ liệu để xuất cho tab "Theo người dùng"')
          return
        }

        // Xử lý nested data cho tab "Theo người dùng"
        const processedData = processVoucherUserExportData(apiResponse.data)

        // Tính tổng số cho hàng "Tổng số"
        const totalUsed = apiResponse.data.reduce(
          (sum, item) => sum + (item.quantity || 0),
          0,
        )
        const totalAmount = apiResponse.data.reduce(
          (sum, item) => sum + (item.amount || 0),
          0,
        )

        // Thêm hàng "Tổng số" vào cuối
        processedData.push({
          STT: '',
          'Người dùng': 'Tổng số',
          Voucher: '',
          'Đã dùng': totalUsed.toLocaleString('vi-VN'),
          'Tổng tiền đã giảm': totalAmount.toLocaleString('vi-VN'),
        })

        // Tạo filename với date range từ filter
        const dateRangeString = createDateRangeString(
          filters.fromDate,
          filters.toDate,
        )
        const filename = `Tổng hợp voucher theo người dùng${dateRangeString}.xlsx`

        // Tạo headers
        const headers = [
          { label: 'STT', key: 'STT' },
          { label: 'Người dùng', key: 'Người dùng' },
          { label: 'Voucher', key: 'Voucher' },
          { label: 'Đã dùng', key: 'Đã dùng' },
          { label: 'Tổng tiền đã giảm', key: 'Tổng tiền đã giảm' },
        ]

        // Tạo report info
        const reportInfo = {
          title: 'Báo cáo voucher theo người dùng',
          dateRange: {
            fromDate: filters.fromDate,
            toDate: filters.toDate,
          },
          exportedAt: new Date().toISOString(),
        }

        downloadExcelFile(processedData, headers, filename, reportInfo)
        alert('✅ Xuất Excel thành công!')
        return
      }

      // Tab "Theo voucher"
      if (
        !voucherReportData ||
        !voucherReportData.items ||
        voucherReportData.items.length === 0
      ) {
        alert('Không có dữ liệu để xuất cho tab "Theo voucher"')
        return
      }

      // Tạo headers
      const headers = [
        { label: 'STT', key: 'STT' },
        { label: 'Tên voucher', key: 'Tên voucher' },
        { label: 'Số lần sử dụng', key: 'Số lần sử dụng' },
        { label: 'Tổng tiền giảm giá', key: 'Tổng tiền giảm giá' },
      ]

      // Transform data
      const exportData = voucherReportData.items.map((item, index) => ({
        STT: index + 1,
        'Tên voucher': item.voucherName,
        'Số lần sử dụng': item.usedCount,
        'Tổng tiền giảm giá': item.totalDiscount.toLocaleString('vi-VN'),
      }))

      // Tính tổng số cho hàng "Tổng số"
      const totalUsedCount = voucherReportData.items.reduce(
        (sum, item) => sum + item.usedCount,
        0,
      )
      const totalDiscountAmount = voucherReportData.items.reduce(
        (sum, item) => sum + item.totalDiscount,
        0,
      )

      // Thêm hàng "Tổng số" vào cuối
      exportData.push({
        STT: '' as any,
        'Tên voucher': 'Tổng số',
        'Số lần sử dụng': totalUsedCount,
        'Tổng tiền giảm giá': totalDiscountAmount.toLocaleString('vi-VN'),
      })

      // Tạo filename với date range từ filter
      const dateRangeString = createDateRangeString(
        filters.fromDate,
        filters.toDate,
      )
      const filename = `Tổng hợp vouchers theo vouchers${dateRangeString}.xlsx`

      // Tạo report info
      const reportInfo = {
        title: 'Báo cáo sử dụng voucher',
        dateRange: {
          fromDate: filters.fromDate,
          toDate: filters.toDate,
        },
        exportedAt: new Date().toISOString(),
      }

      downloadExcelFile(exportData, headers, filename, reportInfo)
      alert('✅ Xuất Excel thành công!')
    } catch (error) {
      console.error('Export Excel error:', error)
      alert('❌ Có lỗi xảy ra khi xuất Excel: ' + (error as Error).message)
    }
  }, [voucherReportData, filters, apiResponse])

  return {
    voucherReportData,
    stats,
    isLoading,
    isRefreshing,
    error,
    refresh,
    exportExcel,
    apiResponse, // Export apiResponse để component có thể lấy raw data
  }
}

// Hook để lấy preset date ranges
export const useVoucherReportDateRanges = () => {
  const today = new Date()

  const getDateRange = useCallback(
    (type: 'today' | 'week' | 'month') => {
      const formatDate = (date: Date) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        const hours = String(date.getHours()).padStart(2, '0')
        const minutes = String(date.getMinutes()).padStart(2, '0')
        const seconds = String(date.getSeconds()).padStart(2, '0')
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
      }

      switch (type) {
        case 'today': {
          const start = new Date(today)
          start.setHours(0, 0, 0, 0)
          const end = new Date(today)
          end.setHours(23, 59, 59, 999)
          return {
            fromDate: formatDate(start),
            toDate: formatDate(end),
          }
        }
        case 'week': {
          const start = new Date(today)
          start.setDate(today.getDate() - today.getDay())
          start.setHours(0, 0, 0, 0)
          const end = new Date(today)
          end.setDate(today.getDate() - today.getDay() + 6)
          end.setHours(23, 59, 59, 999)
          return {
            fromDate: formatDate(start),
            toDate: formatDate(end),
          }
        }
        case 'month': {
          const start = new Date(today.getFullYear(), today.getMonth(), 1)
          start.setHours(0, 0, 0, 0)
          const end = new Date(today.getFullYear(), today.getMonth() + 1, 0)
          end.setHours(23, 59, 59, 999)
          return {
            fromDate: formatDate(start),
            toDate: formatDate(end),
          }
        }
        default:
          return {
            fromDate: formatDate(new Date(today.setHours(0, 0, 0, 0))),
            toDate: formatDate(new Date(today.setHours(23, 59, 59, 999))),
          }
      }
    },
    [today],
  )

  return {
    getDateRange,
  }
}
