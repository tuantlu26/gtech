import { BaseParkingService } from './base-parking.service'
import type {
  Transaction,
  TransactionSearchResponse,
} from '../types/transaction.types'

export interface TransactionSearchRequest {
  paging: boolean
  filter: string
}

/**
 * Transaction Service - Quản lý giao dịch
 * Extend BaseParkingService để sử dụng authentication và config riêng
 */
export class TransactionService extends BaseParkingService {
  private static instance: TransactionService | null = null
  private readonly endpoint = '/transactions'

  /**
   * Singleton pattern để đảm bảo chỉ có một instance
   */
  static getInstance(): TransactionService {
    if (!TransactionService.instance) {
      TransactionService.instance = new TransactionService()
    }
    return TransactionService.instance
  }

  /**
   * Tạo TransactionSearchRequest từ filters đơn giản
   * @param filters - Filter parameters từ UI
   * @returns TransactionSearchRequest
   */
  public buildTransactionSearchRequest(filters: {
    pageIndex?: number
    pageSize?: number
    fromDate?: string
    toDate?: string
    searchKeyword?: string
    method?: string
    targetType?: string
    status?: string
    creator?: string
    showOnlyPositiveAmount?: boolean
  }): TransactionSearchRequest {
    const andConditions: Array<any> = []
    let keywordConditions: Array<any> | null = null

    // Filter theo ngày
    if (filters.fromDate && filters.toDate) {
      const dateFilter = this.createDateTimeFilter(
        filters.fromDate,
        filters.toDate,
        'createdUtc',
      )
      if (dateFilter) andConditions.push(dateFilter)
    } else if (filters.fromDate) {
      const fromDateFilter = this.createDateTimeFilter(
        filters.fromDate,
        '2030-12-31T23:59:59',
        'createdUtc',
      )
      if (fromDateFilter) andConditions.push(fromDateFilter)
    } else if (filters.toDate) {
      const toDateFilter = this.createDateTimeFilter(
        '2020-01-01T00:00:00',
        filters.toDate,
        'createdUtc',
      )
      if (toDateFilter) andConditions.push(toDateFilter)
    }

    // Filter theo từ khóa tìm kiếm
    if (filters.searchKeyword) {
      const keywordFilter = this.createTextSearchFilter(filters.searchKeyword, [
        { queryKey: 'code' },
        { queryKey: 'createdBy' },
        { queryKey: 'description' },
      ])
      if (keywordFilter) keywordConditions = [keywordFilter]
    }

    // Filter theo method
    if (filters.method) {
      const methodFilter = this.createTextFilter(filters.method, 'method')
      if (methodFilter) andConditions.push(methodFilter)
    }

    // Filter theo targetType
    if (filters.targetType) {
      const targetTypeFilter = this.createTextFilter(
        filters.targetType,
        'targetType',
      )
      if (targetTypeFilter) andConditions.push(targetTypeFilter)
    }

    // Filter theo status
    if (filters.status) {
      const statusFilter = this.createTextFilter(filters.status, 'status')
      if (statusFilter) andConditions.push(statusFilter)
    }

    // Filter theo creator
    if (filters.creator) {
      const creatorFilter = this.createTextFilter(
        filters.creator,
        'createdBy',
        'contains',
      )
      if (creatorFilter) andConditions.push(creatorFilter)
    }

    // Filter theo amount > 0
    if (filters.showOnlyPositiveAmount) {
      const positiveAmountFilter = this.createNumberFilter(0, 'amount', 'gt')
      if (positiveAmountFilter) andConditions.push(positiveAmountFilter)
    }

    // Xây dựng filter object
    let filterString = ''
    if (andConditions.length > 0 || keywordConditions) {
      let filterObject: any = {}

      if (keywordConditions && andConditions.length > 0) {
        filterObject = {
          and: [...andConditions, ...keywordConditions],
        }
      } else if (keywordConditions) {
        filterObject = keywordConditions[0]
      } else {
        filterObject = {
          and: andConditions,
        }
      }

      filterString = JSON.stringify(filterObject)
    }

    return {
      paging: false,
      filter: filterString,
    }
  }

  /**
   * Tìm kiếm giao dịch theo targetId
   */
  async searchTransactions(
    request: TransactionSearchRequest,
  ): Promise<TransactionSearchResponse> {
    try {
      const response = await this.makeAuthenticatedRequest(
        this.createUrl(`${this.endpoint}/search`),
        {
          method: 'POST',
          body: JSON.stringify(request),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error: any) {
      this.handleApiError(error)
      throw error
    }
  }

  /**
   * Lấy lịch sử gia hạn theo vehicleId
   */
  async getVehicleRenewalHistory(
    vehicleId: string,
  ): Promise<Array<Transaction>> {
    const filterObject = {
      and: [
        {
          queryType: 'GUID',
          operation: 'eq',
          queryKey: 'targetId',
          queryValue: vehicleId,
        },
      ],
    }

    const request: TransactionSearchRequest = {
      paging: false,
      filter: JSON.stringify(filterObject),
    }

    const response = await this.searchTransactions(request)
    return response.data
  }
}

export const transactionService = TransactionService.getInstance()
