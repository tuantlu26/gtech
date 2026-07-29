import React from 'react'
import type { VoucherUsage } from '@/lib/parking-service/types'
import { CustomModal } from '@/components/ui/custom-modal'
import { formatCurrency } from '@/utils/currencyFormatter'

interface VoucherUsageDetailModalProps {
  isOpen: boolean
  onClose: () => void
  data: VoucherUsage | null
}

// Component hiển thị chi tiết voucher usage trong modal
export const VoucherUsageDetailModal = React.memo<VoucherUsageDetailModalProps>(
  ({ isOpen, onClose, data }) => {
    if (!data) return null

    // Format date với định dạng dd/MM/yyyy HH:mm:ss
    const formatDate = (dateString: string | undefined) => {
      if (!dateString) return 'N/A'
      try {
        const date = new Date(dateString)
        const day = date.getDate().toString().padStart(2, '0')
        const month = (date.getMonth() + 1).toString().padStart(2, '0')
        const year = date.getFullYear()
        const hours = date.getHours().toString().padStart(2, '0')
        const minutes = date.getMinutes().toString().padStart(2, '0')
        const seconds = date.getSeconds().toString().padStart(2, '0')

        return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`
      } catch (error) {
        return 'N/A'
      }
    }

    // Component hiển thị một dòng thông tin
    const InfoRow = ({
      icon,
      label,
      value,
    }: {
      icon: React.ReactNode
      label: string
      value: string | number | React.ReactNode
    }) => (
      <div className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-b-0">
        <div className="flex items-center gap-2 text-gray-600 min-w-[100px]">
          {icon}
          <span className="text-sm">{label}</span>
        </div>
        <div className="flex-1 text-sm font-medium text-gray-900">{value}</div>
      </div>
    )

    // Component hiển thị ảnh "Không có dữ liệu"
    const NoDataImage = () => (
      <div className="flex flex-col items-center justify-center bg-gray-50 rounded-lg p-8 mb-4">
        <div className="relative">
          <div className="w-16 h-16 bg-white rounded-lg shadow-sm flex items-center justify-center mb-2">
            <svg
              className="w-8 h-8 text-gray-400"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
            </svg>
          </div>
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
            <span className="text-xs text-gray-600">💬</span>
          </div>
        </div>
        <p className="text-sm text-gray-500 text-center">Không có dữ liệu</p>
      </div>
    )

    // Component hiển thị section chi tiết
    const DetailSection = ({
      title,
      children,
    }: {
      title: string
      children: React.ReactNode
    }) => (
      <div className="bg-white">
        <h4 className="text-sm font-semibold text-gray-900 mb-3">{title}</h4>
        <div className="space-y-1">{children}</div>
      </div>
    )

    return (
      <CustomModal
        isOpen={isOpen}
        onClose={onClose}
        title="Chi tiết Xe đã ra"
        className="max-w-6xl w-full"
        contentClassName="max-h-[85vh] overflow-y-auto bg-gray-50"
      >
        <div className="space-y-6">
          {/* Header với 2 cột */}
          <div className="grid grid-cols-2 gap-6">
            {/* Thông tin xe vào */}
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Thông tin xe vào
              </h3>
              <NoDataImage />

              <DetailSection title="Chi tiết">
                <InfoRow
                  icon={<span className="text-blue-600">🚗</span>}
                  label="Biển số"
                  value={data.plateNumber || 'N/A'}
                />
                <InfoRow
                  icon={<span className="text-green-600">📋</span>}
                  label="Định danh"
                  value={data.accessKeyName || 'N/A'}
                />
                <InfoRow
                  icon={<span className="text-purple-600">💰</span>}
                  label="Trả trước"
                  value="0"
                />
                <InfoRow
                  icon={<span className="text-orange-600">👤</span>}
                  label="Người tạo"
                  value={data.createdBy || 'admin'}
                />
                <InfoRow
                  icon={<span className="text-red-600">⏰</span>}
                  label="Giờ vào"
                  value={formatDate(data.createdUtc)}
                />
                <InfoRow
                  icon={<span className="text-indigo-600">🔄</span>}
                  label="Lần vào"
                  value="Không có dữ liệu"
                />
                <InfoRow
                  icon={<span className="text-gray-600">📝</span>}
                  label="Ghi chú"
                  value=""
                />
              </DetailSection>
            </div>

            {/* Thông tin xe ra */}
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Thông tin xe ra
              </h3>
              <NoDataImage />

              <DetailSection title="Chi tiết">
                <InfoRow
                  icon={<span className="text-blue-600">🚗</span>}
                  label="Biển số"
                  value={data.plateNumber || 'N/A'}
                />
                <InfoRow
                  icon={<span className="text-green-600">📋</span>}
                  label="Định danh"
                  value={data.accessKeyName || 'N/A'}
                />
                <InfoRow
                  icon={<span className="text-purple-600">💰</span>}
                  label="Tổng phí"
                  value={formatCurrency(data.amount || 0)}
                />
                <InfoRow
                  icon={<span className="text-red-600">💸</span>}
                  label="Giảm giá"
                  value={formatCurrency(data.amount || 0)}
                />
                <InfoRow
                  icon={<span className="text-orange-600">👤</span>}
                  label="Người tạo"
                  value={data.createdBy || 'admin'}
                />
                <InfoRow
                  icon={<span className="text-red-600">⏰</span>}
                  label="Giờ ra"
                  value={formatDate(data.createdUtc)}
                />
                <InfoRow
                  icon={<span className="text-indigo-600">🔄</span>}
                  label="Lần ra"
                  value="Không có dữ liệu"
                />
                <InfoRow
                  icon={<span className="text-gray-600">📝</span>}
                  label="Ghi chú"
                  value=""
                />
              </DetailSection>
            </div>
          </div>

          {/* Chi tiết thanh toán trả trước */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Chi tiết thanh toán trả trước (0)
            </h3>
            <div className="bg-gray-50 rounded-lg p-8">
              <div className="text-center py-4 text-gray-500">
                <span className="text-3xl mb-2 block">💳</span>
                <p className="text-sm">Không có dữ liệu</p>
              </div>
            </div>
          </div>

          {/* Thanh toán khi xe ra */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Thanh toán khi xe ra
            </h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-2">
                <InfoRow
                  icon={<span className="text-green-600">💵</span>}
                  label="Tiền mặt"
                  value={
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {formatCurrency(data.amount || 0)}
                      </span>
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        Thành công
                      </span>
                    </div>
                  }
                />
                <InfoRow
                  icon={<span className="text-blue-600">📅</span>}
                  label="Ngày giờ"
                  value={formatDate(data.createdUtc)}
                />
              </div>
            </div>
          </div>
        </div>
      </CustomModal>
    )
  },
)

VoucherUsageDetailModal.displayName = 'VoucherUsageDetailModal'
