import React, { useState } from 'react'
import {
  Building,
  Calendar,
  Camera,
  Car,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  User,
} from 'lucide-react'
import { CustomModal } from '@/components/ui/custom-modal'

import { Button } from '@/components/ui/button'
import { formatDate } from '@/utils/dateFormatter'
import { useEntryById } from '@/hooks/useEntryVehicles'
import { formatCurrency } from '@/utils/currencyFormatter'
import { useTransactionsByTargetIds } from '@/hooks/useTransactions'
import {
  TRANSACTION_METHOD_REVERSE,
  TRANSACTION_STATUS_REVERSE,
  TRANSACTION_TARGET_TYPE_REVERSE,
} from '@/lib/parking-service/types'

interface VehicleDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  entryId: string | null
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
 * Helper function để xử lý error khi load image
 */
const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  const target = e.target as HTMLImageElement

  // Ẩn img element
  target.style.display = 'none'

  // Thêm background placeholder
  target.parentElement?.classList.add('bg-gray-200')

  // Tạo fallback message nếu chưa có
  if (
    target.parentElement &&
    !target.parentElement.querySelector('.fallback-message')
  ) {
    const fallback = document.createElement('div')
    fallback.className =
      'fallback-message flex items-center justify-center h-full text-gray-500'
    fallback.innerHTML = `
      <div class="text-center">
        <svg class="h-12 w-12 mx-auto mb-2" fill="currentColor" viewBox="0 0 24 24">
          <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
        </svg>
        <p>Không thể tải hình ảnh</p>
      </div>
    `
    target.parentElement.appendChild(fallback)
  }
}

/**
 * Helper function để xử lý khi image load thành công
 */
const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  const target = e.target as HTMLImageElement

  // Remove fallback message if exists
  const fallback = target.parentElement?.querySelector('.fallback-message')
  if (fallback) {
    fallback.remove()
  }

  // Remove placeholder background
  target.parentElement?.classList.remove('bg-gray-200')
}

/**
 * Component modal hiển thị chi tiết xe vào bãi với thiết kế mới
 */
export const VehicleDetailModal = React.memo(
  ({ open, onOpenChange, entryId }: VehicleDetailModalProps) => {
    const { data: vehicle, isLoading, error } = useEntryById(entryId)
    const [currentImageIndex, setCurrentImageIndex] = useState(0)

    // Lấy thông tin transactions cho entry
    const { data: transactionData, isLoading: transactionLoading } =
      useTransactionsByTargetIds([vehicle?.id])

    console.log('vehicle', vehicle)
    if (!entryId) return null

    // Tính toán thông tin hiển thị từ dữ liệu thật
    const vehicleInfo = vehicle
      ? {
          plateNumber: vehicle.plateNumber || '-',
          createdDate: vehicle.createdUtc
            ? formatDate(vehicle.createdUtc)
            : '-',
          creator: vehicle.createdBy || '-',
          lane: vehicle.exited ? 'Ra' : 'Vào',
          deviceName: vehicle.device?.name || vehicle.deviceId || '-',
          deviceCode: vehicle.device?.code || '-',
          accessKeyName:
            vehicle.accessKey?.collection?.name || vehicle.accessKeyId || '-',
          customer: vehicle.customer?.name || 'Không có dữ liệu',
          prepaidAmount: vehicle.amount || 0,
          notes: '-',
          vehicleType:
            vehicle.accessKey?.collection?.vehicleType === 1
              ? 'Xe máy'
              : vehicle.accessKey?.collection?.vehicleType === 2
                ? 'Ô tô'
                : 'Không xác định',
          // Format images để hiển thị đúng base64 - filter out invalid images
          images: vehicle.images?.map(formatImageSrc) || [],
        }
      : null
    console.log('vehicleInfo', vehicleInfo)
    // Reset currentImageIndex khi vehicleInfo thay đổi hoặc không có images
    // useEffect(() => {
    //   if (!vehicleInfo || vehicleInfo.images.length === 0) {
    //     setCurrentImageIndex(0)
    //   } else if (currentImageIndex >= vehicleInfo.images.length) {
    //     setCurrentImageIndex(0)
    //   }
    // }, [vehicleInfo, currentImageIndex])

    // Xử lý navigation cho carousel
    const handlePrevImage = () => {
      if (vehicleInfo && vehicleInfo.images.length > 0) {
        setCurrentImageIndex((prev) =>
          prev === 0 ? vehicleInfo.images.length - 1 : prev - 1,
        )
      }
    }

    const handleNextImage = () => {
      if (vehicleInfo && vehicleInfo.images.length > 0) {
        setCurrentImageIndex((prev) =>
          prev === vehicleInfo.images.length - 1 ? 0 : prev + 1,
        )
      }
    }

    const handleThumbnailClick = (index: number) => {
      setCurrentImageIndex(index)
    }

    return (
      <CustomModal
        isOpen={open}
        onClose={() => onOpenChange(false)}
        title="Chi tiết Xe vào bãi"
        className="max-w-7xl w-full h-[90vh]"
      >
        <div className="h-full flex flex-col">
          {/* Loading state */}
          {(isLoading || transactionLoading) && (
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

          {/* Content - only show when data is loaded */}
          {vehicleInfo && (
            <div className="flex-1 flex gap-6 overflow-hidden">
              {/* Left side - Image carousel */}
              <div className="flex-1 flex flex-col">
                {/* Camera label */}
                <div className="flex items-center gap-2 mb-4">
                  <Camera className="h-5 w-5 text-gray-600" />
                  <span className="text-gray-600 font-medium">Camera</span>
                </div>

                {/* Main image container */}
                <div className="relative flex-1 bg-black rounded-lg overflow-hidden">
                  {vehicleInfo.images.length > 0 ? (
                    <>
                      {/* Main image */}
                      <div className="relative w-full h-full">
                        <img
                          src={vehicleInfo.images[currentImageIndex]}
                          alt={`Hình ảnh ${currentImageIndex + 1}`}
                          className="w-full h-full object-contain"
                          onError={handleImageError}
                          onLoad={handleImageLoad}
                        />

                        {/* Date/time overlay */}
                        <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
                          {vehicleInfo.createdDate}
                        </div>
                      </div>

                      {/* Navigation buttons */}
                      {vehicleInfo.images.length > 1 && (
                        <>
                          <Button
                            variant="outline"
                            size="icon"
                            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white"
                            onClick={handlePrevImage}
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white"
                            onClick={handleNextImage}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center text-gray-500">
                        <Camera className="h-12 w-12 mx-auto mb-2" />
                        <p>Không có hình ảnh</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Thumbnail images */}
                {vehicleInfo.images.length > 1 && (
                  <div className="flex gap-2 mt-4 overflow-x-auto">
                    {vehicleInfo.images.map((imageUrl, index) => (
                      <button
                        key={index}
                        onClick={() => handleThumbnailClick(index)}
                        className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                          index === currentImageIndex
                            ? 'border-blue-500 ring-2 ring-blue-200'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <img
                          src={imageUrl}
                          alt={`Thumbnail ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={handleImageError}
                          onLoad={handleImageLoad}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right side - Details */}
              <div className="w-80 flex flex-col">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">
                  Chi tiết
                </h3>

                <div className="space-y-4 flex-1">
                  {/* Biển số */}
                  <div className="flex items-center gap-3">
                    <Car className="h-4 w-4 text-gray-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Biển số</p>
                      <p className="font-medium">{vehicleInfo.plateNumber}</p>
                    </div>
                  </div>

                  {/* Ngày tạo */}
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-gray-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Ngày tạo</p>
                      <p className="font-medium">{vehicleInfo.createdDate}</p>
                    </div>
                  </div>

                  {/* Người tạo */}
                  <div className="flex items-center gap-3">
                    <User className="h-4 w-4 text-gray-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Người tạo</p>
                      <p className="font-medium">{vehicleInfo.creator}</p>
                    </div>
                  </div>

                  {/* Làn */}
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 text-gray-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Làn</p>
                      <p className="font-medium">{vehicleInfo.lane}</p>
                    </div>
                  </div>

                  {/* Định danh */}
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-gray-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Định danh</p>
                      <p className="font-medium">{vehicleInfo.deviceName}</p>
                      <p className="text-sm text-gray-500">
                        {vehicleInfo.deviceCode}
                      </p>
                    </div>
                  </div>

                  {/* Khách hàng */}
                  <div className="flex items-center gap-3">
                    <Building className="h-4 w-4 text-gray-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Khách hàng</p>
                      <p className="font-medium">{vehicleInfo.customer}</p>
                    </div>
                  </div>

                  {/* Trả trước */}
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-4 w-4 text-gray-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Trả trước</p>
                      <p className="font-medium">{vehicleInfo.prepaidAmount}</p>
                    </div>
                  </div>

                  {/* Ghi chú */}
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-gray-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Ghi chú</p>
                      <p className="font-medium text-gray-400">-</p>
                    </div>
                  </div>
                </div>

                {/* Chi tiết thanh toán trả trước */}
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">
                    Chi tiết thanh toán trả trước (
                    {transactionData?.data?.length || 0})
                  </h4>

                  {transactionData?.data && transactionData.data.length > 0 ? (
                    <div className="space-y-2">
                      {transactionData.data.map((transaction) => (
                        <div
                          key={transaction.id}
                          className="flex justify-between items-center p-3 bg-white rounded-lg border"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">
                                {TRANSACTION_TARGET_TYPE_REVERSE[
                                  transaction.targetType
                                ] === 'ENTRY'
                                  ? 'Vào'
                                  : 'Ra'}
                              </span>
                              <span
                                className={`text-xs px-2 py-1 rounded-full ${
                                  transaction.status !== undefined &&
                                  TRANSACTION_STATUS_REVERSE[
                                    String(
                                      transaction.status,
                                    ) as keyof typeof TRANSACTION_STATUS_REVERSE
                                  ] === 'SUCCESS'
                                    ? 'bg-green-100 text-green-700'
                                    : transaction.status !== undefined &&
                                        TRANSACTION_STATUS_REVERSE[
                                          String(
                                            transaction.status,
                                          ) as keyof typeof TRANSACTION_STATUS_REVERSE
                                        ] === 'PENDING'
                                      ? 'bg-yellow-100 text-yellow-700'
                                      : 'bg-red-100 text-red-700'
                                }`}
                              >
                                {transaction.status !== undefined &&
                                TRANSACTION_STATUS_REVERSE[
                                  String(
                                    transaction.status,
                                  ) as keyof typeof TRANSACTION_STATUS_REVERSE
                                ] === 'SUCCESS'
                                  ? 'Thành công'
                                  : transaction.status !== undefined &&
                                      TRANSACTION_STATUS_REVERSE[
                                        String(
                                          transaction.status,
                                        ) as keyof typeof TRANSACTION_STATUS_REVERSE
                                      ] === 'PENDING'
                                    ? 'Chờ xử lý'
                                    : 'Thất bại'}
                              </span>
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {TRANSACTION_METHOD_REVERSE[
                                transaction.method
                              ] === 'CASH'
                                ? 'Tiền mặt'
                                : TRANSACTION_METHOD_REVERSE[
                                      transaction.method
                                    ] === 'CARD'
                                  ? 'Thẻ'
                                  : TRANSACTION_METHOD_REVERSE[
                                        transaction.method
                                      ] === 'QR'
                                    ? 'QR Code'
                                    : TRANSACTION_METHOD_REVERSE[
                                          transaction.method
                                        ] === 'WALLET'
                                      ? 'Ví điện tử'
                                      : 'Khác'}
                              {transaction.provider &&
                                transaction.provider !== 'NONE' && (
                                  <span className="ml-2">
                                    ({transaction.provider})
                                  </span>
                                )}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-medium">
                              {formatCurrency(transaction.amount || 0)}
                            </span>
                            <div className="text-xs text-gray-500">
                              {transaction.createdUtc
                                ? formatDate(transaction.createdUtc)
                                : '-'}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-sm text-gray-500">Không có dữ liệu</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </CustomModal>
    )
  },
)

VehicleDetailModal.displayName = 'VehicleDetailModal'
