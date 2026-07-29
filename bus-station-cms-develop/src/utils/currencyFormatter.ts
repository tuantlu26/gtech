import React from 'react'

/**
 * Utility functions để format giá tiền VNĐ
 */

/**
 * Format số thành chuỗi có dấu chấm phân cách hàng nghìn
 * @param value - Giá trị số cần format
 * @returns Chuỗi đã được format với dấu chấm
 * @example formatPrice(50000) => "50.000"
 */
export const formatPrice = (value: number | string): string => {
  if (!value && value !== 0) return ''

  const numValue = typeof value === 'string' ? parseFloat(value) : value
  if (isNaN(numValue)) return ''

  return numValue.toLocaleString('vi-VN')
}

/**
 * Format số thành chuỗi tiền tệ VNĐ đầy đủ
 * @param value - Giá trị số cần format
 * @returns Chuỗi tiền tệ VNĐ với đơn vị đ
 * @example formatCurrency(50000) => "50.000đ"
 */
export const formatCurrency = (value: number | string): string => {
  const formatted = formatPrice(value)
  return formatted ? `${formatted}đ` : ''
}

/**
 * Loại bỏ dấu chấm và chuyển về số
 * @param value - Chuỗi có dấu chấm
 * @returns Số nguyên
 * @example parsePrice("50.000") => 50000
 */
export const parsePrice = (value: string): number => {
  if (!value) return 0
  const cleanValue = value.replace(/\./g, '')
  const numValue = parseInt(cleanValue)
  return isNaN(numValue) ? 0 : numValue
}

/**
 * Format input value khi user nhập liệu
 * Tự động thêm dấu chấm sau mỗi 3 số
 * @param value - Giá trị input
 * @returns Chuỗi đã format để hiển thị trong input
 */
export const formatInputPrice = (value: string): string => {
  // Loại bỏ tất cả ký tự không phải số
  const numericValue = value.replace(/[^\d]/g, '')

  if (!numericValue) return ''

  const number = parseInt(numericValue)
  return formatPrice(number)
}

/**
 * Hook để xử lý input giá tiền với format tự động
 * @param initialValue - Giá trị ban đầu
 * @returns Object chứa displayValue, numericValue và handler
 */
export const usePriceInput = (initialValue: number = 0) => {
  const [displayValue, setDisplayValue] = React.useState<string>(
    formatPrice(initialValue),
  )
  const [numericValue, setNumericValue] = React.useState<number>(initialValue)

  const handleInputChange = (value: string) => {
    const formatted = formatInputPrice(value)
    const numeric = parsePrice(formatted)

    setDisplayValue(formatted)
    setNumericValue(numeric)
  }

  const setValue = (value: number) => {
    setDisplayValue(formatPrice(value))
    setNumericValue(value)
  }

  return {
    displayValue,
    numericValue,
    handleInputChange,
    setValue,
  }
}
