import React, { useState } from 'react'
import { Car, Bike, AlertTriangle, Clock, X } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { VehicleType } from '@/lib/parking-service/types/vehicle.types'

// Interface cho stats data
export interface VehicleStatsData {
  totalVehicles: number
  carCount: number
  motorbikeCount: number
  bicycleCount: number
  expiringCount: number
  expiredCount: number
  inactiveCount: number
}

interface VehicleStatsProps {
  data: VehicleStatsData
  onFilterByType: (vehicleType: VehicleType | null) => void
  onFilterExpiring: () => void
  onFilterExpired: () => void
  onFilterInactive: () => void
  onClearFilter: () => void
  activeFilter?: VehicleType | 'expiring' | 'expired' | 'inactive' | null
}

/**
 * Component hiển thị thống kê phương tiện với khả năng filter khi click
 */
export const VehicleStats: React.FC<VehicleStatsProps> = ({
  data,
  onFilterByType,
  onFilterExpiring,
  onFilterExpired,
  onFilterInactive,
  onClearFilter,
  activeFilter,
}) => {
  // State để track filter đang được chọn (chưa apply)
  const [selectedFilter, setSelectedFilter] = useState<
    VehicleType | 'expiring' | 'expired' | 'inactive' | null
  >(null)
  // Functions để apply và clear filter
  const applyFilter = () => {
    switch (selectedFilter) {
      case VehicleType.CAR:
        onFilterByType(VehicleType.CAR)
        break
      case VehicleType.MOTORBIKE:
        onFilterByType(VehicleType.MOTORBIKE)
        break
      case VehicleType.BICYCLE:
        onFilterByType(VehicleType.BICYCLE)
        break
      case 'expiring':
        onFilterExpiring()
        break
      case 'expired':
        onFilterExpired()
        break
      case 'inactive':
        onFilterInactive()
        break
      case null:
        onFilterByType(null)
        break
    }
  }

  const clearFilter = () => {
    setSelectedFilter(null)
    onClearFilter()
  }

  // Stats items configuration
  const statsItems = [
    {
      id: 'total',
      label: 'Tổng số phương tiện tìm thấy',
      value: data.totalVehicles,
      icon: Car,
      color: 'bg-blue-500',
      textColor: 'text-white',
      onClick: () => setSelectedFilter(null),
      isActive: activeFilter === null,
      isSelected: selectedFilter === null,
    },
    {
      id: 'car',
      label: 'Ô tô',
      value: data.carCount,
      icon: Car,
      color: 'bg-orange-500',
      textColor: 'text-white',
      onClick: () => setSelectedFilter(VehicleType.CAR),
      isActive: activeFilter === VehicleType.CAR,
      isSelected: selectedFilter === VehicleType.CAR,
    },
    {
      id: 'motorbike',
      label: 'Xe máy',
      value: data.motorbikeCount,
      icon: Bike,
      color: 'bg-gray-500',
      textColor: 'text-white',
      onClick: () => setSelectedFilter(VehicleType.MOTORBIKE),
      isActive: activeFilter === VehicleType.MOTORBIKE,
      isSelected: selectedFilter === VehicleType.MOTORBIKE,
    },
    {
      id: 'bicycle',
      label: 'Xe đạp',
      value: data.bicycleCount,
      icon: Bike,
      color: 'bg-gray-500',
      textColor: 'text-white',
      onClick: () => setSelectedFilter(VehicleType.BICYCLE),
      isActive: activeFilter === VehicleType.BICYCLE,
      isSelected: selectedFilter === VehicleType.BICYCLE,
    },
  ]

  const additionalStats = [
    {
      id: 'expiring',
      label: 'Tìm kiếm danh sách phương tiện sắp hết hạn (Dưới 7 ngày)',
      value: data.expiringCount,
      icon: Clock,
      color: 'bg-yellow-500',
      textColor: 'text-white',
      onClick: () => setSelectedFilter('expiring'),
      isActive: activeFilter === 'expiring',
      isSelected: selectedFilter === 'expiring',
    },
    {
      id: 'expired',
      label: 'Tìm kiếm danh sách phương tiện đã hết hạn',
      value: data.expiredCount,
      icon: X,
      color: 'bg-red-500',
      textColor: 'text-white',
      onClick: () => setSelectedFilter('expired'),
      isActive: activeFilter === 'expired',
      isSelected: selectedFilter === 'expired',
    },
    {
      id: 'inactive',
      label: 'Danh sách phương tiện chưa hoạt động (Ngày hoạt động > Hiện tại)',
      value: data.inactiveCount,
      icon: AlertTriangle,
      color: 'bg-blue-600',
      textColor: 'text-white',
      onClick: () => setSelectedFilter('inactive'),
      isActive: activeFilter === 'inactive',
      isSelected: selectedFilter === 'inactive',
    },
  ]

  return (
    <div className="mb-6">
      {/* Main stats row - Layout theo web demo */}
      <div className="flex flex-col lg:flex-row gap-4 mb-4">
        {/* Card đầu tiên - Tổng số phương tiện (layout đặc biệt, bên trái) */}
        <Card
          className={`cursor-pointer transition-all hover:shadow-md border-2 border-blue-200 ${
            statsItems[0].isActive
              ? 'ring-2 ring-blue-500'
              : statsItems[0].isSelected
                ? 'ring-2 ring-green-500'
                : ''
          }`}
          onClick={statsItems[0].onClick}
        >
          <CardContent className="p-0">
            <div
              className={`${statsItems[0].color} ${statsItems[0].textColor} rounded-lg p-8`}
            >
              <div className="flex flex-col items-center text-center min-w-[280px]">
                <p className="text-sm font-medium opacity-90 mb-3">
                  {statsItems[0].label}
                </p>
                <p className="text-7xl font-bold">{statsItems[0].value}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3 cards còn lại - Ô tô, Xe máy, Xe đạp (bên phải) */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
          {statsItems.slice(1).map((item) => {
            const Icon = item.icon
            return (
              <Card
                key={item.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  item.isActive
                    ? 'ring-2 ring-blue-500'
                    : item.isSelected
                      ? 'ring-2 ring-green-500'
                      : ''
                }`}
                onClick={item.onClick}
              >
                <CardContent className="p-4">
                  <div
                    className={`${item.color} ${item.textColor} rounded-lg p-4`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium opacity-90">
                          {item.label}
                        </p>
                        <p className="text-xl font-bold">{item.value} xe</p>
                      </div>
                      <Icon className="h-6 w-6 opacity-80" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Additional stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {additionalStats.map((item) => {
          const Icon = item.icon
          return (
            <Card
              key={item.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                item.isActive
                  ? 'ring-2 ring-blue-500'
                  : item.isSelected
                    ? 'ring-2 ring-green-500'
                    : ''
              }`}
              onClick={item.onClick}
            >
              <CardContent className="p-4">
                <div
                  className={`${item.color} ${item.textColor} rounded-lg p-4`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium opacity-90">
                        {item.label}
                      </p>
                      <p className="text-2xl font-bold">{item.value}</p>
                    </div>
                    <Icon className="h-8 w-8 opacity-80" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Control buttons */}
      <div className="flex justify-center gap-4 mt-6">
        <Button
          onClick={applyFilter}
          disabled={selectedFilter === null}
          className="bg-green-600 hover:bg-green-700"
        >
          Áp dụng filter
        </Button>
        <Button
          onClick={clearFilter}
          variant="outline"
          className="border-red-500 text-red-600 hover:bg-red-50"
        >
          Xóa filter
        </Button>
      </div>
    </div>
  )
}

export default VehicleStats
