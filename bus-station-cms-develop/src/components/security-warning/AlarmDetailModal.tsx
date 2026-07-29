import React, { useState } from 'react'
import {
  AlertTriangle,
  Calendar,
  Camera,
  Car,
  ChevronLeft,
  ChevronRight,
  IdCard,
  MapPin,
  Shield,
  Smartphone,
  User,
} from 'lucide-react'
import { CustomModal } from '@/components/ui/custom-modal'
import { formatDateTime } from '@/utils/dateFormatter'
import { useAlarmDetail } from '@/hooks/useAlarms'
import { ALARM_TYPES } from '@/lib/parking-service/types/alarm.types'

interface AlarmDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  alarmId: string | null
}

// Mapping cho nguồn tạo
const createdByMap = {
  'Mobile Application': {
    label: 'Ứng dụng di động',
    color: 'text-blue-600',
    icon: Smartphone,
  },
  System: { label: 'Hệ thống', color: 'text-green-600', icon: Shield },
  Manual: { label: 'Thủ công', color: 'text-orange-600', icon: User },
  admin: { label: 'Admin', color: 'text-purple-600', icon: User },
}

/**
 * Helper function để format base64 image string thành data URL
 */
const formatImageSrc = (image: { type: number; base64: string }): string => {
  // Debug: log input để kiểm tra

  // Kiểm tra đầu vào có hợp lệ không
  if (!image || typeof image !== 'object' || !image.base64) {
    return ''
  }

  const trimmedString = image.base64.trim()
  // Nếu đã có prefix data:image, return as is
  if (trimmedString.startsWith('data:image')) {
    return trimmedString
  }

  // Nếu đã có prefix http/https, return as is
  if (trimmedString.startsWith('http')) {
    return trimmedString
  }

  // Assume là base64 string, thêm prefix mặc định
  return `data:image/jpeg;base64,${trimmedString}`
}

/**
 * Component modal hiển thị chi tiết cảnh báo với thiết kế giống demo
 */
export const AlarmDetailModal = React.memo(
  ({ open, onOpenChange, alarmId }: AlarmDetailModalProps) => {
    const { data: alarm, isLoading, error } = useAlarmDetail(alarmId || '')
    const [selectedImageIndex, setSelectedImageIndex] = useState(0)

    if (!alarmId) return null

    // Tính toán thông tin hiển thị từ dữ liệu thật
    const alarmInfo = alarm
      ? {
          id: alarm.id,
          plateNumber: alarm.plateNumber || '-',
          createdDate: alarm.createdUtc
            ? formatDateTime(alarm.createdUtc)
            : '-',
          creator: alarm.createdBy || '-',
          deviceName: alarm.device?.name || '-',
          deviceCode: alarm.device?.code || '-',
          accessKeyName: alarm.accessKey?.name || '-',
          accessKeyCode: alarm.accessKey?.code || '-',
          customer: alarm.accessKey?.customer?.name || 'Không có dữ liệu',
          customerId: alarm.accessKey?.customer?.id || '-',
          collectionId: alarm.accessKey?.collection?.id || '-',
          notes: alarm.note || '-',
          alarmCode: alarm.code,
          alarmType: ALARM_TYPES[
            parseInt(alarm.code) as keyof typeof ALARM_TYPES
          ] || {
            label: 'Không xác định',
            color: 'bg-gray-100 text-gray-800',
          },
          createdByType: createdByMap[
            alarm.createdBy as keyof typeof createdByMap
          ] || {
            label: alarm.createdBy,
            color: 'text-gray-600',
            icon: User,
          },
          images: alarm?.images?.map(formatImageSrc as any) || [], // Thay thế bằng alarm.images từ API
        }
      : null

    const handlePrevImage = () => {
      if (alarmInfo && alarmInfo.images.length > 0) {
        setSelectedImageIndex((prev) =>
          prev === 0 ? alarmInfo.images.length - 1 : prev - 1,
        )
      }
    }

    const handleNextImage = () => {
      if (alarmInfo && alarmInfo.images.length > 0) {
        setSelectedImageIndex((prev) =>
          prev === alarmInfo.images.length - 1 ? 0 : prev + 1,
        )
      }
    }

    return (
      <CustomModal
        isOpen={open}
        onClose={() => onOpenChange(false)}
        title="Chi tiết Sự kiện cảnh báo"
        className="max-w-7xl w-full h-[90vh]"
      >
        <div className="h-full flex flex-col">
          {/* Loading state */}
          {isLoading && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                <p className="mt-2 text-gray-600">Đang tải thông tin...</p>
              </div>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <p className="text-red-600">Lỗi khi tải thông tin chi tiết</p>
              </div>
            </div>
          )}

          {/* Main content */}
          {alarmInfo && (
            <div className="flex-1 overflow-hidden">
              <div className="h-full flex gap-6 p-6">
                {/* Left side - Images */}
                <div className="flex-1 flex flex-col">
                  {/* Main image */}
                  <div className="relative bg-black rounded-lg overflow-hidden flex-1">
                    <img
                      src={alarmInfo.images[selectedImageIndex] as string}
                      alt={`Ảnh cảnh báo ${selectedImageIndex + 1}`}
                      className="w-full h-full object-contain"
                    />

                    {/* Navigation buttons */}
                    <button
                      onClick={handlePrevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
                      disabled={alarmInfo.images.length <= 1}
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>

                    <button
                      onClick={handleNextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
                      disabled={alarmInfo.images.length <= 1}
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>

                    {/* Camera label */}
                    <div className="absolute top-4 left-4 bg-black/50 text-white px-3 py-1 rounded">
                      <div className="flex items-center gap-2">
                        <Camera className="h-4 w-4" />
                        <span className="text-sm">Camera</span>
                      </div>
                    </div>

                    {/* Timestamp */}
                    <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded">
                      <span className="text-sm">{alarmInfo.createdDate}</span>
                    </div>
                  </div>

                  {/* Thumbnail images */}
                  <div className="flex gap-2 mt-4">
                    {alarmInfo.images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImageIndex(index)}
                        className={`w-20 h-16 rounded overflow-hidden border-2 transition-colors ${
                          index === selectedImageIndex
                            ? 'border-blue-500'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <img
                          src={image as string}
                          alt={`Thumbnail ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Right side - Details */}
                <div className="w-80 bg-white border border-gray-200 rounded-lg p-4 overflow-y-auto">
                  <h3 className="text-lg font-semibold mb-4">Chi tiết</h3>

                  <div className="space-y-4">
                    {/* Biển số */}
                    <div className="flex items-center gap-2">
                      <Car className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-500">Biển số</div>
                        <div className="font-medium">
                          {alarmInfo.plateNumber}
                        </div>
                      </div>
                    </div>

                    {/* Ngày tạo */}
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-500">Ngày tạo</div>
                        <div className="font-medium">
                          {alarmInfo.createdDate}
                        </div>
                      </div>
                    </div>

                    {/* Người tạo */}
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-500">Người tạo</div>
                        <div
                          className={`font-medium ${alarmInfo.createdByType.color}`}
                        >
                          {alarmInfo.createdByType.label}
                        </div>
                      </div>
                    </div>

                    {/* Làn */}
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-500">Làn</div>
                        <div className="font-medium">ra</div>
                      </div>
                    </div>

                    {/* Cảnh báo */}
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-500">Cảnh báo</div>
                        <div
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${alarmInfo.alarmType.color}`}
                        >
                          {alarmInfo.alarmType.label}
                        </div>
                      </div>
                    </div>

                    {/* Ghi chú */}
                    <div className="flex items-center gap-2">
                      <IdCard className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-500">Ghi chú</div>
                        <div className="font-medium">
                          {alarmInfo.notes !== '-'
                            ? alarmInfo.notes
                            : 'BS vào 99H77060'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </CustomModal>
    )
  },
)

AlarmDetailModal.displayName = 'AlarmDetailModal'
