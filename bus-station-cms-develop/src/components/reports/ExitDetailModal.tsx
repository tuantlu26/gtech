import React, { useState } from 'react'
import {
  Building,
  Calendar,
  Camera,
  Car,
  ChevronLeft,
  ChevronRight,
  FileText,
  User,
} from 'lucide-react'
import { CustomModal } from '@/components/ui/custom-modal'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/utils/dateFormatter'
import { useExitVehicle } from '@/hooks/useExitVehicles'
import { formatCurrency } from '@/utils/currencyFormatter'
import { useTransactionsByTargetIds } from '@/hooks/useTransactions'
import {
  TRANSACTION_METHOD_REVERSE,
  TRANSACTION_STATUS_REVERSE,
  TRANSACTION_TARGET_TYPE_REVERSE,
} from '@/lib/parking-service/types'

interface ExitDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  exitId: string | null
}

/**
 * Helper function để format base64 image string thành data URL
 */
const formatImageSrc = (image: { type: number; base64: string }): string => {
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
 * Component modal hiển thị chi tiết xe đã ra
 */
export const ExitDetailModal = React.memo(
  ({ open, onOpenChange, exitId }: ExitDetailModalProps) => {
    const { data: exitData, isLoading, error } = useExitVehicle(exitId || '')
    const [currentEntryImageIndex, setCurrentEntryImageIndex] = useState(0)
    const [currentExitImageIndex, setCurrentExitImageIndex] = useState(0)

    // Lấy thông tin transactions cho entry và exit
    const { data: transactionData, isLoading: transactionLoading } =
      useTransactionsByTargetIds([exitData?.id, exitData?.entry?.id])

    if (!exitId) return null

    // Tính toán thông tin hiển thị từ dữ liệu thật
    const exitInfo = exitData
      ? {
        plateNumber: exitData.plateNumber || '-',
        exitDate: exitData.createdUtc ? formatDate(exitData.createdUtc) : '-',
        creator: exitData.createdBy || '-',
        deviceName: exitData.device?.name || '-',
        deviceCode: exitData.device?.code || '-',
        accessKeyName: exitData.accessKey?.collection?.name || '-',
        customer: exitData.customer?.name || 'Không có dữ liệu',
        amount: formatCurrency(exitData.amount || 0),
        discountAmount: formatCurrency(exitData.discountAmount || 0),
        note: exitData.note || '', // Thêm note field từ dữ liệu API
        // Thông tin entry liên quan
        entryDate: exitData.entry?.createdUtc
          ? formatDate(exitData.entry.createdUtc)
          : '-',
        entryDevice: exitData.entry?.device?.name || '-',
        charge: formatCurrency(exitData.entry?.charge || 0),
        vehicleType:
          exitData.accessKey?.collection?.vehicleType === 1
            ? 'Xe máy'
            : exitData.accessKey?.collection?.vehicleType === 2
              ? 'Ô tô'
              : exitData.accessKey?.collection?.vehicleType === 3
                ? 'Xe đạp'
                : 'Không xác định',
        // Format images để hiển thị
        images: exitData.images?.map(formatImageSrc) || [],
        entryImages: exitData.entry?.images?.map(formatImageSrc) || [],
      }
      : null

    // Xử lý navigation cho carousel xe vào
    const handlePrevEntryImage = () => {
      if (exitInfo && exitInfo.entryImages.length > 0) {
        setCurrentEntryImageIndex((prev) =>
          prev === 0 ? exitInfo.entryImages.length - 1 : prev - 1,
        )
      }
    }

    const handleNextEntryImage = () => {
      if (exitInfo && exitInfo.entryImages.length > 0) {
        setCurrentEntryImageIndex((prev) =>
          prev === exitInfo.entryImages.length - 1 ? 0 : prev + 1,
        )
      }
    }

    const handleEntryThumbnailClick = (index: number) => {
      setCurrentEntryImageIndex(index)
    }

    // Xử lý navigation cho carousel xe ra
    const handlePrevExitImage = () => {
      if (exitInfo && exitInfo.images.length > 0) {
        setCurrentExitImageIndex((prev) =>
          prev === 0 ? exitInfo.images.length - 1 : prev - 1,
        )
      }
    }

    const handleNextExitImage = () => {
      if (exitInfo && exitInfo.images.length > 0) {
        setCurrentExitImageIndex((prev) =>
          prev === exitInfo.images.length - 1 ? 0 : prev + 1,
        )
      }
    }

    const handleExitThumbnailClick = (index: number) => {
      setCurrentExitImageIndex(index)
    }

    return (
      <CustomModal
        isOpen={open}
        onClose={() => onOpenChange(false)}
        title="Chi tiết xe đã ra"
        className="max-w-7xl w-full h-[90vh]"
      >
        <div className="h-full flex flex-col overflow-hidden">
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
          {exitInfo && (
            <div className="flex-1 flex flex-col gap-6 overflow-y-auto">
              {/* Top section - Images */}
              <div className="flex gap-6 h-[400px]">
                {/* Left side - Thông tin xe vào */}
                <div className="flex-1 flex flex-col">
                  <div className="flex items-center gap-2 mb-4">
                    <Camera className="h-5 w-5 text-gray-600" />
                    <span className="text-gray-600 font-medium">
                      Thông tin xe vào
                    </span>
                  </div>

                  <div className="relative flex-1 bg-black rounded-lg overflow-hidden">
                    {exitInfo.entryImages.length > 0 ? (
                      <>
                        <div className="relative w-full h-full">
                          <img
                            src={exitInfo.entryImages[currentEntryImageIndex]}
                            alt={`Hình ảnh xe vào ${currentEntryImageIndex + 1}`}
                            className="w-full h-full object-contain"
                            onError={handleImageError}
                            onLoad={handleImageLoad}
                          />

                          {/* Date/time overlay */}
                          <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
                            {exitInfo.entryDate}
                          </div>
                        </div>

                        {/* Navigation buttons */}
                        {exitInfo.entryImages.length > 1 && (
                          <>
                            <Button
                              variant="outline"
                              size="icon"
                              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white"
                              onClick={handlePrevEntryImage}
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white"
                              onClick={handleNextEntryImage}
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
                          <p>Không có hình ảnh xe vào</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Thumbnail images for entry */}
                  {exitInfo.entryImages.length > 1 && (
                    <div className="flex gap-2 mt-4 overflow-x-auto">
                      {exitInfo.entryImages.map((imageUrl, index) => (
                        <button
                          key={index}
                          onClick={() => handleEntryThumbnailClick(index)}
                          className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${index === currentEntryImageIndex
                            ? 'border-blue-500 ring-2 ring-blue-200'
                            : 'border-gray-300 hover:border-gray-400'
                            }`}
                        >
                          <img
                            src={imageUrl}
                            alt={`Thumbnail xe vào ${index + 1}`}
                            className="w-full h-full object-cover"
                            onError={handleImageError}
                            onLoad={handleImageLoad}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right side - Thông tin xe ra */}
                <div className="flex-1 flex flex-col">
                  <div className="flex items-center gap-2 mb-4">
                    <Camera className="h-5 w-5 text-gray-600" />
                    <span className="text-gray-600 font-medium">
                      Thông tin xe ra
                    </span>
                  </div>

                  <div className="relative flex-1 bg-black rounded-lg overflow-hidden">
                    {exitInfo.images.length > 0 ? (
                      <>
                        <div className="relative w-full h-full">
                          <img
                            src={exitInfo.images[currentExitImageIndex]}
                            alt={`Hình ảnh xe ra ${currentExitImageIndex + 1}`}
                            className="w-full h-full object-contain"
                            onError={handleImageError}
                            onLoad={handleImageLoad}
                          />

                          {/* Date/time overlay */}
                          <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
                            {exitInfo.exitDate}
                          </div>
                        </div>

                        {/* Navigation buttons */}
                        {exitInfo.images.length > 1 && (
                          <>
                            <Button
                              variant="outline"
                              size="icon"
                              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white"
                              onClick={handlePrevExitImage}
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white"
                              onClick={handleNextExitImage}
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
                          <p>Không có hình ảnh xe ra</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Thumbnail images for exit */}
                  {exitInfo.images.length > 1 && (
                    <div className="flex gap-2 mt-4 overflow-x-auto">
                      {exitInfo.images.map((imageUrl, index) => (
                        <button
                          key={index}
                          onClick={() => handleExitThumbnailClick(index)}
                          className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${index === currentExitImageIndex
                            ? 'border-blue-500 ring-2 ring-blue-200'
                            : 'border-gray-300 hover:border-gray-400'
                            }`}
                        >
                          <img
                            src={imageUrl}
                            alt={`Thumbnail xe ra ${index + 1}`}
                            className="w-full h-full object-cover"
                            onError={handleImageError}
                            onLoad={handleImageLoad}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom section - Information in 2 columns */}
              <div className="flex gap-6 bg-gray-50 p-6 rounded-lg">
                {/* Left column - Chi tiết chung */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900">
                    Chi tiết chung
                  </h3>

                  <div className="space-y-4">
                    {/* Biển số */}
                    <div className="flex items-center gap-3">
                      <Car className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Biển số</p>
                        <p className="font-medium">{exitInfo.plateNumber}</p>
                      </div>
                    </div>

                    {/* Loại phương tiện */}
                    <div className="flex items-center gap-3">
                      <Car className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">
                          Loại phương tiện
                        </p>
                        <p className="font-medium">{exitInfo.vehicleType}</p>
                      </div>
                    </div>

                    {/* Ngày vào */}
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Ngày vào</p>
                        <p className="font-medium">{exitInfo.entryDate}</p>
                      </div>
                    </div>

                    {/* Ngày ra */}
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Ngày ra</p>
                        <p className="font-medium">{exitInfo.exitDate}</p>
                      </div>
                    </div>

                    {/* Thiết bị vào */}
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Thiết bị vào</p>
                        <p className="font-medium">{exitInfo.entryDevice}</p>
                      </div>
                    </div>

                    {/* Thiết bị ra */}
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Thiết bị ra</p>
                        <p className="font-medium">{exitInfo.deviceName}</p>
                        <p className="text-sm text-gray-500">
                          {exitInfo.deviceCode}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right column - Thông tin khách hàng và thanh toán */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900">
                    Thông tin khách hàng
                  </h3>

                  <div className="space-y-4 mb-6">
                    {/* Người tạo */}
                    <div className="flex items-center gap-3">
                      <User className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Người tạo</p>
                        <p className="font-medium">{exitInfo.creator}</p>
                      </div>
                    </div>

                    {/* Nhóm định danh */}
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Nhóm định danh</p>
                        <p className="font-medium">{exitInfo.accessKeyName}</p>
                      </div>
                    </div>

                    {/* Khách hàng */}
                    <div className="flex items-center gap-3">
                      <Building className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Khách hàng</p>
                        <p className="font-medium">{exitInfo.customer}</p>
                      </div>
                    </div>

                    {/* Ghi chú */}
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Ghi chú</p>
                        <p className="font-medium">
                          {exitInfo.note || (
                            <span className="text-gray-400">-</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Thông tin thanh toán */}
                  <div className="p-4 bg-white rounded-lg border">
                    <h4 className="font-medium text-gray-900 mb-4">
                      Thông tin thanh toán
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">
                          Số tiền phí:
                        </span>
                        <span className="font-medium">{exitInfo.amount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Giảm giá:</span>
                        <span className="font-medium text-red-600">
                          -{exitInfo.discountAmount}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">
                          Trả trước:
                        </span>
                        <span className="font-medium">{exitInfo.charge}</span>
                      </div>
                      <div className="border-t pt-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium text-gray-900">
                            Tổng thanh toán:
                          </span>
                          <span className="font-bold text-green-600">
                            {formatCurrency(
                              (exitData?.amount || 0) -
                              (exitData?.discountAmount || 0),
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Thông tin transaction */}
                    {transactionData?.data &&
                      transactionData.data.length > 0 && (
                        <div className="mt-4 pt-4 border-t">
                          <h5 className="font-medium text-gray-900 mb-3">
                            Chi tiết giao dịch
                          </h5>
                          <div className="space-y-2 max-h-40 overflow-y-auto">
                            {transactionData.data.map((transaction) => (
                              <div
                                key={transaction.id}
                                className="flex justify-between items-center"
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
                                      className={`text-xs px-2 py-1 rounded-full ${transaction.status !== undefined &&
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
                        </div>
                      )}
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

ExitDetailModal.displayName = 'ExitDetailModal'
