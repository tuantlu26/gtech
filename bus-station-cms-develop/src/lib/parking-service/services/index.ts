// Export tất cả services cho parking system
// Export instance của AlarmService
import { AlarmService } from './alarm.service'

export { BaseParkingService } from './base-parking.service'
export { ParkingAuthService } from './auth.service'
export { DeviceService } from './device.service'
export { CustomerService, customerService } from './customer.service'
export { AccessKeyService } from './access-key.service'
export { EntryExitService } from './entry-exit.service'
export { TransactionService } from './transaction.service'
export { LaneService, laneService } from './lane.service'
export { VehicleService, vehicleService } from './vehicle.service'
export { AlarmService } from './alarm.service'
export {
  VoucherUsageService,
  voucherUsageService,
} from './voucher-usage.service'
export { VoucherReportService } from './voucher-report.service'
export { VoucherService, voucherService } from './voucher.service'
export const alarmService = AlarmService.getInstance()
