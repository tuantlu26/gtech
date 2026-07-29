import React from 'react'
import type { BlacklistedVehicle } from '@/types/blacklisted-vehicle.types'
import { Badge } from '@/components/ui/badge'

interface VehicleWhiteBlackListInfoTabProps {
  vehicleDetail: BlacklistedVehicle
}

const VehicleWhiteBlackListInfoTab: React.FC<VehicleWhiteBlackListInfoTabProps> = ({ vehicleDetail }) => {
  return (
    <div className="flex gap-4 justify-between">
      <div className="relative w-full aspect-video bg-gray-200 rounded overflow-hidden mb-4">
        {/* Placeholder cho video/hình ảnh */}
        <div className="w-full h-full flex items-center justify-center text-gray-500">
          <div className="text-center">
            <div className="text-lg mb-2">Hình ảnh/Video</div>
            <div className="text-sm">Chưa có dữ liệu hình ảnh</div>
          </div>
        </div>
      </div>
      <div className="min-w-[320px] bg-white rounded shadow p-4 flex flex-col gap-2">
        <div>
          <span className="font-semibold">ID:</span> {vehicleDetail.id}
        </div>
        <div>
          <span className="font-semibold">Biển số:</span> {vehicleDetail.code}
        </div>
        <div>
          <span className="font-semibold">Trạng thái:</span>{' '}
          <Badge variant="destructive">
            Bị cấm
          </Badge>
        </div>
        <div>
          <span className="font-semibold">Ghi chú:</span> {vehicleDetail.note || 'Không có ghi chú'}
        </div>
        <div>
          <span className="font-semibold">Ngày tạo:</span> {new Date(vehicleDetail.createdUtc).toLocaleString('vi-VN')}
        </div>
        <div>
          <span className="font-semibold">Ngày cập nhật:</span> {new Date(vehicleDetail.updatedUtc).toLocaleString('vi-VN')}
        </div>
      </div>
    </div>
  )
}

export default VehicleWhiteBlackListInfoTab
