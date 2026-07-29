import { useQuery } from '@tanstack/react-query'
import type { VehicleStatsData } from '@/components/vehicles/VehicleStats'
import { vehicleService } from '@/lib/parking-service/services/vehicle.service'

/**
 * Hook lấy thống kê phương tiện theo loại
 * Kết hợp data từ nhiều API call để tạo thống kê tổng hợp
 */
export function useVehicleStats() {
  return useQuery({
    queryKey: ['vehicle-stats'],
    queryFn: async (): Promise<VehicleStatsData> => {
      // Lấy dữ liệu từ các API call song song
      const [allVehicles, carVehicles, motorbikeVehicles, bicycleVehicles] =
        await Promise.all([
          vehicleService.getVehicles({ pageIndex: 0, pageSize: 1 }), // Chỉ lấy totalCount
          vehicleService.getVehiclesByType('CAR', {
            pageIndex: 0,
            pageSize: 1,
          }),
          vehicleService.getVehiclesByType('MOTORBIKE', {
            pageIndex: 0,
            pageSize: 1,
          }),
          vehicleService.getVehiclesByType('BIKE', {
            pageIndex: 0,
            pageSize: 1,
          }),
        ])

      // Tạo object thống kê
      const stats: VehicleStatsData = {
        totalVehicles: allVehicles.totalCount || 0,
        carCount: carVehicles.totalCount || 0,
        motorbikeCount: motorbikeVehicles.totalCount || 0,
        bicycleCount: bicycleVehicles.totalCount || 0,
        expiringCount: 0, // TODO: Implement khi có API cho expiring vehicles
        expiredCount: 0, // TODO: Implement khi có API cho expired vehicles
        inactiveCount: 0, // TODO: Implement khi có API cho inactive vehicles
      }

      return stats
    },
    staleTime: 2 * 60 * 1000, // 2 phút
    refetchInterval: 5 * 60 * 1000, // Auto refetch mỗi 5 phút
  })
}
