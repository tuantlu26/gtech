// NEW ENHANCED EXPORT SYSTEM - NO CELL FUNCTION DEPENDENCY
import * as XLSX from 'xlsx'
import { formatCurrency } from './currencyFormatter'
import { formatDateTime } from './dateFormatter'
import type { ColumnDef } from '@tanstack/react-table'
import { ALARM_TYPES } from '@/lib/parking-service/types/alarm.types'

/**
 * ===================================================================
 * ENHANCED FIELD MAPPING SYSTEM
 * ===================================================================
 */

/**
 * Field configuration for export
 */
interface FieldConfig {
  path: string // Data path to extract value from row
  processor?: string // Value processor type
  label?: string // Override label (optional)
}

/**
 * Enhanced field mapping với processing instructions
 */
const ENHANCED_FIELD_MAPPING: Record<string, FieldConfig | undefined> = {
  // Core fields
  select: { path: '__index__', processor: 'stt' },
  id: { path: 'id', processor: 'string' },
  code: { path: 'code', processor: 'alarm_code' }, // For alarm codes
  identityCode: { path: 'code', processor: 'string' }, // For identity classification codes
  name: { path: 'name', processor: 'string' },
  description: { path: 'description', processor: 'string' },
  status: { path: 'status', processor: 'identity_status' }, // Default to identity_status for identity classification
  enabled: { path: 'enabled', processor: 'boolean' },

  // Entry/Exit Vehicle fields
  plateNumber: { path: 'plateNumber', processor: 'string' },
  device: { path: 'accessKey.name', processor: 'string' }, // Tên định danh - CHỈ LẤY TÊN
  deviceCode: { path: 'accessKey.code', processor: 'string' },
  accessKey: { path: 'accessKey.collection.name', processor: 'string' }, // Nhóm định danh - CHỈ LẤY TÊN
  customerGroup: { path: 'customer.collection.name', processor: 'string' }, // Sửa path cho đúng API
  lane: { path: 'device.name', processor: 'string' }, // Làn ra
  entryLane: { path: 'entry.device.name', processor: 'string' }, // Làn vào
  customer: { path: 'customer.name', processor: 'string' },
  creator: { path: 'createdBy', processor: 'string' }, // Người tạo sự kiện ra
  entryCreator: { path: 'entry.createdBy', processor: 'string' }, // Người tạo sự kiện vào
  createdBy: { path: 'createdBy', processor: 'string' },
  prepaid: { path: 'entry.amount', processor: 'currency' }, // Trả trước từ entry
  discount: { path: 'discountAmount', processor: 'currency' },
  total: { path: '__calculated_total__', processor: 'calculated_total' },
  amount: { path: 'amount', processor: 'currency' },
  exited: { path: 'exited', processor: 'boolean_status' },
  createdUtc: { path: 'createdUtc', processor: 'datetime' }, // Giờ ra
  exitCreatedUtc: { path: 'createdUtc', processor: 'datetime' }, // Giờ ra (riêng cho exit)
  entryCreatedUtc: { path: 'entry.createdUtc', processor: 'datetime' }, // Giờ vào
  updatedUtc: { path: 'updatedUtc', processor: 'datetime' },
  'entry.createdUtc': { path: 'entry.createdUtc', processor: 'datetime' },
  duration: {
    path: '__calculated_duration__',
    processor: 'calculated_duration',
  }, // Thời lượng tính toán
  note: { path: 'note', processor: 'string' },

  // Transaction fields
  method: { path: 'method', processor: 'payment_method' },
  targetType: { path: 'targetType', processor: 'target_type' },
  transactionType: { path: 'transactionType', processor: 'target_type' },
  paymentMethod: { path: 'paymentMethod', processor: 'payment_method' },
  provider: { path: 'provider', processor: 'string' },
  transactionStatus: {
    path: 'transactionStatus',
    processor: 'transaction_status',
  },
  txnStatus: { path: 'status', processor: 'transaction_status' }, // For transaction status specifically

  // Alarm fields
  alarmCode: { path: 'code', processor: 'alarm_code' },
  message: { path: 'message', processor: 'string' },
  level: { path: 'level', processor: 'string' },
  source: { path: 'source', processor: 'string' },
  acknowledged: { path: 'acknowledged', processor: 'boolean' },

  // Vehicle fields
  vehicleType: { path: 'vehicleType', processor: 'string' },
  licensePlate: { path: 'licensePlate', processor: 'string' },
  ownerName: { path: 'ownerName', processor: 'string' },
  ownerPhone: { path: 'ownerPhone', processor: 'string' },
  expiredUtc: { path: 'expiredUtc', processor: 'date_only' },
  activateUtc: { path: 'activateUtc', processor: 'datetime' },
  lastExpiredUtc: { path: 'lastExpiredUtc', processor: 'datetime' },

  // Customer fields
  customerName: { path: 'customerName', processor: 'string' },
  customerCode: { path: 'customerCode', processor: 'string' },
  address: { path: 'address', processor: 'string' },
  phoneNumber: { path: 'phoneNumber', processor: 'string' },
  email: { path: 'email', processor: 'string' },
  collectionId: { path: 'collection.name', processor: 'string' },

  // Voucher Usage fields
  discountType: { path: 'discountType', processor: 'discount_type' },

  // Identity Classification fields
  type: { path: 'type', processor: 'identity_type' },
  collection: { path: 'collection.name', processor: 'string' },
  identityCollection: { path: 'collection.name', processor: 'string' },
  metrics: { path: 'metrics', processor: 'identity_metrics' },
  vehicleCount: { path: 'metrics', processor: 'identity_metrics' },
  identityStatus: { path: 'status', processor: 'identity_status' },

  // Revenue Summary fields
  totalCount: { path: 'totalCount', processor: 'number' },
  totalAmount: { path: 'totalAmount', processor: 'revenue_currency' },
  actualAmount: { path: 'actualAmount', processor: 'revenue_currency' },
  'prePayment.cash': { path: 'prePayment.cash', processor: 'revenue_currency' },
  'prePayment.qrVimo': {
    path: 'prePayment.qrVimo',
    processor: 'revenue_currency',
  },
  'prePayment.card': { path: 'prePayment.card', processor: 'revenue_currency' },
  'prePayment.epass': {
    path: 'prePayment.epass',
    processor: 'revenue_currency',
  },
  'exitPayment.cash': {
    path: 'exitPayment.cash',
    processor: 'revenue_currency',
  },
  'exitPayment.qrVimo': {
    path: 'exitPayment.qrVimo',
    processor: 'revenue_currency',
  },
  'exitPayment.card': {
    path: 'exitPayment.card',
    processor: 'revenue_currency',
  },
  'exitPayment.epass': {
    path: 'exitPayment.epass',
    processor: 'revenue_currency',
  },
}

/**
 * Mapping tables
 */
const PAYMENT_METHOD_MAP: Record<string, string> = {
  '0': 'Tiền mặt',
  '1': 'Quét QR Vimo',
  '2': 'Thẻ ngân hàng',
  '3': 'Epass',
  CASH: 'Tiền mặt',
  QR: 'Quét QR Vimo',
  CARD: 'Thẻ ngân hàng',
  WALLET: 'Ví điện tử',
}

const TRANSACTION_STATUS_MAP: Record<string, string> = {
  '0': 'Thành công',
  '1': 'Đang chờ',
  '2': 'Đã huỷ',
  '3': 'Thất bại',
  SUCCESS: 'Thành công',
  PENDING: 'Đang chờ',
  FAILED: 'Thất bại',
}

const TARGET_TYPE_MAP: Record<string, string> = {
  '0': 'Thanh toán trước',
  '1': 'Thanh toán khi ra',
  '2': 'Gia hạn phương tiện',
}

/**
 * Value processors - xử lý giá trị sau khi extract từ data path
 */
const VALUE_PROCESSORS: Record<
  string,
  (value: any, row: any, index?: number) => string
> = {
  stt: (_value: any, _row: any, index?: number) => String((index || 0) + 1),
  string: (value: any) => String(value || ''),
  number: (value: any) => {
    const num = Number(value) || 0
    return num.toLocaleString()
  },
  boolean: (value: any) => (value ? 'Có' : 'Không'),
  boolean_status: (value: any) => (value ? 'Đã ra' : 'Vào'),
  currency: (value: any) => {
    const num = Number(value) || 0
    return formatCurrency(num)
  },
  revenue_currency: (value: any) => {
    const num = Number(value) || 0
    return num === 0 ? '0' : formatCurrency(num)
  },
  datetime: (value: any) => (value ? formatDateTime(String(value)) : ''),
  date_only: (value: any) => {
    if (!value) return ''
    try {
      const date = new Date(String(value))
      const day = date.getDate().toString().padStart(2, '0')
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const year = date.getFullYear()
      return `${day}/${month}/${year}`
    } catch (error) {
      return ''
    }
  },
  payment_method: (value: any) =>
    PAYMENT_METHOD_MAP[String(value)] || String(value || 'N/A'),
  transaction_status: (value: any) =>
    TRANSACTION_STATUS_MAP[String(value)] || String(value || 'N/A'),
  target_type: (value: any) =>
    TARGET_TYPE_MAP[String(value)] || String(value || 'N/A'),
  discount_type: (value: any) => {
    const discountTypeStr = String(value || '')
    return discountTypeStr === 'cash'
      ? 'Giảm theo số tiền'
      : discountTypeStr === 'time'
        ? 'Giảm thời gian gửi xe'
        : discountTypeStr
  },
  alarm_code: (value: any) => {
    const code = parseInt(String(value))
    if (code in ALARM_TYPES) {
      const alarmType = ALARM_TYPES[code as keyof typeof ALARM_TYPES]
      return alarmType.label
    }
    return String(value)
  },
  identity_type: (value: any) => {
    const typeValue = Number(value)
    switch (typeValue) {
      case 1:
        return 'Thẻ'
      case 2:
        return 'Mã QR'
      case 3:
        return 'Vân tay'
      case 4:
        return 'Khuôn mặt'
      default:
        return String(value || '')
    }
  },
  identity_status: (value: any) => {
    const statusValue = Number(value)
    switch (statusValue) {
      case 0:
        return 'Đã khoá'
      case 1:
        return 'Đang sử dụng'
      case 2:
        return 'Chưa sử dụng'
      default:
        return String(value || '')
    }
  },
  identity_metrics: (value: any) => {
    if (Array.isArray(value)) {
      return `${value.length} xe`
    }
    return '0 xe'
  },
  calculated_total: (_value: any, row: any) => {
    // Tính tổng tiền = exit amount + discount amount cho Exit Vehicles
    const exitAmount = Number(getNestedValue(row, 'amount')) || 0
    const discountAmount = Number(getNestedValue(row, 'discountAmount')) || 0
    return formatCurrency(exitAmount + discountAmount)
  },
  calculated_duration: (_value: any, row: any) => {
    const exitCreatedUtc = getNestedValue(row, 'createdUtc')
    const entryCreatedUtc = getNestedValue(row, 'entry.createdUtc')

    if (!exitCreatedUtc || !entryCreatedUtc) {
      return ''
    }

    try {
      const exitDate = new Date(exitCreatedUtc)
      const entryDate = new Date(entryCreatedUtc)
      const diffInSeconds = Math.floor(
        (exitDate.getTime() - entryDate.getTime()) / 1000,
      )

      if (diffInSeconds < 0) {
        return '0 giây'
      }

      const hours = Math.floor(diffInSeconds / 3600)
      const minutes = Math.floor((diffInSeconds % 3600) / 60)
      const seconds = diffInSeconds % 60

      const parts = []
      if (hours > 0) {
        parts.push(`${hours} giờ`)
      }
      if (minutes > 0) {
        parts.push(`${minutes} phút`)
      }
      if (seconds > 0) {
        parts.push(`${seconds} giây`)
      }

      return parts.length > 0 ? parts.join(', ') : '0 giây'
    } catch (error) {
      console.error('Error calculating duration:', error)
      return ''
    }
  },
}

/**
 * Column label mapping for Vietnamese headers
 */
const COLUMN_LABEL_MAPPING: Record<string, string> = {
  // Common fields
  select: 'STT',
  id: 'ID',
  code: 'Mã',
  name: 'Tên',
  description: 'Mô tả',
  status: 'Trạng thái',
  enabled: 'Kích hoạt',
  createdUtc: 'Ngày tạo',
  updatedUtc: 'Cập nhật lần cuối',
  createdBy: 'Người tạo',
  updatedBy: 'Người cập nhật',

  // Entry/Exit Vehicle fields
  plateNumber: 'BSX',
  device: 'Định danh',
  deviceCode: 'Mã định danh',
  accessKey: 'Nhóm định danh',
  customerGroup: 'Nhóm khách hàng',
  lane: 'Làn ra',
  entryLane: 'Làn vào',
  customer: 'Khách hàng',
  creator: 'Người tạo sự kiện ra',
  entryCreator: 'Người tạo sự kiện vào',
  prepaid: 'Trả trước',
  discount: 'Giảm giá',
  total: 'Tổng tiền',
  amount: 'Phí',
  exited: 'Trạng thái',
  exitCreatedUtc: 'Giờ ra',
  entryCreatedUtc: 'Giờ vào',
  'entry.createdUtc': 'Giờ vào',
  duration: 'Thời lượng',
  note: 'Ghi chú',

  // Transaction fields
  method: 'Phương thức thanh toán',
  targetType: 'Loại giao dịch',
  transactionType: 'Loại giao dịch',
  paymentMethod: 'Phương thức thanh toán',
  provider: 'Nhà cung cấp',
  transactionStatus: 'Trạng thái giao dịch',

  // Alarm fields
  alarmCode: 'Mã cảnh báo',
  message: 'Thông điệp',
  level: 'Mức độ',
  source: 'Nguồn',
  acknowledged: 'Đã xác nhận',

  // Vehicle fields
  vehicleType: 'Loại xe',
  licensePlate: 'Biển số xe',
  ownerName: 'Tên chủ sở hữu',
  ownerPhone: 'Số điện thoại',
  expiredUtc: 'Ngày hết hạn',
  activateUtc: 'Ngày hoạt động',
  lastExpiredUtc: 'Ngày hết hạn cũ',

  // Customer fields
  customerName: 'Tên khách hàng',
  customerCode: 'Mã khách hàng',
  address: 'Địa chỉ',
  phoneNumber: 'Số điện thoại',
  email: 'Email',
  collectionId: 'Nhóm khách hàng',

  // Identity Classification fields
  type: 'Loại',
  identityCode: 'Mã định danh',
  collection: 'Nhóm định danh',
  identityCollection: 'Nhóm định danh',
  metrics: 'Phương tiện liên kết',
  vehicleCount: 'Phương tiện liên kết',
  identityStatus: 'Trạng thái',

  // Revenue Summary fields
  totalCount: 'Số lượt ra',
  totalAmount: 'Tổng doanh thu',
  actualAmount: 'Doanh thu thực',
  'prePayment.cash': 'Tiền mặt (Trả trước)',
  'prePayment.qrVimo': 'QR Vimo (Trả trước)',
  'prePayment.card': 'Thẻ NH (Trả trước)',
  'prePayment.epass': 'EPASS (Trả trước)',
  'exitPayment.cash': 'Tiền mặt (Thu tại bốt)',
  'exitPayment.qrVimo': 'QR Vimo (Thu tại bốt)',
  'exitPayment.card': 'Thẻ NH (Thu tại bốt)',
  'exitPayment.epass': 'EPASS (Thu tại bốt)',
}

/**
 * ===================================================================
 * UTILITY FUNCTIONS
 * ===================================================================
 */

/**
 * Extract giá trị từ nested object path
 */
function getNestedValue(obj: any, path: string): any {
  if (!path || !obj) return obj

  const keys = path.split('.')
  let result = obj

  for (const key of keys) {
    if (result === null || result === undefined) {
      return undefined
    }
    result = result[key]
  }

  return result
}

/**
 * Process value using the specified processor
 */
function processValue(
  value: any,
  processorType: string | undefined,
  row: any,
  index?: number,
): string {
  const processor = processorType ? VALUE_PROCESSORS[processorType] : undefined
  return processor ? processor(value, row, index) : String(value ?? '')
}

/**
 * Extract header text từ column header function hoặc string
 */
function extractHeaderText(header: any): string {
  if (typeof header === 'string') {
    return header
  }

  if (typeof header === 'function') {
    try {
      const result = header()
      if (typeof result === 'string') {
        return result
      }

      // Extract text từ JSX nếu cần
      if (result && typeof result === 'object' && result.props) {
        if (result.props.children) {
          const children = result.props.children
          if (typeof children === 'string') {
            return children
          }
          if (Array.isArray(children)) {
            return children
              .map((child) => (typeof child === 'string' ? child : ''))
              .join(' ')
              .trim()
          }
        }
      }
    } catch (error) {
      console.warn('Failed to extract header text:', error)
    }
  }

  return ''
}

/**
 * ===================================================================
 * EXPORT INTERFACES
 * ===================================================================
 */

export interface ExportHeader {
  label: string
  key: string
  fieldConfig?: FieldConfig
  isGroupHeader?: boolean
  groupLabel?: string
  subHeaders?: Array<{
    label: string
    key: string
    fieldConfig?: FieldConfig
  }>
}

export interface RevenueSummaryExportHeader {
  label: string
  key: string
  fieldConfig?: FieldConfig
  isGroupHeader?: boolean
  groupLabel?: string
  subHeaders?: Array<{
    label: string
    key: string
    fieldConfig?: FieldConfig
  }>
}

export interface FilterInfo {
  [key: string]: any
}

export interface ExportReportInfo {
  title?: string
  dateRange?: {
    fromDate?: string
    toDate?: string
  }
  exportedAt?: string
}

/**
 * ===================================================================
 * MAIN EXPORT FUNCTIONS
 * ===================================================================
 */

const SKIP_COLUMNS = ['actions', 'action']

/**
 * NEW: Extract export headers từ columns với Enhanced Field Mapping
 * Hoàn toàn không dependency vào cell function
 */
export function extractExportHeadersFromColumns<T = any>(
  columns: Array<ColumnDef<T>>,
): Array<ExportHeader> {
  const headers: Array<ExportHeader> = []

  // Luôn thêm STT làm cột đầu tiên
  headers.push({
    label: 'STT',
    key: '__index__',
    fieldConfig: ENHANCED_FIELD_MAPPING['select'],
  })

  columns.forEach((column, index) => {
    const columnAccessorKey =
      'accessorKey' in column ? column.accessorKey : undefined
    const columnId = column.id || String(columnAccessorKey) || `col_${index}`

    // Bỏ qua STT vì đã thêm ở trên và các columns không cần export
    if (columnId === 'select' || SKIP_COLUMNS.includes(columnId)) {
      return
    }

    // Xử lý đặc biệt cho Revenue Summary payment columns
    if (columnId === 'prePayment' || columnId === 'exitPayment') {
      const paymentType =
        columnId === 'prePayment' ? 'Trả trước' : 'Thu tại bốt'

      const paymentMethods = [
        { key: 'cash', label: 'Tiền mặt' },
        { key: 'qrVimo', label: 'QR Vimo' },
        { key: 'card', label: 'Thẻ NH' },
        { key: 'epass', label: 'EPASS' },
      ]

      paymentMethods.forEach((method) => {
        const subColumnId = `${columnId}.${method.key}`
        headers.push({
          label: `${method.label} (${paymentType})`,
          key: subColumnId,
          fieldConfig: ENHANCED_FIELD_MAPPING[subColumnId],
        })
      })

      return
    }

    // Lấy header text
    let headerText = extractHeaderText(column.header)

    // Fallback sang mapping nếu không có header text
    if (!headerText) {
      headerText = COLUMN_LABEL_MAPPING[columnId] || columnId
    }

    // Xử lý đặc biệt cho các header có text ngắn gọn
    if (headerText && headerText.length <= 2) {
      const mappedHeader = COLUMN_LABEL_MAPPING[columnId]
      if (mappedHeader) {
        headerText = mappedHeader
      }
    }

    // Xử lý đặc biệt cho Identity Classification columns
    let mappedColumnId = columnId
    if (columnId === 'code' && headerText === 'Mã') {
      // Map 'code' column trong identity classification thành 'identityCode'
      mappedColumnId = 'identityCode'
      headerText = 'Mã định danh' // Override header text
    } else if (columnId === 'vehicleCount') {
      // Map vehicleCount column
      mappedColumnId = 'vehicleCount'
    }

    // Lấy field config từ enhanced mapping
    const fieldConfig = ENHANCED_FIELD_MAPPING[mappedColumnId]
    if (!fieldConfig) {
      // Fallback nếu không tìm thấy field config
      const fallbackConfig = {
        path: String(columnAccessorKey || columnId),
        processor: 'string',
      }

      headers.push({
        label: headerText,
        key: fallbackConfig.path,
        fieldConfig: fallbackConfig,
      })
    } else {
      headers.push({
        label: headerText,
        key: fieldConfig.path,
        fieldConfig,
      })
    }
  })

  return headers
}

/**
 * NEW: Transform data to CSV using Enhanced Field Mapping System
 * Hoàn toàn không dependency vào cell function
 */
export function transformDataToCSV<T = any>(
  data: Array<T>,
  headers: Array<ExportHeader>,
): Array<any> {
  return data.map((row, index) => {
    const csvRow: any = {}

    headers.forEach((header) => {
      let value: any

      // Lấy giá trị từ field config
      if (header.fieldConfig) {
        const config = header.fieldConfig

        // Extract value từ data path
        if (config.path === '__index__') {
          value = index // Raw index for processing
        } else if (config.path === '__calculated_total__') {
          // Keep raw data for calculated_total processor
          value = null
        } else if (config.path === '__calculated_duration__') {
          // Keep raw data for calculated_duration processor
          value = null
        } else if (config.path.includes('.')) {
          // Nested path extraction
          value = getNestedValue(row, config.path)
        } else {
          // Simple path
          value = (row as any)[config.path]
        }

        // Process value using processor
        value = processValue(value, config.processor, row, index)
      } else {
        // Fallback for headers without fieldConfig
        if (header.key === '__index__') {
          value = String((index || 0) + 1)
        } else {
          value = getNestedValue(row, header.key)
          value = String(value || '')
        }
      }

      csvRow[header.label] = value || ''
    })

    return csvRow
  })
}

/**
 * Tạo filename từ filters
 */
export function generateFilenameFromFilters(
  baseName: string,
  filters: FilterInfo,
): string {
  const baseNameMapping: Record<string, string> = {
    xe_vao_bai_xe_dang_gui: 'Xe đang gửi',
    xe_vao_bai_xe_vao_bai: 'Xe vào bãi',
    xe_vao_bai: 'Xe vào bãi',
    xe_da_ra: 'Xe đã ra',
    su_kien_canh_bao: 'Sự kiện cảnh báo',
    quan_ly_xe: 'Quản lý xe',
    quan_ly_khach_hang: 'Quản lý khách hàng',
    quan_ly_voucher: 'Quản lý voucher',
    quan_ly_giao_dich: 'Quản lý giao dich',
    su_dung_voucher: 'Sử dụng voucher',
    quan_ly_lan: 'Quản lý làn',
    bao_cao_doanh_thu: 'Báo cáo doanh thu',
  }

  const vietnameseName = baseNameMapping[baseName] || baseName

  const formatDateForFilename = (dateString: string): string => {
    if (!dateString) return ''

    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return ''

      const day = date.getDate().toString().padStart(2, '0')
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const year = date.getFullYear()
      const hours = date.getHours().toString().padStart(2, '0')
      const minutes = date.getMinutes().toString().padStart(2, '0')
      const seconds = date.getSeconds().toString().padStart(2, '0')

      return `${day}_${month}_${year} ${hours}_${minutes}_${seconds}`
    } catch {
      return ''
    }
  }

  const fromDate = filters.fromDate
    ? formatDateForFilename(filters.fromDate)
    : ''
  const toDate = filters.toDate ? formatDateForFilename(filters.toDate) : ''

  let filename = vietnameseName

  if (fromDate && toDate) {
    filename += ` từ ${fromDate} đến ${toDate}`
  } else if (fromDate) {
    filename += ` từ ${fromDate}`
  } else if (toDate) {
    filename += ` đến ${toDate}`
  }

  return `${filename}.xlsx`
}

/**
 * Download Excel file
 */
export function downloadExcelFile(
  data: Array<any>,
  headers: Array<ExportHeader>,
  filename: string,
  reportInfo?: ExportReportInfo,
  isVehicleExport?: boolean,
): void {
  try {
    const excelHeaders = headers.map((h) => h.label)
    const rows: Array<Array<any>> = []

    // Title row
    let titleRow = reportInfo?.title || 'Báo cáo dữ liệu'
    if (
      reportInfo &&
      reportInfo.dateRange &&
      reportInfo.dateRange.fromDate &&
      reportInfo.dateRange.toDate
    ) {
      const fromDate = formatDateTime(reportInfo.dateRange.fromDate)
      const toDate = formatDateTime(reportInfo.dateRange.toDate)
      titleRow += ` từ ${fromDate} đến ${toDate}`
    }
    rows.push([titleRow])

    // Export date row
    const exportDate = reportInfo?.exportedAt
      ? formatDateTime(reportInfo.exportedAt)
      : formatDateTime(new Date().toISOString())
    rows.push([`Ngày xuất báo cáo: ${exportDate}`])

    // Vehicle export note
    if (isVehicleExport) {
      rows.push([
        'Lưu ý: Một phương tiện có thể gắn nhiều định danh – các dòng có cùng STT và có màu nền thể hiện các định danh khác nhau của cùng một phương tiện.',
      ])
    }

    // Empty row
    rows.push([])

    // Headers
    rows.push(excelHeaders)

    // Data rows
    data.forEach((row) => {
      const excelRow = excelHeaders.map((headerLabel) => {
        const value = row[headerLabel] || ''
        return value
      })
      rows.push(excelRow)
    })

    const worksheet = XLSX.utils.aoa_to_sheet(rows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Báo cáo')

    XLSX.writeFile(workbook, filename, {
      bookType: 'xlsx',
      type: 'binary',
    })
  } catch (error) {
    console.error('Download Excel file error:', error)
    throw new Error('Có lỗi xảy ra khi tải file Excel')
  }
}

// Backward compatibility aliases
export const downloadCSVFile = downloadExcelFile
export const downloadRevenueSummaryExcelFile = downloadExcelFile
