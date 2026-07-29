import React from 'react'
import { Bike, Car, NotepadTextIcon } from 'lucide-react'
import { IconMotorcycle } from '../ui/icons'
import { Card, CardContent } from '@/components/ui/card'

// Local interface for parking statistics
interface ParkingStatistics {
  totalParking: number // Tổng số xe đang gửi
  totalEntry: number // Tổng số xe vào
  totalExit: number // Tổng số xe ra
  currentInside: number // Số xe hiện tại trong bãi
  carCount?: number // Số lượng ô tô
  motorbikeCount?: number // Số lượng xe máy
  bicycleCount?: number // Số lượng xe đạp
}

// Interface cho vehicle type filter
interface VehicleTypeFilter {
  queryType: 'TEXT'
  operation: 'eq'
  queryKey: 'accessKey.collection.vehicleType'
  queryValue: string
}

interface ParkingStatsCardsProps {
  stats: ParkingStatistics
  activeTab: 'parking' | 'entry' // Tab hiện tại
  onVehicleTypeFilter?: (filter: VehicleTypeFilter) => void // Callback khi click filter
}

// Component tạo circular progress indicator
interface CircularProgressProps {
  percentage: number // Tỷ lệ phần trăm (0-100)
  color: string // Màu viền progress
  children: React.ReactNode // Icon bên trong
}

const CircularProgress: React.FC<CircularProgressProps> = ({
  percentage,
  color,
  children,
}) => {
  // Tính toán stroke-dasharray và stroke-dashoffset cho progress
  const radius = 18 // Bán kính circle
  const circumference = 2 * Math.PI * radius
  const strokeDasharray = circumference
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  return (
    <div className="relative w-10 h-10 flex items-center justify-center">
      {/* Background circle */}
      <svg
        className="absolute inset-0 w-full h-full transform -rotate-90"
        viewBox="0 0 40 40"
      >
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="2"
        />
        {/* Progress circle */}
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-in-out"
        />
      </svg>
      {/* Icon bên trong */}
      <div className="relative z-10 flex items-center justify-center">
        {children}
      </div>
    </div>
  )
}

// Component hiển thị thống kê tổng quan với filter có thể bấm
export const ParkingStatsCards = React.memo(
  ({ stats, activeTab, onVehicleTypeFilter }: ParkingStatsCardsProps) => {
    // Xác định stats và labels theo tab
    const isParking = activeTab === 'parking'
    const totalLabel = isParking ? 'Tổng số xe đang gửi' : 'Tổng số xe vào'
    const totalValue = isParking ? stats.totalParking : stats.totalEntry

    // Tính toán tỷ lệ phần trăm cho từng loại xe
    const carPercentage =
      totalValue > 0 ? ((stats.carCount || 0) / totalValue) * 100 : 0
    const motorbikePercentage =
      totalValue > 0 ? ((stats.motorbikeCount || 0) / totalValue) * 100 : 0
    const bicyclePercentage =
      totalValue > 0 ? ((stats.bicycleCount || 0) / totalValue) * 100 : 0

    // Handlers cho vehicle type filters
    const handleCarFilter = () => {
      onVehicleTypeFilter?.({
        queryType: 'TEXT',
        operation: 'eq',
        queryKey: 'accessKey.collection.vehicleType',
        queryValue: '0',
      })
    }

    const handleMotorbikeFilter = () => {
      onVehicleTypeFilter?.({
        queryType: 'TEXT',
        operation: 'eq',
        queryKey: 'accessKey.collection.vehicleType',
        queryValue: '1',
      })
    }

    const handleBicycleFilter = () => {
      onVehicleTypeFilter?.({
        queryType: 'TEXT',
        operation: 'eq',
        queryKey: 'accessKey.collection.vehicleType',
        queryValue: '2',
      })
    }

    return (
      <div className="grid grid-cols-4 gap-3">
        {/* Tổng số xe (không có filter) */}
        <Card>
          <CardContent className="px-4">
            <div className="flex items-center gap-x-2">
              <CircularProgress
                color="oklch(54.6% 0.245 262.881)
"
                percentage={100}
              >
                <NotepadTextIcon className="h-5 w-5 text-blue-600" />
              </CircularProgress>
              <div>
                <p className="text-sm font-bold text-gray-600">{totalLabel}</p>
                <p className="text-sm font-bold text-blue-600">
                  {totalValue} lượt
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ô tô - có thể bấm để filter */}
        <Card
          className="cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={handleCarFilter}
        >
          <CardContent className="px-4">
            <div className="flex items-center gap-x-2">
              <CircularProgress percentage={carPercentage} color="#ea580c">
                <Car className="h-5 w-5 text-orange-600" />
              </CircularProgress>
              <div>
                <p className="text-sm font-bold text-gray-600">Ô tô</p>
                <p className="text-sm font-bold text-orange-600">
                  {stats.carCount || 0} lượt
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Xe máy - có thể bấm để filter */}
        <Card
          className="cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={handleMotorbikeFilter}
        >
          <CardContent className="px-4">
            <div className="flex items-center gap-x-2">
              <CircularProgress
                percentage={motorbikePercentage}
                color="#0891b2"
              >
                <IconMotorcycle color="#0891b2" />
              </CircularProgress>
              <div>
                <p className="text-sm font-bold text-gray-600">Xe máy</p>
                <p className="text-sm font-bold text-cyan-600">
                  {stats.motorbikeCount || 0} lượt
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Xe đạp - có thể bấm để filter */}
        <Card
          className="cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={handleBicycleFilter}
        >
          <CardContent className="px-4">
            <div className="flex items-center gap-x-2">
              <CircularProgress percentage={bicyclePercentage} color="#059669">
                <Bike className="h-5 w-5 text-green-600" />
              </CircularProgress>
              <div>
                <p className="text-sm font-bold text-gray-600">Xe đạp</p>
                <p className="text-sm font-bold text-green-600">
                  {stats.bicycleCount || 0} lượt
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  },
)

ParkingStatsCards.displayName = 'ParkingStatsCards'

export type { ParkingStatistics, VehicleTypeFilter }
