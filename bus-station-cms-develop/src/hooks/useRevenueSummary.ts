import { useQuery } from '@tanstack/react-query'
import type {
  RevenueSummaryData,
  RevenueSummaryFilters,
  RevenueSummaryRequest,
} from '@/lib/parking-service/types/revenue-summary.types'
import { RevenueSummaryService } from '@/lib/parking-service/services/revenue-summary.service'
import { getApiCategory } from '@/lib/parking-service/types/revenue-summary.types'

// Instance service
const revenueSummaryService = new RevenueSummaryService()

/**
 * Helper function để trừ 7 giờ từ date string
 * @param dateString - Date string cần điều chỉnh
 * @returns Date string đã trừ 7 giờ với format yyyy-MM-dd HH:mm:ss
 */
function subtractSevenHours(dateString: string): string {
  const date = new Date(dateString)
  date.setHours(date.getHours() - 7)

  // Format thành yyyy-MM-dd HH:mm:ss
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

/**
 * Helper function để format datetime với seconds
 * @param dateString - Date string từ datetime-local input
 * @returns Formatted datetime string với seconds
 */
function formatDateTimeWithSeconds(dateString: string): string {
  // Nếu đã có format với seconds (yyyy-MM-dd HH:mm:ss)
  if (dateString.match(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)) {
    return dateString
  }

  // Nếu có format datetime-local (yyyy-MM-ddTHH:mm)
  if (dateString.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)) {
    return dateString.replace('T', ' ') + ':00'
  }

  // Nếu có format với space (yyyy-MM-dd HH:mm)
  if (dateString.match(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/)) {
    return dateString + ':00'
  }

  // Fallback
  return dateString
}

/**
 * Helper function để transform API response sang UI format
 * @param apiData - Raw data từ API response
 * @param apiCategory - API category để xử lý dữ liệu khác nhau
 * @param uiCategory - UI category để phân biệt giữa các tab dùng chung API category
 * @returns Transformed data cho UI
 */
function transformApiDataToUIFormat(
  apiData: Array<any>,
  apiCategory: number,
  uiCategory: number,
): Array<RevenueSummaryData> {
  return apiData.map((item, index) => {
    // Sử dụng data thực tế từ API
    const totalCount = item.count || 0
    const totalAmount = item.amount || 0 // Sử dụng amount thực từ API
    const discountAmount = item.discount || 0 // Sử dụng discount thực từ API
    const actualAmount = totalAmount - discountAmount // Doanh thu thực

    // Entry và Exit amounts từ API
    const entryAmount = item.entryAmount || 0
    const exitAmount = item.exitAmount || 0

    // Xử lý tên hiển thị tùy theo UI category
    let displayName =
      item.identifier || item.additionalIdentifier || `Unknown ${index + 1}`
    // let displaySecondColumn =
    //   item.identifier || item.additionalIdentifier || '-'

    // Xử lý đặc biệt cho từng UI category
    if (uiCategory === 2) {
      // Cho tab "Người dùng" - từ response: identifier="admin", additionalIdentifier="ra"
      displayName = item.identifier || 'admin' // Tên người dùng từ identifier
      // displaySecondColumn = item.additionalIdentifier || '-' // Làn từ additionalIdentifier
    } else if (uiCategory === 3) {
      // Cho tab "Theo phí gửi xe"
      displayName = item.identifier || `Group ${index + 1}` // Nhóm định danh
      // displaySecondColumn =
      //   item.additionalIdentifier || item.identifier || `Fee ${index + 1}` // Phí
    } else if (uiCategory === 0) {
      // Cho tab "Theo nhóm định danh"
      displayName = item.identifier || `Group ${index + 1}` // Tên nhóm
      // displaySecondColumn = item.additionalIdentifier || '-' // Thông tin bổ sung
    } else {
      // Cho tab "Theo làn" và các tab khác
      displayName = item.identifier || `Lane ${index + 1}` // Tên làn
      // displaySecondColumn = item.additionalIdentifier || '-' // Thông tin bổ sung
    }

    return {
      // Mapping từ API fields sang UI fields
      id: item.identifier || `item-${index}`,
      name: displayName,
      identifier: item.identifier,
      additionalIdentifier: item.additionalIdentifier,
      totalCount: totalCount,
      totalAmount: totalAmount,
      discountAmount: discountAmount,
      actualAmount: actualAmount,

      // Payment data từ API - hiện tại API chỉ trả về total amounts
      // Không có breakdown chi tiết theo payment methods, chỉ hiển thị ở cash
      prePayment: {
        cash: entryAmount, // Toàn bộ entry amount hiển thị ở cash
        qrVimo: 0,
        card: 0,
        epass: 0,
      },
      exitPayment: {
        cash: exitAmount, // Toàn bộ exit amount hiển thị ở cash
        qrVimo: 0,
        card: 0,
        epass: 0,
      },

      // Keep original API fields for reference
      count: item.count,
      discount: item.discount,
      amount: item.amount,
      entryAmount: item.entryAmount,
      exitAmount: item.exitAmount,
      entryMethod: item.entryMethod,
      exitMethod: item.exitMethod,
      category: apiCategory, // Truyền API category xuống
      uiCategory: uiCategory, // Truyền UI category xuống
    }
  })
}

/**
 * Hook để lấy dữ liệu báo cáo doanh thu tổng hợp
 * @param filters - Filters cho báo cáo
 * @returns Query result với revenue summary data
 */
export function useRevenueSummary(filters: RevenueSummaryFilters) {
  return useQuery({
    queryKey: ['revenue-summary', filters],
    queryFn: async () => {
      // Tạo request theo format API
      const filterConditions = []

      // Luôn có filter cho deleted = false
      filterConditions.push({
        queryType: 'BOOLEAN' as const,
        operation: 'eq' as const,
        queryKey: 'e.deleted',
        queryValue: 'false',
      })

      // Thêm filter cho date range với format đúng
      if (filters.fromDate && filters.toDate) {
        // Trừ 7 giờ cho cả fromDate và toDate trước khi format
        const adjustedFromDate = subtractSevenHours(filters.fromDate)
        const adjustedToDate = subtractSevenHours(filters.toDate)

        const fromDateTime = formatDateTimeWithSeconds(adjustedFromDate)
        const toDateTime = formatDateTimeWithSeconds(adjustedToDate)

        filterConditions.push({
          queryType: 'DATETIME' as const,
          operation: 'between' as const,
          queryKey: 'e.created_utc',
          queryValue: `[${fromDateTime}, ${toDateTime}]`,
        })
      }

      // Thêm filter cho nhóm định danh
      if (filters.groupId) {
        filterConditions.push({
          queryType: 'GUID' as const,
          operation: 'in' as const,
          queryKey: 'akc.id',
          queryValue: filters.groupId,
        })
      }

      // Thêm filter cho làn
      if (filters.laneId) {
        filterConditions.push({
          queryType: 'GUID' as const,
          operation: 'in' as const,
          queryKey: 'e.device_id',
          queryValue: filters.laneId,
        })
      }

      // Thêm filter cho người tạo
      if (filters.createdBy && filters.createdBy.length > 0) {
        // Chuyển array thành string format cho API (comma-separated values)
        const createdByValues = filters.createdBy.join(',')
        filterConditions.push({
          queryType: 'TEXT' as const,
          operation: 'in' as const,
          queryKey: 'e.created_by',
          queryValue: createdByValues,
        })
      }

      // Sử dụng getApiCategory để mapping đúng category
      const apiCategory = getApiCategory(filters.category)

      // Tạo request
      const request: RevenueSummaryRequest = {
        category: apiCategory,
        queryCriteria: {
          filter: {
            and: filterConditions,
          },
        },
      }

      const response = await revenueSummaryService.getRevenueSummary(request)

      // Transform API data sang UI format - truyền cả API category và UI category
      const transformedData = transformApiDataToUIFormat(
        response.data || [],
        apiCategory,
        filters.category,
      )

      return {
        ...response,
        data: transformedData,
      }
    },
    staleTime: 5 * 60 * 1000, // 5 phút
  })
}

/**
 * Hook để lấy dữ liệu thống kê (không cần nữa vì đã bỏ stats cards)
 * @deprecated - Bỏ phần stats cards
 */
export function useRevenueSummaryStats() {
  return {
    stats: null,
    isLoading: false,
    error: null,
  }
}
