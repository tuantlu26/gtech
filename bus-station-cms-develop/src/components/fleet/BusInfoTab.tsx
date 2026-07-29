import React from 'react'
import StatusBadge from '../ui/StatusBadge'
import type { Bus } from '@/types/fleet-bus.types'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

interface BusInfoTabProps {
  bus: Bus
}

export const BusInfoTab: React.FC<BusInfoTabProps> = ({ bus }) => {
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
  return (
    <div className="space-y-6">
      {/* Thông tin chính - Layout theo Figma */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Cột trái */}
        <div className="space-y-2">
          {/* Biển số */}
          <div className="flex justify-between items-center py-3 border-b border-gray-100">
            <span className="text-muted-foreground">Biển số</span>
            <span className="font-semibold text-blue-600">
              {bus.license_plate}
            </span>
          </div>

          {/* Loại xe */}
          <div className="flex justify-between items-center py-3 border-b border-gray-100">
            <span className="text-muted-foreground">Loại xe</span>
            <span className="font-medium">{getBusTypeLabel(bus.bus_type)}</span>
          </div>

          {/* Số ghế */}
          <div className="flex justify-between items-center py-3 border-b border-gray-100">
            <span className="text-muted-foreground">Số ghế</span>
            <span className="font-medium">{bus.seats}</span>
          </div>

          {/* Tài xế */}
          <div className="flex justify-between items-center py-3">
            <span className="text-muted-foreground">Tài xế</span>
            <span className="font-medium">Nguyễn Văn An</span>
          </div>
        </div>

        {/* Cột phải */}
        <div className="space-y-2">
          {/* Trạng thái hiện tại */}
          <div className="flex justify-between items-center py-2.5 border-b border-gray-100">
            <span className="text-muted-foreground">Trạng thái hiện tại</span>

            <StatusBadge
              text={bus.is_active ? 'Hoạt động' : 'Tạm dừng'}
              color={bus.is_active ? '#4264DF' : '#F37B38'}
            />
          </div>

          {/* Ngày đăng kiểm cuối */}
          <div className="flex justify-between items-center py-3 border-b border-gray-100">
            <span className="text-muted-foreground">Ngày đăng kiểm cuối</span>
            <span className="font-medium">20/05/2025</span>
          </div>

          {/* Ngày hết hạn đăng kiểm */}
          <div className="flex justify-between items-center py-3 border-b border-gray-100">
            <span className="text-muted-foreground">
              Ngày hết hạn đăng kiểm
            </span>
            <span className="font-medium">20/09/2025</span>
          </div>

          {/* Bảo hiểm còn hạn đến */}
          <div className="flex justify-between items-center py-3">
            <span className="text-muted-foreground">Bảo hiểm còn hạn đến</span>
            <span className="font-medium">11/11/2026</span>
          </div>
        </div>
      </div>

      {/* Ghi chú nội bộ */}
      <div className="pt-6">
        <h3 className="font-medium mb-4">Ghi chú nội bộ</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {bus.description ||
            'Xe 51B-12345 thường xuyên khởi hành đúng giờ, tài xế Nguyễn Văn A lái ổn định. Tuy nhiên, cần theo dõi tình trạng điều hòa vì khách phàn ánh yếu vào buổi trưa. Gợi ý kiểm tra điều hòa trong lần bảo dưỡng sắp tới (dự kiến 15/07/2025).'}
        </p>
      </div>

      {/* Hình ảnh xe */}
      <Card className="p-3 rounded-lg gap-0">
        <CardHeader>
          <p className="text-sm font-bold mb-0 text-[#5C5C5C]">Hình ảnh xe</p>
        </CardHeader>
        <CardContent className="p-0">
          {bus.images && bus.images.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {bus.images.map((image, index) => (
                <div
                  key={`bus-image-${bus.id}-${index}`}
                  className="aspect-video bg-gray-100 rounded-lg overflow-hidden"
                >
                  <img
                    src={image.sizes.medium}
                    alt={`Xe ${bus.license_plate} - Hình ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                      const placeholder =
                        target.nextElementSibling as HTMLElement | null
                      if (placeholder) {
                        placeholder.style.display = 'flex'
                      }
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
