import { BaseParkingService } from './base-parking.service'
import type {
  VoucherReportDateRangeParams,
  VoucherReportQueryCriteria,
  VoucherReportQueryFilter,
  VoucherReportSummarizeRequest,
  VoucherReportSummarizeResponse,
} from '../types'

/**
 * Service xử lý báo cáo voucher/discount trong hệ thống parking
 */
export class VoucherReportService extends BaseParkingService {
  private readonly discountEndpoint = '/discounts'

  /**
   * Lấy báo cáo tổng hợp voucher/discount
   * @param request - Criteria tìm kiếm và báo cáo
   * @returns Promise<VoucherReportSummarizeResponse>
   */
  public async getSummarizeReport(
    request: VoucherReportSummarizeRequest,
  ): Promise<VoucherReportSummarizeResponse> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.discountEndpoint}/summarize`),
        {
          method: 'POST',
          body: JSON.stringify(request),
        },
      )

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ VoucherReport Service - Error response:', errorText)
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()

      return data
    } catch (error: any) {
      console.error('💥 VoucherReport Service - Error:', error)
      this.handleApiError(error)
    }
  }

  /**
   * Lấy báo cáo theo khoảng thời gian với filter
   * @param params - Tham số báo cáo
   * @returns Promise<VoucherReportSummarizeResponse>
   */
  public async getReportByDateRange(
    params: VoucherReportDateRangeParams & {
      appliedBy?: Array<string>
    },
  ): Promise<VoucherReportSummarizeResponse> {
    try {
      const filters: Array<VoucherReportQueryFilter> = [
        {
          queryType: 'DATETIME',
          operation: 'between',
          queryKey: 'd.created_utc',
          queryValue: `[${params.fromDate}, ${params.toDate}]`,
        },
      ]

      // Thêm GUID filter nếu có voucherIds - hỗ trợ multiple selection
      if (params.voucherIds && params.voucherIds.length > 0) {
        filters.push({
          queryType: 'GUID',
          operation: 'in',
          queryKey: 'vt.id',
          queryValue: params.voucherIds.join(','), // Join multiple IDs with comma
        })
      }

      // Filter theo nhóm khách hàng - hỗ trợ multiple selection
      if (params.appliedBy && params.appliedBy.length === 1) {
        filters.push({
          queryType: 'TEXT',
          operation: 'in',
          queryKey: 'd.created_by',
          queryValue: params.appliedBy[0],
        })
      } else if (params.appliedBy && params.appliedBy.length > 1) {
        // Backward compatibility - single selection
        filters.push({
          queryType: 'TEXT',
          operation: 'in',
          queryKey: 'd.created_by',
          queryValue: params.appliedBy.join(','),
        })
      }

      const requestData: VoucherReportSummarizeRequest = {
        category: params.category || 4,
        queryCriteria: {
          filter: {
            and: filters,
          },
        },
      }

      const response = await this.makeAuthenticatedRequest(
        this.createUrl('/discounts/summarize'),
        {
          method: 'POST',
          body: JSON.stringify(requestData),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error: any) {
      console.error('💥 VoucherReportService - Date range error:', error)
      this.handleApiError(error)
    }
  }

  /**
   * Lấy báo cáo hôm nay
   * @param category - Loại báo cáo
   * @param voucherIds - IDs voucher cụ thể (optional) - hỗ trợ multiple selection
   * @param appliedBy - Username người áp dụng (optional)
   * @returns Promise<VoucherReportSummarizeResponse>
   */
  public async getTodayReport(
    category: number = 4,
    voucherIds?: Array<string>,
    appliedBy?: Array<string>,
  ): Promise<VoucherReportSummarizeResponse> {
    const today = new Date()
    const fromDate = this.formatDateTimeForApi(today, '00:00:00')
    const toDate = this.formatDateTimeForApi(today, '23:59:59')

    return this.getReportByDateRange({
      fromDate,
      toDate,
      category,
      voucherIds,
      appliedBy,
    })
  }

  /**
   * Lấy báo cáo tuần này
   * @param category - Loại báo cáo
   * @param voucherIds - IDs voucher cụ thể (optional) - hỗ trợ multiple selection
   * @param appliedBy - Username người áp dụng (optional)
   * @returns Promise<VoucherReportSummarizeResponse>
   */
  public async getWeeklyReport(
    category: number = 4,
    voucherIds?: Array<string>,
    appliedBy?: Array<string>,
  ): Promise<VoucherReportSummarizeResponse> {
    const today = new Date()
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay())
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6)

    const fromDate = this.formatDateTimeForApi(startOfWeek, '00:00:00')
    const toDate = this.formatDateTimeForApi(endOfWeek, '23:59:59')

    return this.getReportByDateRange({
      fromDate,
      toDate,
      category,
      voucherIds,
      appliedBy,
    })
  }

  /**
   * Lấy báo cáo tháng này
   * @param category - Loại báo cáo
   * @param voucherIds - IDs voucher cụ thể (optional) - hỗ trợ multiple selection
   * @param appliedBy - Username người áp dụng (optional)
   * @returns Promise<VoucherReportSummarizeResponse>
   */
  public async getMonthlyReport(
    category: number = 4,
    voucherIds?: Array<string>,
    appliedBy?: Array<string>,
  ): Promise<VoucherReportSummarizeResponse> {
    const today = new Date()
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0)

    const fromDate = this.formatDateTimeForApi(startOfMonth, '00:00:00')
    const toDate = this.formatDateTimeForApi(endOfMonth, '23:59:59')

    return this.getReportByDateRange({
      fromDate,
      toDate,
      category,
      voucherIds,
      appliedBy,
    })
  }

  /**
   * Tạo báo cáo voucher với filter tùy chỉnh
   * @param category - Category voucher
   * @param customFilters - Các filter tùy chỉnh
   * @returns Promise<VoucherReportSummarizeResponse>
   */
  public async getCustomReport(
    category: number,
    customFilters: Array<VoucherReportQueryFilter>,
  ): Promise<VoucherReportSummarizeResponse> {
    try {
      // Tạo query criteria với filters tùy chỉnh
      const queryCriteria: VoucherReportQueryCriteria = {
        filter: {
          and: customFilters,
        },
      }

      // Tạo request
      const request: VoucherReportSummarizeRequest = {
        category,
        queryCriteria,
      }

      return await this.getSummarizeReport(request)
    } catch (error: any) {
      this.handleApiError(error)
    }
  }

  /**
   * Helper method để format date cho API
   * @param date - Date object
   * @param time - Time string (HH:mm:ss)
   * @returns Formatted date string (YYYY-MM-DD HH:mm:ss)
   */
  private formatDateTimeForApi(date: Date, time: string): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day} ${time}`
  }
}
