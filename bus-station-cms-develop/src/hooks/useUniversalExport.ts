import { useCallback } from 'react'
import { useAuth } from './useAuth'
import {
  buildBaseFilters,
  buildSearchFilters,
  mapStatusIdentityClassToText,
  mapTypeIdentityClassToText,
} from './useIdentityClassifications'
import type { ColumnDef } from '@tanstack/react-table'
import type { ExportReportInfo, FilterInfo } from '@/utils/export-universal'
import { VehicleService } from '@/lib/parking-service/services/vehicle.service'
import { laneService } from '@/lib/parking-service/services/lane.service'
import { CustomerService } from '@/lib/parking-service/services/customer.service'
import { EntryExitService } from '@/lib/parking-service/services/entry-exit.service'
import { AlarmService } from '@/lib/parking-service/services/alarm.service'
import { VoucherService } from '@/lib/parking-service/services/voucher.service'
import { TransactionService } from '@/lib/parking-service/services/transaction.service'
import { VoucherUsageService } from '@/lib/parking-service/services/voucher-usage.service'
import { RevenueSummaryService } from '@/lib/parking-service/services/revenue-summary.service'
import { AccessKeyService } from '@/lib/parking-service/services/access-key.service'
import { getApiCategory } from '@/lib/parking-service/types/revenue-summary.types'
import {
  downloadExcelFile,
  extractExportHeadersFromColumns,
  generateFilenameFromFilters,
  transformDataToCSV,
} from '@/utils/export-universal'

/**
 * Interface cho API service có thể export
 */
interface ExportableService {
  searchEntries?: (params: any) => Promise<any>
  searchExits?: (params: any) => Promise<any>
  searchParkingVehicles?: (params: any) => Promise<any>
  searchAlarms?: (params: any) => Promise<any>
  searchVehicles?: (params: any) => Promise<any>
  searchCustomers?: (params: any) => Promise<any>
  searchCustomerCollections?: (params: any) => Promise<any>
  searchVouchers?: (params: any) => Promise<any>
  searchTransactions?: (params: any) => Promise<any>
  searchVoucherUsage?: (params: any) => Promise<any>
  searchLanes?: (params: any) => Promise<any>
  getRevenueSummary?: (params: any) => Promise<any>
  searchAccessKeyCollections?: (params: any) => Promise<any>
  searchAccessKeys?: (params: any) => Promise<any>
}

/**
 * Enum cho các loại service
 */
export enum ServiceType {
  ENTRY_EXIT = 'entry_exit',
  ALARM = 'alarm',
  VEHICLE = 'vehicle',
  CUSTOMER = 'customer',
  CUSTOMER_COLLECTION = 'customer_collection',
  VOUCHER = 'voucher',
  TRANSACTION = 'transaction',
  VOUCHER_USAGE = 'voucher_usage',
  REVENUE_SUMMARY = 'revenue_summary',
  LANE = 'lane',
  IDENTITY_GROUP = 'identity_group',
  IDENTITY_CLASSIFICATION = 'identity_classification',
}

/**
 * Enum cho các loại data trong entry/exit
 */
export enum EntryExitDataType {
  ENTRY = 'entry',
  EXIT = 'exit',
  PARKING = 'parking',
}

/**
 * Configuration cho export
 */
interface ExportConfig<T = any> {
  service: ExportableService
  columns: Array<ColumnDef<T>>
  baseName: string
  filters: FilterInfo
  transformFilters?: (filters: FilterInfo) => any
  reportInfo?: ExportReportInfo
  serviceType?: ServiceType
  dataType?: EntryExitDataType | string
}

/**
 * Hook tổng quát để export Excel cho parking services
 */
export function useUniversalExport() {
  const { isAuthenticated } = useAuth()

  // Removed formatDateTimeFilter helper function as services now handle filter formatting

  /**
   * Main export function
   */
  const exportData = useCallback(
    async (config: ExportConfig) => {
      if (!isAuthenticated) {
        throw new Error('Vui lòng đăng nhập để sử dụng tính năng export')
      }
      console.log('exportData config.filters', config.filters)
      try {
        // Transform filters if needed
        const transformedFilters = config.transformFilters
          ? config.transformFilters(config.filters)
          : config.filters
        console.log('transformedFilters', transformedFilters)
        // Get data from service
        const response = await getDataFromService(
          config.service,
          config.serviceType || ServiceType.ENTRY_EXIT,
          config.dataType,
          transformedFilters,
        )

        // Extract data from response
        let data =
          response?.items ||
          response?.data ||
          response?.result ||
          response ||
          []

        // Transform data cho Revenue Summary để match với table columns
        if (config.serviceType === ServiceType.REVENUE_SUMMARY) {
          // Transform raw API data sang format mà table columns expect
          data = data.map((item: any, index: number) => {
            const totalCount = item.count || 0
            const totalAmount = item.amount || 0
            const discountAmount = item.discount || 0
            const actualAmount = totalAmount - discountAmount

            const displayName =
              item.identifier ||
              item.additionalIdentifier ||
              `Unknown ${index + 1}`

            // Lấy payment breakdown từ raw data hoặc sử dụng giá trị mặc định
            const prePayment = item.prePayment || {}
            const exitPayment = item.exitPayment || {}

            return {
              id: item.identifier || `item-${index}`,
              name: displayName,
              identifier: item.identifier,
              additionalIdentifier: item.additionalIdentifier,
              totalCount: totalCount,
              totalAmount: totalAmount,
              discountAmount: discountAmount,
              actualAmount: actualAmount,
              prePayment: {
                cash: prePayment.cash || 0,
                qrVimo: prePayment.qrVimo || 0,
                card: prePayment.card || 0,
                epass: prePayment.epass || 0,
              },
              exitPayment: {
                cash: exitPayment.cash || item.exitAmount || 0,
                qrVimo: exitPayment.qrVimo || 0,
                card: exitPayment.card || 0,
                epass: exitPayment.epass || 0,
              },
              // Giữ lại raw data để debug
              count: item.count,
              discount: item.discount,
              amount: item.amount,
              entryAmount: item.entryAmount,
              exitAmount: item.exitAmount,
            }
          })
        }

        // Extract headers from columns
        const headers = extractExportHeadersFromColumns(config.columns)

        // Transform data to CSV format
        const csvData = transformDataToCSV(data, headers)

        // Generate filename
        const filename = generateFilenameFromFilters(
          config.baseName,
          config.filters,
        )

        // Download file - sử dụng Excel format cho tất cả
        const isVehicleExport = config.serviceType === ServiceType.VEHICLE
        downloadExcelFile(
          csvData,
          headers,
          filename,
          config.reportInfo,
          isVehicleExport,
        )

        return { success: true, filename, rowCount: data.length }
      } catch (error) {
        console.error('Export error:', error)
        throw error
      }
    },
    [isAuthenticated],
  )

  /**
   * Helper function to get data from service
   */
  const getDataFromService = async (
    service: ExportableService,
    serviceType: ServiceType,
    dataType: string | undefined,
    filters: any,
  ) => {
    // Chỉ set paging = false nếu filters chưa có hoặc không phải là object đã được transform
    const exportFilters =
      filters?.paging !== undefined
        ? filters // Đã được transform, giữ nguyên
        : { ...filters, paging: false } // Chưa transform, thêm paging: false

    let result = null

    switch (serviceType) {
      case ServiceType.ENTRY_EXIT:
        if (dataType === EntryExitDataType.ENTRY) {
          result = await service.searchEntries?.(exportFilters)
        } else if (dataType === EntryExitDataType.EXIT) {
          result = await service.searchExits?.(exportFilters)
        } else if (dataType === EntryExitDataType.PARKING) {
          result = await service.searchParkingVehicles?.(exportFilters)
        }
        break
      case ServiceType.ALARM:
        result = await service.searchAlarms?.(exportFilters)
        break
      case ServiceType.VEHICLE:
        result = await service.searchVehicles?.(exportFilters)
        break
      case ServiceType.CUSTOMER:
        result = await service.searchCustomers?.(exportFilters)
        break
      case ServiceType.CUSTOMER_COLLECTION:
        result = await service.searchCustomerCollections?.(exportFilters)
        break
      case ServiceType.VOUCHER:
        result = await service.searchVouchers?.(exportFilters)
        break
      case ServiceType.TRANSACTION:
        result = await service.searchTransactions?.(exportFilters)
        break
      case ServiceType.VOUCHER_USAGE:
        result = await service.searchVoucherUsage?.(exportFilters)
        break
      case ServiceType.LANE:
        result = await service.searchLanes?.(exportFilters)
        break
      case ServiceType.REVENUE_SUMMARY:
        result = await service.getRevenueSummary?.(exportFilters)
        break
      case ServiceType.IDENTITY_GROUP:
        result = await service.searchAccessKeyCollections?.(exportFilters)
        break
      case ServiceType.IDENTITY_CLASSIFICATION:
        result = await service.searchAccessKeys?.(exportFilters)
        break
      default:
        throw new Error(`Unsupported service type: ${serviceType}`)
    }

    return result
  }

  /**
   * Export cho Entry/Exit service
   */
  const exportEntryExitData = useCallback(
    async (config: {
      service: ExportableService
      columns: Array<ColumnDef<any>>
      baseName: string
      filters: FilterInfo
      serviceType: 'entry' | 'exit' | 'parking'
      reportInfo?: ExportReportInfo
    }) => {
      const { serviceType, ...rest } = config

      // Sử dụng service's buildSearchRequest method
      const dataType =
        serviceType === 'entry'
          ? EntryExitDataType.ENTRY
          : serviceType === 'exit'
            ? EntryExitDataType.EXIT
            : EntryExitDataType.PARKING

      let exportColumns: Array<ColumnDef<any>> = []

      // Tạo bộ cột chuẩn cho từng loại service
      if (serviceType === 'exit') {
        // Bộ cột chuẩn cho Exit Vehicles theo đúng yêu cầu
        exportColumns = [
          {
            id: 'deviceCode',
            accessorKey: 'accessKey.code',
            header: 'Mã định danh',
          },
          {
            id: 'customerGroup',
            accessorKey: 'customer.collection.name',
            header: 'Nhóm khách hàng',
          },
          {
            id: 'plateNumber',
            accessorKey: 'plateNumber',
            header: 'BSX',
          },
          {
            id: 'device',
            accessorKey: 'accessKey.name',
            header: 'Định danh',
          },
          {
            id: 'accessKey',
            accessorKey: 'accessKey.collection.name',
            header: 'Nhóm định danh',
          },
          {
            id: 'customer',
            accessorKey: 'customer.name',
            header: 'Khách hàng',
          },
          {
            id: 'entryCreator',
            accessorKey: 'entry.createdBy',
            header: 'Người tạo sự kiện vào',
          },
          {
            id: 'creator',
            accessorKey: 'createdBy',
            header: 'Người tạo sự kiện ra',
          },
          {
            id: 'entryCreatedUtc',
            accessorKey: 'entry.createdUtc',
            header: 'Giờ vào',
          },
          {
            id: 'exitCreatedUtc',
            accessorKey: 'createdUtc',
            header: 'Giờ ra',
          },
          {
            id: 'entryLane',
            accessorKey: 'entry.device.name',
            header: 'Làn vào',
          },
          {
            id: 'lane',
            accessorKey: 'device.name',
            header: 'Làn ra',
          },
          {
            id: 'duration',
            accessorKey: 'duration',
            header: 'Thời lượng',
          },
          {
            id: 'amount',
            accessorKey: 'amount',
            header: 'Phí',
          },
          {
            id: 'prepaid',
            accessorKey: 'entry.amount',
            header: 'Trả trước',
          },
          {
            id: 'discount',
            accessorKey: 'discountAmount',
            header: 'Giảm giá',
          },
          {
            id: 'total',
            accessorKey: 'totalAmount',
            header: 'Tổng tiền',
            cell: ({ row }) => {
              // Tính tổng tiền = exit amount + discount amount
              const exitAmount = row.original?.amount || 0
              const discountAmount = row.original?.discountAmount || 0
              return (exitAmount + discountAmount).toLocaleString()
            },
          },
          {
            id: 'note',
            accessorKey: 'note',
            header: 'Ghi chú',
          },
        ]
      } else {
        // Bộ cột cho Entry hoặc Parking Vehicles (entry | parking)
        exportColumns = [
          {
            id: 'deviceCode',
            accessorKey: 'accessKey.code',
            header: 'Mã định danh',
          },
          {
            id: 'customer',
            accessorKey: 'customer.name',
            header: 'Khách hàng',
          },
          ...config.columns.filter(
            (col) => !['select', 'actions', 'action'].includes(col.id || ''),
          ),
        ]
      }

      return exportData({
        ...rest,
        columns: exportColumns,
        transformFilters: (filters) => {
          // Sử dụng service's buildSearchRequest method
          const searchRequest = entryExitService.buildEntrySearchRequest({
            ...filters,
            ...(serviceType === 'parking' ? { exited: false } : {}),
          })

          return {
            ...searchRequest,
            paging: false,
            pageSize: 10000,
          }
        },
        serviceType: ServiceType.ENTRY_EXIT,
        dataType,
      })
    },
    [exportData],
  )

  /**
   * Export cho Alarm service
   */
  const exportAlarmData = useCallback(
    async (config: {
      service: ExportableService
      columns: Array<ColumnDef<any>>
      baseName: string
      filters: FilterInfo
      reportInfo?: ExportReportInfo
    }) => {
      return exportData({
        ...config,
        transformFilters: (filters) => {
          // Sử dụng service's buildSearchRequest method
          return {
            ...filters,
            paging: false,
            limit: 10000,
          }
        },
        serviceType: ServiceType.ALARM,
      })
    },
    [exportData],
  )

  /**
   * Export cho Vehicle service
   */
  const exportVehicleData = useCallback(
    async (config: {
      service: ExportableService
      columns: Array<ColumnDef<any>>
      baseName: string
      filters: FilterInfo
      reportInfo?: ExportReportInfo
    }) => {
      console.log('config', config.filters)
      // Tạo custom columns cho Vehicle export theo yêu cầu 20 cột
      const vehicleExportColumns: Array<ColumnDef<any>> = [
        {
          id: 'identityCode',
          accessorKey: 'metrics[0].code',
          header: 'Mã định danh',
          cell: ({ row }) => row.original.metrics?.[0]?.code || '',
        },
        {
          id: 'identityName',
          accessorKey: 'metrics[0].name',
          header: 'Tên định danh',
          cell: ({ row }) => row.original.metrics?.[0]?.name || '',
        },
        {
          id: 'identityType',
          accessorKey: 'metrics[0].type',
          header: 'Loại',
          cell: ({ row }) => {
            const type = row.original.metrics?.[0]?.type
            return type === 1 ? 'Thẻ' : type === 0 ? 'Biển số' : ''
          },
        },
        {
          id: 'identityStatus',
          accessorKey: 'metrics[0].status',
          header: 'Trạng thái định danh',
          cell: ({ row }) => {
            const status = row.original.metrics?.[0]?.status
            return status === 1 ? 'Sử dụng' : ''
          },
        },
        {
          id: 'identityGroupCode',
          accessorKey: 'collection.code',
          header: 'Mã nhóm định danh',
          cell: ({ row }) => row.original.collection?.code || '',
        },
        {
          id: 'identityNote',
          accessorKey: 'metrics[0].note',
          header: 'Ghi chú định danh',
          cell: ({ row }) => row.original.metrics?.[0]?.note || '',
        },
        {
          id: 'vehicleName',
          accessorKey: 'name',
          header: 'Tên phương tiện',
          cell: ({ row }) => row.original.name || '',
        },
        {
          id: 'currentPlateNumber',
          accessorKey: 'code',
          header: 'Biển số hiện tại',
          cell: ({ row }) => row.original.code || '',
        },
        {
          id: 'newPlateNumber',
          accessorKey: 'newPlateNumber',
          header: 'Biển số mới',
          cell: () => '', // Luôn empty theo yêu cầu
        },
        {
          id: 'vehicleStatus',
          accessorKey: 'status',
          header: 'Trạng thái phương tiện',
          cell: ({ row }) => {
            const status = row.original.status
            return status === 1 ? 'Sử dụng' : 'Đã khóa'
          },
        },
        {
          id: 'vehicleNote',
          accessorKey: 'note',
          header: 'Ghi chú phương tiện',
          cell: ({ row }) => row.original.note || '',
        },
        {
          id: 'expiredUtc',
          accessorKey: 'expiredUtc',
          header: 'Ngày hết hạn',
        },
        {
          id: 'customerName',
          accessorKey: 'customer.name',
          header: 'Tên khách hàng',
          cell: ({ row }) => row.original.customer?.name || '',
        },
        {
          id: 'customerCode',
          accessorKey: 'customer.code',
          header: 'Mã khách hàng',
          cell: ({ row }) => row.original.customer?.code || '',
        },
        {
          id: 'customerGroupCode',
          accessorKey: 'customer.collection.code',
          header: 'Mã nhóm khách hàng',
          cell: ({ row }) => row.original.customer?.collection?.code || '',
        },
        {
          id: 'customerPhone',
          accessorKey: 'customer.phoneNumber',
          header: 'Số điện thoại',
          cell: ({ row }) => row.original.customer?.phoneNumber || '',
        },
        {
          id: 'customerAddress',
          accessorKey: 'customer.address',
          header: 'Địa chỉ',
          cell: ({ row }) => row.original.customer?.address || '',
        },
        {
          id: 'activateUtc',
          accessorKey: 'activateUtc',
          header: 'Ngày hoạt động',
        },
        {
          id: 'lastExpiredUtc',
          accessorKey: 'lastExpiredUtc',
          header: 'Ngày hết hạn cũ',
        },
        {
          id: 'updatedUtc',
          accessorKey: 'updatedUtc',
          header: 'Cập nhật lần cuối',
        },
      ]

      return await exportData({
        ...config,
        columns: vehicleExportColumns, // Sử dụng custom columns thay vì columns từ config
        transformFilters: (filters) => {
          // Sử dụng service's buildSearchRequest method
          // const searchRequest = vehicleService.buildSearchRequest(filters)
          return {
            ...filters,
            paging: false,
            pageSize: 10000,
          }
        },
        serviceType: ServiceType.VEHICLE,
      })
    },
    [exportData],
  )

  /**
   * Export cho Customer service
   */
  const exportCustomerData = useCallback(
    async (config: {
      service: ExportableService
      columns: Array<ColumnDef<any>>
      baseName: string
      filters: FilterInfo
      reportInfo?: ExportReportInfo
    }) => {
      return await exportData({
        ...config,
        transformFilters: (filters) => {
          // Sử dụng service's buildSearchRequest method
          return {
            ...filters,
            paging: false,
            pageSize: 10000,
          }
        },
        serviceType: ServiceType.CUSTOMER,
      })
    },
    [exportData],
  )

  /**
   * Export cho Voucher service
   */
  const exportVoucherData = useCallback(
    async (config: {
      service: ExportableService
      columns: Array<ColumnDef<any>>
      baseName: string
      filters: FilterInfo
      reportInfo?: ExportReportInfo
    }) => {
      return await exportData({
        ...config,
        transformFilters: (filters) => {
          // Sử dụng service's buildSearchRequest method
          const searchRequest = voucherService.buildSearchRequest(filters)
          return {
            ...searchRequest,
            paging: false,
            pageSize: 10000,
          }
        },
        serviceType: ServiceType.VOUCHER,
      })
    },
    [exportData],
  )

  /**
   * Export cho Transaction service
   */
  const exportTransactionData = useCallback(
    async (config: {
      service: ExportableService
      columns: Array<ColumnDef<any>>
      baseName: string
      filters: FilterInfo
      reportInfo?: ExportReportInfo
    }) => {
      // Tạo columns cho export với STT đã được thêm tự động và thêm cột "Loại giao dịch"
      let exportColumns = [...config.columns]

      // Thêm cột "Loại giao dịch" vào sau STT (vị trí đầu tiên sau khi STT đã được thêm tự động)
      const transactionTypeColumn: ColumnDef<any> = {
        id: 'targetType',
        accessorKey: 'targetType',
        header: 'Loại giao dịch',
        cell: ({ row }) => {
          const targetType = row.original.targetType
          switch (targetType) {
            case 0:
              return 'Thanh toán trước'
            case 1:
              return 'Thanh toán khi ra'
            case 2:
              return 'Gia hạn phương tiện'
            default:
              return 'N/A'
          }
        },
      }

      // Thêm cột "Loại giao dịch" vào đầu danh sách (sau STT)
      exportColumns = [transactionTypeColumn, ...exportColumns]

      return await exportData({
        ...config,
        columns: exportColumns,
        transformFilters: (filters) => {
          // Sử dụng service's buildSearchRequest method
          const searchRequest =
            transactionService.buildTransactionSearchRequest(filters)
          return {
            ...searchRequest,
            paging: false,
            pageSize: 10000,
          }
        },
        serviceType: ServiceType.TRANSACTION,
      })
    },
    [exportData],
  )

  /**
   * Export cho Voucher Usage service
   */
  const exportVoucherUsageData = useCallback(
    async (config: {
      service: ExportableService
      columns: Array<ColumnDef<any>>
      baseName: string
      filters: FilterInfo
      reportInfo?: ExportReportInfo
    }) => {
      return await exportData({
        ...config,
        transformFilters: (filters) => {
          // Sử dụng service's buildSearchRequest method
          const searchRequest = voucherUsageService.buildSearchRequest(filters)
          return {
            ...searchRequest,
            paging: false,
            pageSize: 10000,
          }
        },
        serviceType: ServiceType.VOUCHER_USAGE,
      })
    },
    [exportData],
  )

  /**
   * Export cho Lane service
   */
  const exportLaneData = useCallback(
    async (config: {
      service: ExportableService
      columns: Array<ColumnDef<any>>
      baseName: string
      filters: FilterInfo
      reportInfo?: ExportReportInfo
    }) => {
      return await exportData({
        ...config,
        transformFilters: (filters) => {
          // LaneService sử dụng REST GET với query parameters, không phải POST search
          // Chuyển đổi filters sang format phù hợp với laneService.getLanes()
          return {
            search: filters.search,
            type: filters.type,
            page: 1,
            limit: 10000, // Large limit để export tất cả
          }
        },
        serviceType: ServiceType.LANE,
      })
    },
    [exportData],
  )

  /**
   * Export cho Revenue Summary service
   */
  const exportRevenueData = useCallback(
    async (config: {
      service: ExportableService
      columns: Array<ColumnDef<any>>
      baseName: string
      filters: FilterInfo
      reportInfo?: ExportReportInfo
    }) => {
      return await exportData({
        ...config,
        transformFilters: (filters) => {
          // Sử dụng service's buildSearchRequest method (nếu có)
          const { fromDate, toDate, category, accessKeyGroupId, laneId } =
            filters

          // Format date time with seconds (giống useRevenueSummary)
          const formatDateTimeWithSeconds = (dateString: string): string => {
            const date = new Date(dateString)
            return date.toISOString().replace('T', ' ').slice(0, 19)
          }

          // Transform filters theo format RevenueSummaryRequest (giống useRevenueSummary)
          const filterConditions = []

          // Luôn có filter cho deleted = false
          filterConditions.push({
            queryType: 'BOOLEAN' as const,
            operation: 'eq' as const,
            queryKey: 'e.deleted',
            queryValue: 'false',
          })

          // Thêm filter cho date range với format đúng
          if (fromDate && toDate) {
            const fromDateTime = formatDateTimeWithSeconds(fromDate)
            const toDateTime = formatDateTimeWithSeconds(toDate)

            filterConditions.push({
              queryType: 'DATETIME' as const,
              operation: 'between' as const,
              queryKey: 'e.created_utc',
              queryValue: `[${fromDateTime}, ${toDateTime}]`,
            })
          }

          // Thêm filter cho nhóm định danh
          if (accessKeyGroupId) {
            filterConditions.push({
              queryType: 'GUID' as const,
              operation: 'in' as const,
              queryKey: 'akc.id',
              queryValue: accessKeyGroupId,
            })
          }

          // Thêm filter cho làn
          if (laneId) {
            filterConditions.push({
              queryType: 'GUID' as const,
              operation: 'in' as const,
              queryKey: 'e.device_id',
              queryValue: laneId,
            })
          }

          // Transform filters thành RevenueSummaryRequest
          const apiCategory = getApiCategory(category || 0)

          return {
            category: apiCategory,
            queryCriteria: {
              filter: {
                and: filterConditions,
              },
            },
          }
        },
        serviceType: ServiceType.REVENUE_SUMMARY,
      })
    },
    [exportData],
  )

  /**
   * Export cho Identity Group service (Access Key Collections)
   */
  const exportIdentityGroupData = useCallback(
    async (config: {
      service: ExportableService
      columns: Array<ColumnDef<any>>
      baseName: string
      filters: FilterInfo
      reportInfo?: ExportReportInfo
    }) => {
      return await exportData({
        ...config,
        transformFilters: (_filters) => {
          // Sử dụng CÙNG LOGIC như useIdentityGroups hook
          // Identity Groups sử dụng searchAccessKeyCollections với filter cố định
          return {
            paging: false,
            filter: null, // Web demo sử dụng filter: null
            sorts: 'updatedUtc=desc;createdUtc=desc', // Web demo format với semicolon
          }
        },
        serviceType: ServiceType.IDENTITY_GROUP,
      })
    },
    [exportData],
  )

  /**
   * Export cho Identity Classification service (Access Keys)
   */
  const exportIdentityClassificationData = useCallback(
    async (config: {
      service: ExportableService
      columns: Array<ColumnDef<any>>
      baseName: string
      filters: FilterInfo
      reportInfo?: ExportReportInfo
    }) => {
      return await exportData({
        ...config,
        transformFilters: (filters) => {
          // Sử dụng CÙNG LOGIC như useIdentityClassifications hook
          const baseFilters = buildBaseFilters()

          // Thêm tab filter cho assigned/unassigned - dựa trên metrics_json
          if (filters.tab === 'assigned') {
            baseFilters.push({
              queryType: 'NUMBER',
              operation: 'gte',
              queryKey: 'json_array_length(metrics_json)',
              queryValue: '1',
            })
          } else if (filters.tab === 'unassigned') {
            baseFilters.push({
              queryType: 'NUMBER',
              operation: 'eq',
              queryKey: "json_array_length(COALESCE(metrics_json, '[]'::json))",
              queryValue: '0',
            })
          }

          // Thêm filters dựa trên params - áp dụng server-side filtering
          if (filters.collectionId) {
            baseFilters.push({
              queryType: 'GUID',
              operation: 'in',
              queryKey: 'collectionId',
              queryValue: filters.collectionId,
            })
          }

          if (filters.type !== undefined) {
            const typeText = mapTypeIdentityClassToText(filters.type)
            if (typeText) {
              baseFilters.push({
                queryType: 'TEXT',
                operation: 'eq',
                queryKey: 'type',
                queryValue: typeText,
              })
            }
          }

          if (filters.status !== undefined) {
            const statusText = mapStatusIdentityClassToText(filters.status)
            if (statusText) {
              baseFilters.push({
                queryType: 'TEXT',
                operation: 'eq',
                queryKey: 'status',
                queryValue: statusText,
              })
            }
          }

          // Xây dựng filter object theo web demo format với nested AND/OR conditions
          const filterAnd: Array<{ and?: Array<any>; or?: Array<any> }> = [
            { and: baseFilters },
          ]

          // Thêm search filters nếu có - tìm kiếm đa fields với REGEXP_REPLACE và jexists
          if (filters.search) {
            filterAnd.push(buildSearchFilters(filters.search))
          }

          // Tạo request body giống CHÍNH XÁC như useIdentityClassifications
          return {
            paging: false,
            pageIndex: 0,
            pageSize: 10000,
            filter: {
              and: filterAnd,
            },
            sorts: 'updatedUtc=desc',
          }
        },
        serviceType: ServiceType.IDENTITY_CLASSIFICATION,
      })
    },
    [exportData],
  )

  return {
    exportData,
    exportEntryExitData,
    exportAlarmData,
    exportVehicleData,
    exportCustomerData,
    exportIdentityGroupData,
    exportIdentityClassificationData,
    exportVoucherData,
    exportTransactionData,
    exportVoucherUsageData,
    exportLaneData,
    exportRevenueData,
  }
}

// Create service instances
const entryExitService = new EntryExitService()
const alarmService = AlarmService.getInstance()
const voucherService = new VoucherService()
const transactionService = new TransactionService()
const voucherUsageService = new VoucherUsageService()
const revenueSummaryService = new RevenueSummaryService()
const accessKeyService = new AccessKeyService()
const vehicleService = VehicleService.getInstance()
const customerService = new CustomerService()

// Export service instances as wrappers
export const exportableEntryExitService: ExportableService = {
  searchEntries: entryExitService.searchEntries.bind(entryExitService),
  searchExits: entryExitService.searchExits.bind(entryExitService),
  // searchParkingVehicles is just searchEntries with exited: false filter
  searchParkingVehicles: async (params: any) => {
    // Parse existing filter if it's a string
    let existingFilter = null
    if (params.filter) {
      try {
        existingFilter =
          typeof params.filter === 'string'
            ? JSON.parse(params.filter)
            : params.filter
      } catch (e) {
        console.warn('Failed to parse existing filter:', params.filter)
        existingFilter = null
      }
    }

    // Create filter object with exited: false
    const filterObject = {
      and: [
        // Add existing filters if any
        ...(existingFilter?.and || []),
        // Add exited: false filter for parking vehicles
        {
          queryType: 'BOOLEAN',
          operation: 'eq',
          queryKey: 'exited',
          queryValue: 'false',
        },
      ],
    }

    // Tự động thêm filter exited: false cho parking vehicles
    const parkingParams = {
      ...params,
      // Convert filter object back to JSON string (format that API expects)
      filter: JSON.stringify(filterObject),
      // For export, use large pageSize to get all data
      paging: false,
      pageSize: 10000, // Large number to get all parking vehicles
    }

    return await entryExitService.searchEntries(parkingParams)
  },
}

export const exportableAlarmService: ExportableService = {
  searchAlarms: alarmService.searchAlarms.bind(alarmService),
}

export const exportableVehicleService: ExportableService = {
  searchVehicles: vehicleService.getVehicles.bind(vehicleService),
}

export const exportableCustomerService: ExportableService = {
  searchCustomers: customerService.getCustomers.bind(customerService),
  searchCustomerCollections:
    customerService.getCustomerGroups.bind(customerService),
}

export const exportableVoucherService: ExportableService = {
  searchVouchers: voucherService.searchVouchers.bind(voucherService),
}

export const exportableTransactionService: ExportableService = {
  searchTransactions:
    transactionService.searchTransactions.bind(transactionService),
}

export const exportableVoucherUsageService: ExportableService = {
  searchVoucherUsage:
    voucherUsageService.searchVoucherUsage.bind(voucherUsageService),
}

export const exportableLaneService: ExportableService = {
  searchLanes: laneService.getLanes.bind(laneService),
}

export const exportableRevenueSummaryService: ExportableService = {
  getRevenueSummary: revenueSummaryService.getRevenueSummary.bind(
    revenueSummaryService,
  ),
}

export const exportableAccessKeyService: ExportableService = {
  searchAccessKeyCollections:
    accessKeyService.searchAccessKeyCollections.bind(accessKeyService),
  searchAccessKeys: accessKeyService.searchAccessKeys.bind(accessKeyService),
}

export const exportableIdentityClassificationService: ExportableService = {
  searchAccessKeys: accessKeyService.searchAccessKeys.bind(accessKeyService),
}
