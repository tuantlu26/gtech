/**
 * Constants cho các mã lỗi và message tương ứng từ Parking API
 * Tổ chức theo loại lỗi để dễ dàng mở rộng và tái sử dụng
 */

// Mã lỗi validation chung
export const VALIDATION_ERROR_CODES = {
  FIELD_DUPLICATED: 'ERROR.ENTITY.VALIDATION.FIELD_DUPLICATED',
  FIELD_REQUIRED: 'ERROR.ENTITY.VALIDATION.FIELD_REQUIRED',
  FIELD_INVALID: 'ERROR.ENTITY.VALIDATION.FIELD_INVALID',
} as const

// Message lỗi theo field name cho Identity Groups
export const IDENTITY_GROUP_FIELD_ERRORS = {
  Name: {
    [VALIDATION_ERROR_CODES.FIELD_DUPLICATED]:
      'Tên nhóm định danh bị trùng lặp!',
    [VALIDATION_ERROR_CODES.FIELD_REQUIRED]: 'Tên nhóm định danh là bắt buộc!',
    [VALIDATION_ERROR_CODES.FIELD_INVALID]: 'Tên nhóm định danh không hợp lệ!',
  },
  Code: {
    [VALIDATION_ERROR_CODES.FIELD_DUPLICATED]:
      'Mã nhóm định danh bị trùng lặp!',
    [VALIDATION_ERROR_CODES.FIELD_REQUIRED]: 'Mã nhóm định danh là bắt buộc!',
    [VALIDATION_ERROR_CODES.FIELD_INVALID]: 'Mã nhóm định danh không hợp lệ!',
  },
  VehicleType: {
    [VALIDATION_ERROR_CODES.FIELD_REQUIRED]: 'Loại phương tiện là bắt buộc!',
    [VALIDATION_ERROR_CODES.FIELD_INVALID]: 'Loại phương tiện không hợp lệ!',
  },
  Type: {
    [VALIDATION_ERROR_CODES.FIELD_REQUIRED]: 'Loại nhóm định danh là bắt buộc!',
    [VALIDATION_ERROR_CODES.FIELD_INVALID]: 'Loại nhóm định danh không hợp lệ!',
  },
} as const

// Message lỗi chung cho các field không được định nghĩa cụ thể
export const GENERIC_FIELD_ERRORS = {
  [VALIDATION_ERROR_CODES.FIELD_DUPLICATED]: 'Trường {fieldName} bị trùng lặp!',
  [VALIDATION_ERROR_CODES.FIELD_REQUIRED]: 'Trường {fieldName} là bắt buộc!',
  [VALIDATION_ERROR_CODES.FIELD_INVALID]: 'Trường {fieldName} không hợp lệ!',
} as const

// Có thể mở rộng thêm cho các entity khác
export const ACCESS_KEY_FIELD_ERRORS = {
  PlateNumber: {
    [VALIDATION_ERROR_CODES.FIELD_DUPLICATED]: 'Biển số xe bị trùng lặp!',
    [VALIDATION_ERROR_CODES.FIELD_REQUIRED]: 'Biển số xe là bắt buộc!',
    [VALIDATION_ERROR_CODES.FIELD_INVALID]: 'Biển số xe không hợp lệ!',
  },
  // Thêm các field khác của Access Key...
} as const

// Mã lỗi hệ thống khác
export const SYSTEM_ERROR_CODES = {
  UNAUTHORIZED: 'ERROR.UNAUTHORIZED',
  FORBIDDEN: 'ERROR.FORBIDDEN',
  NOT_FOUND: 'ERROR.NOT_FOUND',
  INTERNAL_SERVER_ERROR: 'ERROR.INTERNAL_SERVER_ERROR',
} as const

// Message lỗi hệ thống
export const SYSTEM_ERROR_MESSAGES = {
  [SYSTEM_ERROR_CODES.UNAUTHORIZED]: 'Không có quyền truy cập!',
  [SYSTEM_ERROR_CODES.FORBIDDEN]: 'Bạn không có quyền thực hiện hành động này!',
  [SYSTEM_ERROR_CODES.NOT_FOUND]: 'Không tìm thấy dữ liệu!',
  [SYSTEM_ERROR_CODES.INTERNAL_SERVER_ERROR]:
    'Lỗi hệ thống, vui lòng thử lại sau!',
} as const

/**
 * Utility function để lấy message lỗi cho field validation
 * @param fieldName - Tên field
 * @param errorCode - Mã lỗi
 * @param entityType - Loại entity (identity-group, access-key, etc.)
 * @returns Message lỗi tương ứng
 */
export function getFieldErrorMessage(
  fieldName: string,
  errorCode: string,
  entityType: 'identity-group' | 'access-key' = 'identity-group',
): string {
  // Chọn field errors theo entity type
  const fieldErrors =
    entityType === 'identity-group'
      ? IDENTITY_GROUP_FIELD_ERRORS
      : ACCESS_KEY_FIELD_ERRORS

  // Tìm message cụ thể cho field
  const fieldSpecificError = (fieldErrors as any)[fieldName]
  if (fieldSpecificError && fieldSpecificError[errorCode]) {
    return fieldSpecificError[errorCode]
  }

  // Fallback về generic message
  const genericMessage = (GENERIC_FIELD_ERRORS as any)[errorCode]
  if (genericMessage) {
    return genericMessage.replace('{fieldName}', fieldName)
  }

  // Fallback cuối cùng
  return `Lỗi validation: ${fieldName} - ${errorCode}`
}

/**
 * Utility function để lấy message lỗi hệ thống
 * @param errorCode - Mã lỗi hệ thống
 * @returns Message lỗi tương ứng
 */
export function getSystemErrorMessage(errorCode: string): string {
  return (SYSTEM_ERROR_MESSAGES as any)[errorCode] || errorCode
}
