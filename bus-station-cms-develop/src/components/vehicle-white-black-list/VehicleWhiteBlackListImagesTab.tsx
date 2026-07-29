import React from 'react'
import type { BlacklistedVehicle } from '@/types/blacklisted-vehicle.types'

interface VehicleWhiteBlackListImagesTabProps {
  vehicleDetail: BlacklistedVehicle
}

const VehicleWhiteBlackListImagesTab: React.FC<VehicleWhiteBlackListImagesTabProps> = ({ vehicleDetail }) => {
  return (
    <div className="space-y-4">
      <div className="text-center p-8 bg-gray-50 rounded-lg">
        <div className="text-lg font-semibold mb-2">Hình ảnh phương tiện</div>
        <div className="text-gray-500 mb-4">
          Biển số: <span className="font-medium">{vehicleDetail.code}</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-200 h-32 flex items-center justify-center text-sm text-gray-600 rounded">
            Hình ảnh phương tiện
            <br />
            <span className="text-xs">(Chưa có dữ liệu)</span>
          </div>
          <div className="bg-gray-200 h-32 flex items-center justify-center text-sm text-gray-600 rounded">
            Hình ảnh biển số
            <br />
            <span className="text-xs">(Chưa có dữ liệu)</span>
          </div>
        </div>
      </div>
      <div className="text-sm text-gray-500 text-center">
        * Hình ảnh sẽ được cung cấp bởi hệ thống camera khi có
      </div>
    </div>
  )
}

export default VehicleWhiteBlackListImagesTab
