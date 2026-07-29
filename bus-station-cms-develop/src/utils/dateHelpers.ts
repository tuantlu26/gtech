/**
 * 🕐 DATE FORMATTING UTILITIES
 *
 * ⚠️ QUAN TRỌNG: Sử dụng các functions này thay vì date.toISOString()
 * để tránh lỗi timezone trong ứng dụng.
 *
 * date.toISOString() trả về UTC time → sai timezone
 * formatLocalDateTime() trả về local time → đúng timezone
 *
 * 📦 MIGRATION GUIDE:
 * - date.toISOString() → formatLocalDateTime(date)
 * - date.toISOString().slice(0, 19).replace('T', ' ') → formatLocalISOString(date)
 */

/**
 * Format date theo local time thay vì UTC
 * Sử dụng thay thế cho date.toISOString() khi cần local time
 * @param date - Date object cần format
 * @returns String format: yyyy-MM-ddTHH:mm:ss
 * @example
 * const now = new Date()
 * formatLocalDateTime(now) // "2025-01-11T14:30:00"
 * // Thay vì: now.toISOString() // "2025-01-11T07:30:00.000Z" (UTC)
 */
export function formatLocalDateTime(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`
}

/**
 * Format date theo local time cho API (thay thế toISOString())
 * @param date - Date object cần format
 * @returns String format: yyyy-MM-dd HH:mm:ss
 * @example
 * const now = new Date()
 * formatLocalISOString(now) // "2025-01-11 14:30:00"
 * // Thay vì: now.toISOString() // "2025-01-11T07:30:00.000Z" (UTC)
 */
export function formatLocalISOString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

/**
 * Tạo default date range giống RevenueSummaryService.createDefaultDateRange()
 * Từ hôm nay 00:00:00 đến hôm nay 23:59:59
 */
export function createDefaultDateRange(): { fromDate: string; toDate: string } {
  // Tạo date range từ đầu ngày hôm nay đến cuối ngày hôm nay
  const fromDate = new Date()
  fromDate.setHours(0, 0, 0, 0)

  const toDate = new Date()
  toDate.setHours(23, 59, 59, 999)

  return {
    fromDate: formatLocalDateTime(fromDate),
    toDate: formatLocalDateTime(toDate),
  }
}
