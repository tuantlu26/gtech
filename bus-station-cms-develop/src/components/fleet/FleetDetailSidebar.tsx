import React, { useState } from 'react'
import { Car, Edit, PersonStanding, Search } from 'lucide-react'
import StatusBadge from '../ui/StatusBadge'
import type { Bus } from '@/types/fleet-bus.types'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useFleetBuses } from '@/hooks/useFleetBuses'

interface FleetDetailSidebarProps {
  fleetId: string
  selectedBusId?: string
  onSelectBus: (bus: Bus) => void
  onEditBus?: (bus: Bus) => void
}

export const FleetDetailSidebar: React.FC<FleetDetailSidebarProps> = ({
  fleetId,
  selectedBusId,
  onSelectBus,
  onEditBus,
}) => {
  const { data: buses = [], isLoading: isBusLoading } = useFleetBuses(fleetId)

  const [searchTerm, setSearchTerm] = useState('')

  // Lọc xe buýt theo tìm kiếm
  const filteredBuses = buses.filter(
    (bus) =>
      bus.license_plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bus.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bus.model.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Chuyển đổi busType sang tiếng Việt
  const getBusTypeLabel = (busType: string) => {
    switch (busType) {
      case 'chair':
        return 'Ghế ngồi'
      case 'bed':
        return 'Giường nằm'
      case 'limousine':
        return 'Limousine'
      default:
        return busType
    }
  }

  // Lấy icon cho loại xe
  const getBusTypeIcon = (_busType: string) => {
    return <Car className="h-4 w-4" />
  }

  return (
    <div className="w-70 flex flex-col h-full">
      {/* Header */}
      <div className="py-2 border-b bg-[#F8F8F8]">
        {/* Tìm kiếm */}
        <div className="relative bg-white rounded-md mx-2">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm theo biển số"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Danh sách xe */}
      <div className="flex-1 overflow-y-auto bg-[#F8F8F8]">
        {isBusLoading ? (
          <div className="p-4 text-center text-muted-foreground">
            Đang tải danh sách xe...
          </div>
        ) : filteredBuses.length === 0 ? (
          <div className="p-4 text-center text-muted-foreground">
            {searchTerm ? 'Không tìm thấy xe nào' : 'Chưa có xe nào'}
          </div>
        ) : (
          <div className="px-2 pb-2 space-y-3 mt-2">
            {filteredBuses.map((bus) => (
              <div
                key={bus.id}
                className={`py-3 cursor-pointer transition-colors hover:shadow-md rounded-xl ${
                  selectedBusId === bus.id
                    ? 'ring-1 ring-[#2D5BFF]'
                    : 'bg-white'
                }`}
                onClick={() => onSelectBus(bus)}
              >
                <CardContent className="px-3">
                  {/* Hàng 1: Biển số xe và trạng thái */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-bold text-[#181818] text-base">
                      {bus.license_plate}
                    </div>
                    {/* <Button
                      variant={bus.is_active ? 'default' : 'secondary'}
                      size="sm"
                      className={`text-xs px-3 py-1 h-6 ${
                        bus.is_active
                          ? 'bg-green-500 hover:bg-green-600 text-white'
                          : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation()
                        // Có thể thêm logic toggle trạng thái ở đây
                      }}
                    >
                      {bus.is_active ? 'Hoạt động' : 'Tạm dừng'}
                    </Button> */}

                    <StatusBadge
                      text={bus.is_active ? 'Hoạt động' : 'Tạm dừng'}
                      color={bus.is_active ? '#4264DF' : '#F37B38'}
                    />
                  </div>

                  {/* Hàng 2: Thông tin xe và nút sửa */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-[#747474]">
                      <span className="flex items-center gap-1">
                        {getBusTypeIcon(bus.bus_type)}
                        <span>{getBusTypeLabel(bus.bus_type)}</span>
                      </span>

                      <span className="flex items-center gap-1">
                        <PersonStanding className="h-4 w-4" />
                        {bus.seats} ghế
                      </span>
                    </div>

                    {/* Nút Edit */}
                    {onEditBus && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation() // Tránh trigger onClick của Card
                          onEditBus(bus)
                        }}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
