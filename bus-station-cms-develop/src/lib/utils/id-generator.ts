/**
 * Tạo ID ngẫu nhiên với prefix và độ dài cho trước
 * @param prefix - Tiền tố của ID (mặc định: 'id')
 * @param length - Độ dài phần số của ID (mặc định: 8)
 * @returns ID dạng string, ví dụ: id_12345678
 */
export function generateId(prefix: string = 'id', length: number = 8): string {
  // Tạo chuỗi số ngẫu nhiên với độ dài cho trước
  const randomNum = Array.from(
    { length },
    () => Math.floor(Math.random() * 10), // Số ngẫu nhiên từ 0-9
  ).join('')

  // Kết hợp prefix và số ngẫu nhiên
  return `${prefix}_${randomNum}`
}

/**
 * Tạo ID ngẫu nhiên cho phòng ban
 * @returns ID dạng string, ví dụ: dept_12345678
 */
export function generateDepartmentId(): string {
  return generateId('dept', 8)
}

/**
 * Tạo ID ngẫu nhiên cho nhân viên
 * @returns ID dạng string, ví dụ: emp_12345678
 */
export function generateEmployeeId(): string {
  return generateId('emp', 8)
}

/**
 * Tạo mã nhân viên theo format
 * @param prefix - Tiền tố của mã (mặc định: 'NV')
 * @param length - Độ dài phần số của mã (mặc định: 4)
 * @returns Mã nhân viên, ví dụ: NV0001
 */
export function generateEmployeeCode(
  prefix: string = 'NV',
  length: number = 4,
): string {
  const num = Math.floor(Math.random() * Math.pow(10, length))
  return `${prefix}${num.toString().padStart(length, '0')}`
}
