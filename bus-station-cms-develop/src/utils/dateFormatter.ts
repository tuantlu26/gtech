// Utility functions cho format ngày tháng
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'

/**
 * Chuyển đổi UTC time string sang local Date object
 * @param utcString - Chuỗi UTC time (ISO format)
 * @returns Date object đã convert sang local timezone
 */
export function convertUtcToLocal(utcString: string): Date {
  if (!utcString) return new Date()

  try {
    // Kiểm tra xem string đã có timezone indicator chưa
    // Các format có timezone: 'Z', '+HH:mm', '-HH:mm'
    const hasTimezone =
      utcString.includes('Z') ||
      /[+-]\d{2}:\d{2}$/.test(utcString) ||
      /[+-]\d{4}$/.test(utcString)

    // Nếu chưa có timezone indicator, thêm 'Z' để parse như UTC
    const utcStr = hasTimezone ? utcString : `${utcString}Z`

    return new Date(utcStr)
  } catch {
    return new Date()
  }
}

/**
 * Chuyển đổi local time sang UTC time string
 * @param localDateString - Chuỗi local time (ISO format)
 * @returns Chuỗi UTC time
 */
export function convertLocalToUtc(localDateString: string): string {
  if (!localDateString) return ''

  try {
    const localDate = new Date(localDateString)
    if (isNaN(localDate.getTime())) return localDateString

    // Trả về UTC string
    return localDate.toISOString()
  } catch {
    return localDateString
  }
}

/**
 * Format date với pattern và timezone conversion
 * @param dateString - Chuỗi UTC time
 * @param pattern - Pattern format (ví dụ: 'dd/MM/yy', 'HH:mm')
 * @returns Chuỗi đã format theo local timezone
 */
export function formatDateWithTimezone(
  dateString: string,
  pattern: string,
): string {
  if (!dateString) return '-'

  try {
    const localDate = convertUtcToLocal(dateString)
    return format(localDate, pattern, { locale: vi })
  } catch {
    return '-'
  }
}

/**
 * Format date theo pattern ngắn (dd/MM/yy)
 * @param dateString - Chuỗi UTC time
 * @returns Chuỗi ngày đã format
 */
export function formatDateShort(dateString: string): string {
  return formatDateWithTimezone(dateString, 'dd/MM/yy')
}

/**
 * Format time theo pattern (HH:mm)
 * @param dateString - Chuỗi UTC time
 * @returns Chuỗi giờ đã format
 */
export function formatTime(
  dateString: string,
  _format: string = 'HH:mm:ss',
): string {
  return formatDateWithTimezone(dateString, _format)
}

/**
 * Format datetime đầy đủ (dd/MM/yyyy HH:mm)
 * @param dateString - Chuỗi UTC time
 * @returns Chuỗi datetime đã format
 */
export function formatDateTime(dateString: string): string {
  return formatDateWithTimezone(dateString, 'dd/MM/yyyy HH:mm:ss')
}

/**
 * Format datetime với giây (dd/MM/yyyy HH:mm:ss)
 * @param dateString - Chuỗi UTC time
 * @returns Chuỗi datetime đã format
 */
export function formatDateTimeWithSeconds(dateString: string): string {
  return formatDateWithTimezone(dateString, 'dd/MM/yyyy HH:mm:ss')
}

/**
 * Format ngày trong tuần từ số sang tiếng Việt
 * @param dayOfWeek - Số ngày trong tuần (0 = Chủ nhật, 1 = Thứ 2, ..., 6 = Thứ 7)
 * @returns Tên ngày trong tuần bằng tiếng Việt
 */
export function formatDayOfWeek(dayOfWeek: number): string {
  const dayMap: Record<number, string> = {
    0: 'Chủ nhật',
    1: 'Thứ 2',
    2: 'Thứ 3',
    3: 'Thứ 4',
    4: 'Thứ 5',
    5: 'Thứ 6',
    6: 'Thứ 7',
  }

  return dayMap[dayOfWeek] || `Thứ ${dayOfWeek}`
}

/**
 * Format mảng ngày trong tuần thành chuỗi
 * @param daysOfWeek - Mảng số ngày trong tuần
 * @returns Chuỗi các ngày cách nhau bởi dấu phẩy
 */
export function formatMultipleDaysOfWeek(daysOfWeek: Array<number>): string {
  if (daysOfWeek.length === 0) return ''

  // Sắp xếp ngày theo thứ tự
  const sortedDays = [...daysOfWeek].sort((a, b) => {
    // Đặt chủ nhật (0) ở cuối
    const aVal = a === 0 ? 7 : a
    const bVal = b === 0 ? 7 : b
    return aVal - bVal
  })

  return sortedDays.map((day) => formatDayOfWeek(day)).join(', ')
}

/**
 * Format mảng ngày trong tuần thành chuỗi ngắn gọn (hiển thị tối đa 2 ngày, còn lại hiển thị "...")
 * @param daysOfWeek - Mảng số ngày trong tuần
 * @param maxDisplay - Số ngày tối đa hiển thị (mặc định là 2)
 * @returns Chuỗi ngắn gọn các ngày
 */
export function formatDaysOfWeekShort(
  daysOfWeek: Array<number>,
  maxDisplay: number = 2,
): string {
  if (daysOfWeek.length === 0) return ''

  // Sắp xếp ngày theo thứ tự
  const sortedDays = [...daysOfWeek].sort((a, b) => {
    // Đặt chủ nhật (0) ở cuối
    const aVal = a === 0 ? 7 : a
    const bVal = b === 0 ? 7 : b
    return aVal - bVal
  })

  if (sortedDays.length <= maxDisplay) {
    return sortedDays.map((day) => formatDayOfWeek(day)).join(', ')
  }

  const displayedDays = sortedDays
    .slice(0, maxDisplay)
    .map((day) => formatDayOfWeek(day))
  return `${displayedDays.join(', ')}...`
}

/**
 * Format mảng ngày trong tuần với hỗ trợ hiển thị "Cả tuần"
 * @param daysOfWeek - Mảng số ngày trong tuần
 * @param maxDisplay - Số ngày tối đa hiển thị trước khi hiển thị "..." (mặc định là 2)
 * @returns Chuỗi hiển thị ngày, "Cả tuần" nếu đủ 7 ngày
 */
export function formatDaysOfWeekWithFullWeek(
  daysOfWeek: Array<number>,
  maxDisplay: number = 2,
): string {
  if (daysOfWeek.length === 0) return ''

  // Kiểm tra xem có đủ 7 ngày không (cả tuần)
  const allDays = [0, 1, 2, 3, 4, 5, 6]
  const isFullWeek =
    daysOfWeek.length === 7 && allDays.every((day) => daysOfWeek.includes(day))

  if (isFullWeek) {
    return 'Cả tuần'
  }

  // Nếu không phải cả tuần, sử dụng logic hiển thị ngắn gọn
  return formatDaysOfWeekShort(daysOfWeek, maxDisplay)
}

/**
 * Chuyển đổi số phút thành dạng "X giờ Y phút"
 * @param minutes - Số phút cần chuyển đổi
 * @returns Chuỗi định dạng "X giờ Y phút" hoặc "Y phút" nếu dưới 1 giờ
 */
export const formatDurationMinutes = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} phút`
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (remainingMinutes === 0) {
    return `${hours} giờ`
  }

  return `${hours} giờ ${remainingMinutes} phút`
}

/**
 * Format ngày thành chuỗi theo định dạng dd/mm/yyyy
 * @param dateString - Chuỗi ngày tháng (ISO format hoặc Date string)
 * @returns Chuỗi ngày tháng đã format
 */
export const formatDate = (dateString: string): string => {
  if (!dateString) return ''

  try {
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return dateString

    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear()

    return `${day}/${month}/${year}`
  } catch {
    return dateString
  }
}
