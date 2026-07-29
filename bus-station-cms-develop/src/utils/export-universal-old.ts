// Removed unused imports - formatDate and formatCurrency
import * as XLSX from 'xlsx'
import { formatCurrency } from './currencyFormatter'
import { formatDateTime } from './dateFormatter'
import type { ColumnDef } from '@tanstack/react-table'
import { ALARM_TYPES } from '@/lib/parking-service/types/alarm.types'

/**
 * ===================================================================
 * NEW ENHANCED FIELD MAPPING SYSTEM - NO CELL FUNCTION DEPENDENCY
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
 * Enhanced field mapping with processing instructions
 */
const ENHANCED_FIELD_MAPPING: Record<string, FieldConfig> = {
  // Core fields
  select: { path: '__index__', processor: 'stt' },
  id: { path: 'id', processor: 'string' },
  code: { path: 'code', processor: 'alarm_code' }, // Alarm code with mapping
  name: { path: 'name', processor: 'string' },
  description: { path: 'description', processor: 'string' },
  status: { path: 'status', processor: 'transaction_status' },
  enabled: { path: 'enabled', processor: 'boolean' },

  // Entry/Exit Vehicle fields
  plateNumber: { path: 'plateNumber', processor: 'string' },
  device: { path: 'accessKey.name', processor: 'string' }, // Tên định danh
  deviceCode: { path: 'accessKey.code', processor: 'string' },
  accessKey: { path: 'accessKey.collection.name', processor: 'string' }, // Nhóm định danh
  customerGroup: { path: 'customer.group.name', processor: 'string' },
  lane: { path: 'device.name', processor: 'string' },
  customer: { path: 'customer.name', processor: 'string' },
  creator: { path: 'createdBy', processor: 'string' },
  createdBy: { path: 'createdBy', processor: 'string' },
  prepaid: { path: 'amount', processor: 'currency' },
  discount: { path: 'discountAmount', processor: 'currency' },
  total: { path: '__calculated_total__', processor: 'calculated_total' },
  amount: { path: 'amount', processor: 'currency' },
  exited: { path: 'exited', processor: 'boolean_status' },
  createdUtc: { path: 'createdUtc', processor: 'datetime' },
  updatedUtc: { path: 'updatedUtc', processor: 'datetime' },
  'entry.createdUtc': { path: 'createdUtc', processor: 'datetime' },
  duration: { path: 'duration', processor: 'string' },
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
  expiredUtc: { path: 'expiredUtc', processor: 'datetime' },
  activatedUtc: { path: 'activatedUtc', processor: 'datetime' },

  // Customer fields
  customerName: { path: 'customerName', processor: 'string' },
  customerCode: { path: 'customerCode', processor: 'string' },
  address: { path: 'address', processor: 'string' },
  phoneNumber: { path: 'phoneNumber', processor: 'string' },
  email: { path: 'email', processor: 'string' },
  collectionId: { path: 'collection.name', processor: 'string' },

  // Lane fields
  laneType: { path: 'laneType', processor: 'string' },
  direction: { path: 'direction', processor: 'string' },

  // Voucher fields
  voucherType: { path: 'voucherType', processor: 'string' },
  voucherName: { path: 'voucherName', processor: 'string' },
  voucherCode: { path: 'voucherCode', processor: 'string' },
  discountAmount: { path: 'discountAmount', processor: 'currency' },
  validFrom: { path: 'validFrom', processor: 'datetime' },
  validTo: { path: 'validTo', processor: 'datetime' },
  usageCount: { path: 'usageCount', processor: 'number' },

  // Revenue Summary fields
  totalCount: { path: 'totalCount', processor: 'number' },
  totalAmount: { path: 'totalAmount', processor: 'revenue_currency' },
  actualAmount: { path: 'actualAmount', processor: 'revenue_currency' },
  prePayment: { path: 'prePayment', processor: 'string' },
  exitPayment: { path: 'exitPayment', processor: 'string' },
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
 * Payment method mapping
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

/**
 * Transaction status mapping
 */
const TRANSACTION_STATUS_MAP: Record<string, string> = {
  '0': 'Thành công',
  '1': 'Đang chờ',
  '2': 'Đã huỷ',
  '3': 'Thất bại',
  SUCCESS: 'Thành công',
  PENDING: 'Đang chờ',
  FAILED: 'Thất bại',
}

/**
 * Target type mapping
 */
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
  payment_method: (value: any) =>
    PAYMENT_METHOD_MAP[String(value)] || String(value || 'N/A'),
  transaction_status: (value: any) =>
    TRANSACTION_STATUS_MAP[String(value)] || String(value || 'N/A'),
  target_type: (value: any) =>
    TARGET_TYPE_MAP[String(value)] || String(value || 'N/A'),
  alarm_code: (value: any) => {
    const code = parseInt(String(value))
    if (code in ALARM_TYPES) {
      const alarmType = ALARM_TYPES[code as keyof typeof ALARM_TYPES]
      return alarmType.label
    }
    return String(value)
  },
  calculated_total: (_value: any, row: any) => {
    // Tính tổng tiền = exit amount + discount amount cho Exit Vehicles
    const exitAmount = Number(getNestedValue(row, 'amount')) || 0
    const discountAmount = Number(getNestedValue(row, 'discountAmount')) || 0
    return formatCurrency(exitAmount + discountAmount)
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
  plateNumber: 'Biển số',
  device: 'Tên định danh',
  deviceCode: 'Mã định danh',
  accessKey: 'Nhóm định danh',
  customerGroup: 'Nhóm khách hàng',
  lane: 'Làn',
  customer: 'Khách hàng',
  creator: 'Người tạo',
  prepaid: 'Trả trước',
  discount: 'Giảm giá',
  total: 'Tổng tiền',
  amount: 'Số tiền',
  exited: 'Trạng thái',
  'entry.createdUtc': 'Giờ vào',
  duration: 'Thời lượng',
  note: 'Ghi chú',

  // Transaction fields (Revenue Report)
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
  activatedUtc: 'Ngày kích hoạt',

  // Customer fields
  customerName: 'Tên khách hàng',
  customerCode: 'Mã khách hàng',
  address: 'Địa chỉ',
  phoneNumber: 'Số điện thoại',
  email: 'Email',
  collectionId: 'Nhóm khách hàng',

  // Lane fields
  laneType: 'Loại làn',
  direction: 'Hướng',

  // Voucher fields
  voucherType: 'Loại voucher',
  voucherName: 'Tên voucher',
  voucherCode: 'Mã voucher',
  discountAmount: 'Số tiền giảm',
  validFrom: 'Có hiệu lực từ',
  validTo: 'Có hiệu lực đến',
  usageCount: 'Số lần sử dụng',

  // Voucher user report fields
  'Người dùng': 'Người dùng',
  Voucher: 'Voucher',
  'Đã dùng': 'Đã dùng',
  'Tổng tiền đã giảm': 'Tổng tiền đã giảm',

  // Revenue fields
  totalRevenue: 'Tổng doanh thu',
  totalDiscount: 'Tổng giảm giá',
  netRevenue: 'Doanh thu thực',
  period: 'Kỳ báo cáo',

  // Revenue Summary fields
  totalCount: 'Số lượt ra',
  totalAmount: 'Tổng doanh thu',
  actualAmount: 'Doanh thu thực',
  prePayment: 'Trả trước',
  exitPayment: 'Thu tại bốt',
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
  if (!processorType || !VALUE_PROCESSORS[processorType]) {
    return String(value || '')
  }

  return VALUE_PROCESSORS[processorType](value, row, index)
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
      // Gọi header function và extract text từ JSX
      const result = header()
      if (typeof result === 'string') {
        return result
      }

      // Nếu là JSX element, thử extract text content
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

/**
 * Interface cho export header được tạo từ table columns
 */
export interface ExportHeader {
  label: string
  key: string
  fieldConfig?: FieldConfig
  // Thêm properties cho header 2 tầng (chỉ dùng cho Revenue Summary)
  isGroupHeader?: boolean
  groupLabel?: string
  subHeaders?: Array<{
    label: string
    key: string
    fieldConfig?: FieldConfig
  }>
}

/**
 * Interface cho Revenue Summary export header (riêng biệt)
 */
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

/**
 * Interface cho filter info dùng trong filename
 */
export interface FilterInfo {
  [key: string]: any
}

/**
 * Interface cho thông tin export report header
 */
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

/**
 * Bỏ qua các columns không cần export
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

      // Tạo 4 subcols cho mỗi payment type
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
      // Có thể là header bị extract sai, thử mapping trước
      const mappedHeader = COLUMN_LABEL_MAPPING[columnId]
      if (mappedHeader) {
        headerText = mappedHeader
      }
    }

    // Lấy field config từ enhanced mapping
    const fieldConfig = ENHANCED_FIELD_MAPPING[columnId] || {
      path: String(columnAccessorKey || columnId),
      processor: 'string',
    }

    headers.push({
      label: headerText,
      key: fieldConfig.path,
      fieldConfig,
    })
  })

  return headers
}

/**
 * Tạo filename từ report info với format mới
 */
export function generateFilenameFromFilters(
  baseName: string,
  filters: FilterInfo,
): string {
  // Mapping baseName sang tiếng Việt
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
    // Thêm mapping cho báo cáo doanh thu theo từng tab
    bao_cao_doanh_thu_nhom_dinh_danh: 'Báo cáo doanh thu theo nhóm định danh',
    bao_cao_doanh_thu_lan: 'Báo cáo doanh thu theo làn',
    bao_cao_doanh_thu_nguoi_dung: 'Báo cáo doanh thu theo người dùng',
    bao_cao_doanh_thu_nhom_dinh_danh_phi: 'Báo cáo doanh thu theo phí gửi xe',
  }

  const vietnameseName = baseNameMapping[baseName] || baseName

  // Format date từ datetime-local thành DD_MM_YYYY HH_MM_SS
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

  // Tạo filename với format mới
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
 * Chuyển đổi dữ liệu thành CSV format với headers (LOGIC CŨ - giữ nguyên)
 */
export function transformDataToCSV<T = any>(
  data: Array<T>,
  headers: Array<ExportHeader>,
): Array<any> {
  return data.map((row, index) => {
    const csvRow: any = {}

    headers.forEach((header) => {
      // Lấy giá trị theo logic tương tự như render function
      let value: any

      // Kiểm tra xem có phải __index__ không
      if (header.key === '__index__') {
        value = (index + 1).toString()
      } else if (header.key === '__calculated_total__') {
        // Tính tổng tiền = exit amount + discount amount cho Exit Vehicles
        const exitAmount = Number(getNestedValue(row, 'amount')) || 0
        const discountAmount =
          Number(getNestedValue(row, 'discountAmount')) || 0
        value = formatCurrency(exitAmount + discountAmount)
      } else if (
        header.key.includes('prePayment.') ||
        header.key.includes('exitPayment.')
      ) {
        // Xử lý đặc biệt cho payment subcols
        const [paymentType, paymentMethod] = header.key.split('.')
        const paymentData = (row as any)[paymentType]
        const amount = paymentData?.[paymentMethod] || 0
        value = formatCurrency(amount)
      } else {
        // Lấy giá trị từ nested path
        value = getNestedValue(row, header.key)
      }

      // Ưu tiên sử dụng render function từ header nếu có
      if (header.fieldConfig?.processor) {
        value = processValue(value, header.fieldConfig.processor, row, index)
      } else {
        // Xử lý các trường hợp đặc biệt theo column header label và key
        if (header.label === 'STT') {
          value = (index + 1).toString()
        } else if (header.label === 'Trạng thái' && header.key === 'exited') {
          // Chỉ áp dụng cho exited field từ Entry/Exit data
          value = value ? 'Đã ra' : 'Vào'
        } else if (
          header.label.includes('Phương thức') ||
          header.key === 'method'
        ) {
          // Xử lý method mapping (Phương thức thanh toán)
          const methodStr = String(value)
          switch (methodStr) {
            case '0':
              value = 'Tiền mặt'
              break
            case '1':
              value = 'Quét QR Vimo'
              break
            case '2':
              value = 'Thẻ ngân hàng'
              break
            case '3':
              value = 'Epass'
              break
            case 'CASH':
              value = 'Tiền mặt'
              break
            case 'QR':
              value = 'Quét QR Vimo'
              break
            case 'CARD':
              value = 'Thẻ ngân hàng'
              break
            case 'WALLET':
              value = 'Ví điện tử'
              break
            default:
              value = methodStr || 'N/A'
          }
        } else if (
          header.label.includes('Trạng thái giao dịch') ||
          (header.key === 'status' &&
            !header.label.includes('Trạng thái phương tiện'))
        ) {
          // Xử lý status mapping (Trạng thái giao dịch) - exclude vehicle status
          const statusStr = String(value)
          switch (statusStr) {
            case '0':
            case 'SUCCESS':
              value = 'Thành công'
              break
            case '1':
            case 'PENDING':
              value = 'Đang chờ'
              break
            case '2':
              value = 'Đã huỷ'
              break
            case '3':
            case 'FAILED':
              value = 'Thất bại'
              break
            default:
              value = statusStr || 'N/A'
          }
        } else if (
          header.label.includes('Loại giao dịch') ||
          header.key === 'targetType'
        ) {
          // Xử lý targetType mapping (Loại giao dịch)
          const targetTypeStr = String(value)
          switch (targetTypeStr) {
            case '0':
              value = 'Thanh toán trước'
              break
            case '1':
              value = 'Thanh toán khi ra'
              break
            case '2':
              value = 'Gia hạn phương tiện'
              break
            default:
              value = targetTypeStr || 'N/A'
          }
        } else if (
          header.label === 'Cảnh báo' ||
          (header.key === 'code' && !header.label.includes('Biển số'))
        ) {
          // Xử lý alarm code mapping (Cảnh báo) - exclude vehicle plate number
          const alarmCode = parseInt(String(value))
          if (alarmCode in ALARM_TYPES) {
            const alarmType = ALARM_TYPES[alarmCode as keyof typeof ALARM_TYPES]
            value = alarmType.label
          } else {
            value = String(value)
          }
        } else if (
          header.label === 'Định danh' ||
          header.label === 'Tên định danh' ||
          header.key === 'accessKey.name'
        ) {
          // Xử lý đặc biệt cho cột "Tên định danh" - chỉ lấy tên
          if (typeof value === 'object' && value) {
            value = value.name || String(value)
          } else {
            value = String(value || '')
          }
        } else if (
          header.label === 'Nhóm định danh' ||
          header.key === 'accessKey.collection.name'
        ) {
          // Xử lý đặc biệt cho cột "Nhóm định danh" - chỉ lấy tên nhóm
          if (typeof value === 'object' && value) {
            value = value.name || String(value)
          } else {
            value = String(value || '')
          }
        } else if (
          (header.label.includes('Thời gian') ||
            header.label.includes('Ngày')) &&
          !['Ngày hết hạn', 'Ngày hoạt động', 'Cập nhật lần cuối'].includes(
            header.label,
          )
        ) {
          // Format thời gian theo định dạng dd/MM/yyyy HH:mm:ss - exclude vehicle date fields
          if (value) {
            value = formatDateTime(value)
          } else {
            value = ''
          }
        } else if (value !== undefined && value !== null) {
          // Chỉ lấy giá trị đơn giản
          value = String(value)
        } else {
          value = ''
        }
      }

      // Format đặc biệt cho Revenue Summary amount fields
      if (header.label === 'Số lượt ra') {
        const numValue = Number(value) || 0
        value = numValue.toLocaleString()
      } else if (
        header.label === 'Tổng doanh thu' ||
        header.label === 'Giảm giá' ||
        header.label === 'Doanh thu thực' ||
        header.label.includes('Tiền mặt') ||
        header.label.includes('QR Vimo') ||
        header.label.includes('Thẻ NH') ||
        header.label.includes('EPASS') ||
        header.label.includes('Trả trước') ||
        header.label.includes('Thu tại bốt')
      ) {
        const numValue = Number(value) || 0
        value = formatCurrency(numValue)
      }

      csvRow[header.label] = value || ''
    })

    return csvRow
  })
}

/**
 * RIÊNG CHO REVENUE SUMMARY: Download Excel với header 2 tầng
 */
export function downloadRevenueSummaryExcelFile(
  data: Array<any>,
  headers: Array<RevenueSummaryExportHeader>,
  filename: string,
  reportInfo?: ExportReportInfo,
): void {
  try {
    // Kiểm tra xem có header 2 tầng không
    const hasGroupHeaders = headers.some((h) => h.isGroupHeader)

    // Tạo rows array
    const rows: Array<Array<any>> = []

    // Row 1: Title với khoảng thời gian (nếu có)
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

    // Row 2: Ngày xuất báo cáo
    const exportDate = reportInfo?.exportedAt
      ? formatDateTime(reportInfo.exportedAt)
      : formatDateTime(new Date().toISOString())
    rows.push([`Ngày xuất báo cáo: ${exportDate}`])

    // Row 3: Empty row
    rows.push([])

    if (hasGroupHeaders) {
      // Tạo header 2 tầng cho Revenue Summary
      const mainHeaders: Array<string> = []
      const subHeaders: Array<string> = []

      headers.forEach((header) => {
        if (header.isGroupHeader && header.subHeaders) {
          // Thêm group header (sẽ được merge)
          mainHeaders.push(header.label)
          // Thêm 3 empty cells để merge
          for (let i = 0; i < header.subHeaders.length - 1; i++) {
            mainHeaders.push('')
          }

          // Thêm sub headers
          header.subHeaders.forEach((subHeader) => {
            subHeaders.push(subHeader.label)
          })
        } else {
          // Header thông thường (rowspan 2)
          mainHeaders.push(header.label)
          subHeaders.push('')
        }
      })

      // Row 4: Main headers
      rows.push(mainHeaders)
      // Row 5: Sub headers
      rows.push(subHeaders)
    } else {
      // Header thông thường (1 tầng)
      const excelHeaders = headers.map((h) => h.label)
      rows.push(excelHeaders)
    }

    // Data rows
    data.forEach((row) => {
      const excelRow: Array<string> = []

      headers.forEach((header) => {
        if (header.isGroupHeader && header.subHeaders) {
          // Xử lý group header với sub headers
          header.subHeaders.forEach((subHeader) => {
            const value = row[subHeader.key] || ''
            excelRow.push(value)
          })
        } else {
          // Header thông thường
          const value = row[header.key] || ''
          excelRow.push(value)
        }
      })

      rows.push(excelRow)
    })

    // Tạo worksheet
    const worksheet = XLSX.utils.aoa_to_sheet(rows)

    if (hasGroupHeaders) {
      // Thêm merge ranges cho header 2 tầng
      const merges: Array<any> = []
      let colIndex = 0

      headers.forEach((header) => {
        if (header.isGroupHeader && header.subHeaders) {
          // Merge cells cho group header
          const startCol = colIndex
          const endCol = colIndex + header.subHeaders.length - 1

          merges.push({
            s: { r: 3, c: startCol }, // Row 4 (0-indexed)
            e: { r: 3, c: endCol },
          })

          colIndex += header.subHeaders.length
        } else {
          // Merge cells cho header thông thường (rowspan 2)
          merges.push({
            s: { r: 3, c: colIndex }, // Row 4 (0-indexed)
            e: { r: 4, c: colIndex }, // Row 5 (0-indexed)
          })

          colIndex++
        }
      })

      // Áp dụng merge ranges
      worksheet['!merges'] = merges
    }

    // Tạo workbook
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Báo cáo')

    // Tạo file Excel và download
    XLSX.writeFile(workbook, filename, {
      bookType: 'xlsx',
      type: 'binary',
    })
  } catch (error) {
    console.error('Download Excel file error:', error)
    throw new Error('Có lỗi xảy ra khi tải file Excel')
  }
}

/**
 * Download Excel file (.xlsx) - LOGIC CŨ cho tất cả exports khác
 * Cấu trúc Excel: Title Row -> Export Date Row -> Headers -> Data
 */
export function downloadExcelFile(
  data: Array<any>,
  headers: Array<ExportHeader>,
  filename: string,
  reportInfo?: ExportReportInfo,
): void {
  try {
    // Tạo headers
    const excelHeaders = headers.map((h) => h.label)

    // Tạo rows array
    const rows: Array<Array<any>> = []

    // Row 1: Title với khoảng thời gian (nếu có)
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

    // Row 2: Ngày xuất báo cáo
    const exportDate = reportInfo?.exportedAt
      ? formatDateTime(reportInfo.exportedAt)
      : formatDateTime(new Date().toISOString())
    rows.push([`Ngày xuất báo cáo: ${exportDate}`])

    // Row 3: Empty row
    rows.push([])

    // Row 4: Headers
    rows.push(excelHeaders)

    // Row 5+: Data rows
    data.forEach((row) => {
      const excelRow = excelHeaders.map((headerLabel) => {
        const value = row[headerLabel] || ''
        return value
      })
      rows.push(excelRow)
    })

    // Tạo worksheet
    const worksheet = XLSX.utils.aoa_to_sheet(rows)

    // Tạo workbook
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Báo cáo')

    // Tạo file Excel và download
    XLSX.writeFile(workbook, filename, {
      bookType: 'xlsx',
      type: 'binary',
    })
  } catch (error) {
    console.error('Download Excel file error:', error)
    throw new Error('Có lỗi xảy ra khi tải file Excel')
  }
}

/**
 * Alias cho backward compatibility
 * @deprecated Sử dụng downloadExcelFile thay thế
 */
export const downloadCSVFile = downloadExcelFile
