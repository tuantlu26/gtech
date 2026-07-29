import React from 'react'
import type { VehicleStatsData } from './VehicleStats'

interface VehicleDashboardProps {
  data: VehicleStatsData
  onFilterByVehicleType?: (vehicleType: 'CAR' | 'MOTORBIKE' | 'BIKE') => void
  onFilterExpiring?: () => void
  onFilterExpired?: () => void
  onFilterInactive?: () => void
}

/**
 * Component dashboard hiển thị thống kê phương tiện theo thiết kế UI
 * Layout: Card lớn bên trái + Progress bars giữa + List thông tin bên phải
 * Thiết kế dựa trên yêu cầu UI của khách hàng
 */
export const VehicleDashboard: React.FC<VehicleDashboardProps> = React.memo(
  ({
    data,
    onFilterByVehicleType,
    onFilterExpiring,
    onFilterExpired,
    onFilterInactive,
  }) => {
    // Tính toán phần trăm cho progress bars để hiển thị tỷ lệ từng loại xe
    const carPercentage =
      data.totalVehicles > 0 ? (data.carCount / data.totalVehicles) * 100 : 0
    const motorbikePercentage =
      data.totalVehicles > 0
        ? (data.motorbikeCount / data.totalVehicles) * 100
        : 0
    const bicyclePercentage =
      data.totalVehicles > 0
        ? (data.bicycleCount / data.totalVehicles) * 100
        : 0

    return (
      <div className="flex flex-col lg:flex-row gap-6 p-3 border rounded-lg shadow">
        {/* Card lớn bên trái - Hiển thị tổng số phương tiện */}
        <div className="min-h-full bg-blue-900 rounded-lg w-full space-y-2 text-[#cde9fd] p-4">
          <p className="text-sm font-bold ">Tổng số phương tiện tìm thấy</p>
          <p className="text-3xl font-bold">{data.totalVehicles}</p>
        </div>

        {/* Progress bars giữa - Hiển thị tỷ lệ từng loại xe */}
        <div className="flex flex-col justify-center space-y-6 w-full pr-6 border-r border-dashed">
          {/* Thống kê Ô tô */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-bold text-gray-600">
              <p
                className="hover:underline cursor-pointer"
                onClick={() => onFilterByVehicleType?.('CAR')}
              >
                Ô tô
              </p>
              <p>{data.carCount} xe</p>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${carPercentage}%` }}
              />
            </div>
          </div>

          {/* Thống kê Xe máy */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-bold text-gray-600">
              <p
                className="hover:underline cursor-pointer"
                onClick={() => onFilterByVehicleType?.('MOTORBIKE')}
              >
                Xe máy
              </p>
              <span className="text-sm font-medium text-gray-900">
                {data.motorbikeCount} xe
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-teal-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${motorbikePercentage}%` }}
              />
            </div>
          </div>

          {/* Thống kê Xe đạp */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-bold text-gray-600">
              <p
                className="hover:underline cursor-pointer"
                onClick={() => onFilterByVehicleType?.('BIKE')}
              >
                Xe đạp
              </p>
              <p>{data.bicycleCount} xe</p>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-[#00b8d9] h-2 rounded-full transition-all duration-300"
                style={{ width: `${bicyclePercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* List thông tin bên phải - Hiển thị các chức năng liên quan */}
        <div className="space-y-2 w-full">
          <div className="flex gap-x-2">
            <div className="w-2 h-5 bg-orange-500 rounded-full" />
            <p
              className="text-sm font-bold text-gray-600 hover:underline cursor-pointer"
              onClick={() => onFilterExpiring?.()}
            >
              Tìm kiếm danh sách phương tiện sắp hết hạn (Dưới 7 ngày)
            </p>
          </div>
          <div className="flex gap-x-2">
            <div className="w-2 h-5 bg-teal-500 rounded-full" />
            <p
              className="text-sm font-bold text-gray-600 hover:underline cursor-pointer"
              onClick={() => onFilterExpired?.()}
            >
              Tìm kiếm danh sách phương tiện đã hết hạn
            </p>
          </div>
          <div className="flex gap-x-2">
            <div className="w-2 h-5 bg-[#00b8d9] rounded-full" />
            <p
              className="text-sm font-bold text-gray-600 hover:underline cursor-pointer"
              onClick={() => onFilterInactive?.()}
            >
              Danh sách phương tiện chưa hoạt động (Ngày hoạt động {'>'} Hiện
              tại)
            </p>
          </div>
        </div>
      </div>
    )
  },
)

VehicleDashboard.displayName = 'VehicleDashboard'
