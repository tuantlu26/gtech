import type { EntryVehicle } from '@/types/entry-vehicle.types'
import { VehicleType } from '@/types/entry-vehicle.types'

// Local interface for parking statistics in mock
interface ParkingStatistics {
  totalParking: number
  totalEntry: number
  totalExit: number
  currentInside: number
}

// Mock data cho thống kê bãi đỗ xe
export const mockParkingStatistics: ParkingStatistics = {
  totalParking: 5,
  totalEntry: 10,
  totalExit: 5,
  currentInside: 5,
}

// Mock data cho danh sách xe đang gửi
export const mockEntryVehicles: Array<EntryVehicle> = [
  {
    id: '1',
    licensePlate: '30A-12345',
    identity: 'ID001',
    identityGroup: 'Khách hàng VIP',
    customer: 'Nguyễn Văn A',
    creator: 'Thu Lan',
    prepaid: true,
    entryLane: 1,
    entryTime: '2024-01-15T08:30:00.000Z',
    note: 'Khách hàng thường xuyên',
  },
  {
    id: '2',
    licensePlate: '29B-67890',
    identity: 'ID002',
    identityGroup: 'Khách hàng thường',
    customer: 'Trần Thị B',
    creator: 'Minh Tuấn',
    prepaid: false,
    entryLane: 2,
    entryTime: '2024-01-15T09:15:00.000Z',
    note: '',
  },
  {
    id: '3',
    licensePlate: '30C-11111',
    identity: 'ID003',
    identityGroup: 'Nhân viên',
    customer: 'Lê Văn C',
    creator: 'Thu Lan',
    prepaid: true,
    entryLane: 1,
    entryTime: '2024-01-15T10:00:00.000Z',
    note: 'Nhân viên công ty',
  },
  {
    id: '4',
    licensePlate: '29D-22222',
    identity: 'ID004',
    identityGroup: 'Khách hàng thường',
    customer: 'Phạm Thị D',
    creator: 'Văn Hùng',
    prepaid: false,
    entryLane: 1,
    entryTime: '2024-01-15T11:30:00.000Z',
    note: 'Lần đầu sử dụng dịch vụ',
  },
  {
    id: '5',
    licensePlate: '30E-33333',
    identity: 'ID005',
    identityGroup: 'Khách hàng VIP',
    customer: 'Hoàng Văn E',
    creator: 'Thu Lan',
    prepaid: true,
    entryLane: 3,
    entryTime: '2024-01-15T14:20:00.000Z',
    note: 'Khách hàng ưu tiên',
  },
]

// Mock data cho các options filter
export const mockFilterOptions = {
  creators: [
    { value: 'thu-lan', label: 'Thu Lan' },
    { value: 'minh-tuan', label: 'Minh Tuấn' },
    { value: 'van-hung', label: 'Văn Hùng' },
  ],
  customerGroups: [
    { value: 'vip', label: 'Khách hàng VIP' },
    { value: 'regular', label: 'Khách hàng thường' },
    { value: 'employee', label: 'Nhân viên' },
  ],
  identityGroups: [
    { value: 'vip', label: 'Khách hàng VIP' },
    { value: 'regular', label: 'Khách hàng thường' },
    { value: 'employee', label: 'Nhân viên' },
  ],
  vehicleTypes: [
    { value: VehicleType.CAR, label: 'Ô tô' },
    { value: VehicleType.MOTORCYCLE, label: 'Xe máy' },
    { value: VehicleType.BICYCLE, label: 'Xe đạp' },
  ],
  events: [
    { value: 'entry', label: 'Vào bãi' },
    { value: 'exit', label: 'Ra bãi' },
    { value: 'violation', label: 'Vi phạm' },
  ],
}
