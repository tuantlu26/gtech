import { BaseParkingService } from './base-parking.service'
import type {
  RevenueSummaryRequest,
  RevenueSummaryResponse,
} from '../types/revenue-summary.types'
import { formatLocalDateTime } from '@/utils/dateHelpers'

/**
 * Service cho API Revenue Summary
 * Cung cấp các method để tương tác với API báo cáo doanh thu tổng hợp
 */
export class RevenueSummaryService extends BaseParkingService {
  constructor() {
    super()
  }

  /**
   * Lấy dữ liệu báo cáo doanh thu tổng hợp
   * @param request - Request parameters
   * @returns Promise<RevenueSummaryResponse>
   */
  async getRevenueSummary(
    request: RevenueSummaryRequest,
  ): Promise<RevenueSummaryResponse> {
    try {
      const url = this.createUrl('/transactions/summarize/charge')
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        throw new Error(
          `Revenue summary API failed: ${response.status} ${response.statusText}`,
        )
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('❌ Error fetching revenue summary:', error)
      throw error
    }
  }

  /**
   * Tạo date range mặc định (mở rộng như web demo: từ tháng 4 đến hiện tại)
   * @returns Object chứa fromDate và toDate
   */
  static createDefaultDateRange(): { fromDate: string; toDate: string } {
    // Mở rộng date range giống web demo để có data
    const fromDate = new Date()
    fromDate.setHours(0, 0, 0, 0)

    const toDate = new Date()
    toDate.setHours(23, 59, 59, 999)

    // Sử dụng utility function để format theo local time

    return {
      fromDate: formatLocalDateTime(fromDate), // yyyy-MM-dd HH:mm:ss local time
      toDate: formatLocalDateTime(toDate), // yyyy-MM-dd HH:mm:ss local time
    }
  }

  /**
   * Tạo filter conditions từ date range
   * @param fromDate - Từ ngày
   * @param toDate - Đến ngày
   * @returns Array của filter conditions
   */
  static createDateRangeFilters(
    fromDate: string,
    toDate: string,
  ): RevenueSummaryRequest['queryCriteria']['filter']['and'] {
    return [
      {
        queryType: 'DATETIME',
        operation: 'between',
        queryKey: 'e.created_utc',
        queryValue: `[${fromDate}, ${toDate}]`,
      },
      {
        queryType: 'BOOLEAN',
        operation: 'eq',
        queryKey: 'e.deleted',
        queryValue: 'false',
      },
    ]
  }
}
