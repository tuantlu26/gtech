/**
 * Các enum dùng chung trong hệ thống
 */

// Enum cho loại phương tiện
export enum VehicleType {
  CAR = '0', // Ô tô
  MOTORBIKE = '1', // Xe máy
  BICYCLE = '2', // Xe đạp
}

// Enum cho loại lần (entry/exit)
export enum EntryType {
  ENTRY = 'entry', // Lần vào
  EXIT = 'exit', // Lần ra
}

// Enum cho trạng thái access key
export enum AccessKeyStatus {
  INACTIVE = 0, // Không hoạt động
  ACTIVE = 1, // Hoạt động
}

// Enum cho loại access key
export enum AccessKeyType {
  VEHICLE = 0, // Xe
  CARD = 1, // Thẻ
}

// Các label hiển thị cho VehicleType
export const VehicleTypeLabels = {
  [VehicleType.CAR]: 'Ô tô',
  [VehicleType.MOTORBIKE]: 'Xe máy',
  [VehicleType.BICYCLE]: 'Xe đạp',
} as const

// Các label hiển thị cho EntryType
export const EntryTypeLabels = {
  [EntryType.ENTRY]: 'Lần vào',
  [EntryType.EXIT]: 'Lần ra',
} as const

// Các label hiển thị cho AccessKeyStatus
export const AccessKeyStatusLabels = {
  [AccessKeyStatus.INACTIVE]: 'Không hoạt động',
  [AccessKeyStatus.ACTIVE]: 'Hoạt động',
} as const

// Các label hiển thị cho AccessKeyType
export const AccessKeyTypeLabels = {
  [AccessKeyType.VEHICLE]: 'Xe',
  [AccessKeyType.CARD]: 'Thẻ',
} as const
