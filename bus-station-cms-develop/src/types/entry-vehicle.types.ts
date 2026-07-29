// Types cho trang quản lý xe đang gửi
export interface EntryVehicle {
  id: string
  licensePlate: string // Biển số
  identity: string // Định danh
  identityGroup: string // Nhóm định danh
  customer: string // Khách hàng
  creator: string // Người tạo
  prepaid: boolean // Trả trước
  entryLane: number // Làn vào
  entryTime: string // Giờ vào (ISO string)
  note?: string // Ghi chú
}

// Filter options cho trang xe đang gửi
export interface EntryVehicleFilters {
  keyword?: string // Từ khóa tìm kiếm
  lane?: string // Làn
  creator?: string // Người tạo
  customerGroup?: string // Nhóm khách hàng
  entryDate?: string // Ngày gửi vào
  identityGroup?: string // Nhóm định danh
  vehicleType?: string // Loại phương tiện
  event?: string // Sự kiện
}

// Enum cho loại phương tiện
export enum VehicleType {
  CAR = 'car',
  MOTORCYCLE = 'motorcycle',
  BICYCLE = 'bicycle',
}

// Enum cho trạng thái thanh toán
export enum PaymentStatus {
  PREPAID = 'prepaid',
  POSTPAID = 'postpaid',
}
