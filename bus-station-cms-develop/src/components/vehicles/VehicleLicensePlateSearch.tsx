import * as React from 'react'
import { Search } from 'lucide-react'

import type { Vehicle } from '@/lib/parking-service/types/vehicle.types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useVehicleByLicensePlate } from '@/hooks/useParkingVehicles'

interface VehicleLicensePlateSearchProps {
  onVehicleFound: (vehicle: Vehicle) => void
}

/**
 * Component tìm kiếm vehicle theo biển số
 */
export const VehicleLicensePlateSearch: React.FC<
  VehicleLicensePlateSearchProps
> = ({ onVehicleFound }) => {
  const [searchValue, setSearchValue] = React.useState('')
  const [shouldSearch, setShouldSearch] = React.useState(false)

  // Query chỉ chạy khi shouldSearch = true
  const {
    data: vehicle,
    isLoading,
    error,
  } = useVehicleByLicensePlate(shouldSearch ? searchValue.trim() : '')

  // Reset shouldSearch sau khi có kết quả
  React.useEffect(() => {
    if (vehicle && shouldSearch) {
      onVehicleFound(vehicle)
      setShouldSearch(false)
      setSearchValue('')
    }
  }, [vehicle, shouldSearch, onVehicleFound])

  // Reset shouldSearch khi có lỗi
  React.useEffect(() => {
    if (error && shouldSearch) {
      setShouldSearch(false)
    }
  }, [error, shouldSearch])

  const handleSearch = () => {
    const trimmedValue = searchValue.trim()
    if (trimmedValue) {
      setShouldSearch(true)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <div className="flex items-center space-x-2">
      <div className="flex-1">
        <Input
          placeholder="Tìm kiếm theo biển số xe..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isLoading}
        />
      </div>
      <Button
        onClick={handleSearch}
        disabled={!searchValue.trim() || isLoading}
        size="default"
      >
        <Search className="h-4 w-4 mr-2" />
        {isLoading ? 'Đang tìm...' : 'Tìm kiếm'}
      </Button>

      {/* Hiển thị thông báo lỗi nếu có */}
      {error && shouldSearch && (
        <div className="text-sm text-red-600">
          Không tìm thấy xe với biển số "{searchValue}"
        </div>
      )}
    </div>
  )
}
