import React, { memo, useCallback, useEffect, useState } from 'react'
import {
  Clock,
  DollarSign,
  Edit2,
  Settings,
  Ticket,
  Trash2,
} from 'lucide-react'
import type { Voucher } from '@/types/voucher.types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { formatCurrency } from '@/utils/currencyFormatter'
import { cn } from '@/lib/utils'

interface VoucherCardProps {
  voucher: Voucher
  index: number
  onEdit: (voucher: Voucher) => void
  onDelete: (id: string) => void
  onToggleStatus: (id: string, enabled: boolean) => void
}

/**
 * Component hiển thị voucher dưới dạng card
 * Tối ưu hóa với React.memo để tránh re-render không cần thiết
 */
export const VoucherCard: React.FC<VoucherCardProps> = memo(
  ({ voucher, index, onEdit, onDelete, onToggleStatus }) => {
    // Local state cho optimistic update - UI phản hồi ngay lập tức
    const [localEnabled, setLocalEnabled] = useState(voucher.enabled)
    const [isLocalToggling, setIsLocalToggling] = useState(false)

    // Sync local state với voucher prop khi voucher thay đổi từ bên ngoài
    useEffect(() => {
      setLocalEnabled(voucher.enabled)
    }, [voucher.enabled])

    // Helper function để lấy attribute value
    const getAttribute = useCallback(
      (code: string): string => {
        const attr = voucher.attributes.find((a) => a.code === code)
        return attr ? String(attr.value) : ''
      },
      [voucher.attributes],
    )

    // Handlers được memoized
    const handleEdit = useCallback(() => {
      onEdit(voucher)
    }, [voucher, onEdit])

    const handleDelete = useCallback(() => {
      onDelete(voucher.id)
    }, [voucher.id, onDelete])

    // Handler toggle status với optimistic update
    const handleToggle = useCallback(
      async (checked: boolean) => {
        // Optimistic update: update UI ngay lập tức
        setLocalEnabled(checked)
        setIsLocalToggling(true)

        try {
          // Gọi API để update thực tế
          await onToggleStatus(voucher.id, checked)
        } catch (error) {
          // Nếu API fail, revert lại trạng thái ban đầu
          setLocalEnabled(!checked)
          console.error('Failed to toggle voucher status:', error)
        } finally {
          setIsLocalToggling(false)
        }
      },
      [voucher.id, onToggleStatus],
    )

    // Format ngày tạo
    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    }

    // Lấy thông tin từ attributes
    const voucherType = getAttribute('type')
    const discountAmount = Number(getAttribute('cash')) || 0
    const timeDiscount = Number(getAttribute('time')) || 0
    const fromTimeOfDay = getAttribute('from_time_of_day')
    const toTimeOfDay = getAttribute('to_time_of_day')
    const fromDate = getAttribute('from_date')
    const toDate = getAttribute('to_date')

    // Xác định loại giảm giá và hiển thị tương ứng
    const getDiscountDisplay = () => {
      if (timeDiscount > 0) {
        return `${timeDiscount} phút`
      }
      if (discountAmount > 0) {
        return `${formatCurrency(discountAmount)}`
      }
      return '0'
    }

    // Xác định hiển thị khung thời gian
    const getTimeDisplayText = () => {
      // Nếu không có thời gian hoặc thời gian là 00:00 - 23:59 thì hiển thị "Cả ngày"
      if (
        !fromTimeOfDay ||
        !toTimeOfDay ||
        (fromTimeOfDay === '00:00' && toTimeOfDay === '23:59')
      ) {
        return 'Cả ngày'
      }
      return `${fromTimeOfDay} ➜ ${toTimeOfDay}`
    }

    // Format dates với time - hiển thị ngày trước giờ sau
    const formatDateTimeRange = (fromDateStr: string, toDateStr: string) => {
      if (!fromDateStr || !toDateStr) return ''
      try {
        const _fromDate = new Date(fromDateStr)
        const _toDate = new Date(toDateStr)

        // Format thủ công để đảm bảo ngày trước giờ sau
        const formatDateTime = (date: Date) => {
          const day = String(date.getDate()).padStart(2, '0')
          const month = String(date.getMonth() + 1).padStart(2, '0')
          const year = date.getFullYear()
          const hour = String(date.getHours()).padStart(2, '0')
          const minute = String(date.getMinutes()).padStart(2, '0')

          return `${day}/${month}/${year} ${hour}:${minute}`
        }

        return `${formatDateTime(_fromDate)} ➜ ${formatDateTime(_toDate)}`
      } catch (e) {
        return `${fromDateStr} ➜ ${toDateStr}`
      }
    }

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="px-4">
          {/* Header: Tiêu đề, ngày tạo và action buttons */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h3 className="font-semibold text-[#00b8d9] text-lg">
                  {index + 1}. {voucher.name}
                </h3>
              </div>

              <p className="text-xs text-gray-400 font-semibold">
                Ngày tạo {formatDate(voucher.createdUtc)}
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    style={
                      {
                        // Force override với inline styles - sử dụng localEnabled cho phản hồi ngay
                        '--switch-bg': localEnabled ? '#3b82f6' : '#d1d5db',
                        '--switch-thumb': '#ffffff',
                      } as React.CSSProperties
                    }
                    className={cn(
                      // Apply CSS variables với selector mạnh
                      '[&_button]:bg-[var(--switch-bg)] [&_button]:border-0',
                      '[&_span]:bg-[var(--switch-thumb)] [&_span]:shadow-sm',
                      isLocalToggling && 'opacity-50',
                    )}
                  >
                    <Switch
                      checked={localEnabled}
                      onCheckedChange={handleToggle}
                      disabled={isLocalToggling}
                      className="shadow-sm"
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  {localEnabled ? 'Tắt hoạt động' : 'Bật hoạt động'}
                </TooltipContent>
              </Tooltip>

              {/* Edit */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleEdit}
                    className="h-8 w-8 text-blue-600"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Chỉnh sửa</TooltipContent>
              </Tooltip>

              {/* Delete */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleDelete}
                    className="h-8 w-8 text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Xóa</TooltipContent>
              </Tooltip>
            </div>
          </div>

          {/* Content: Layout horizontal giống ảnh */}
          <div className="grid grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 items-start">
            {/* Cột 1: Loại voucher */}
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <span className="text-sm font-medium text-gray-700">
                {voucherType === 'REUSEABLE'
                  ? 'Có thể dùng nhiều lần'
                  : 'Có thể dùng một lần'}
              </span>
            </div>

            {/* Cột 2: Loại giảm giá */}
            <div className="flex items-center gap-2">
              <div className="text-sm text-gray-600 font-medium">
                <div className="flex flex-row items-center gap-1">
                  <Ticket className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <p>
                    {voucher.attributes.some((attr) => attr.code === 'cash')
                      ? 'Giảm theo số tiền'
                      : voucher.attributes.some((attr) => attr.code === 'time')
                        ? 'Giảm thời gian gửi xe'
                        : 'Không xác định'}
                  </p>
                </div>
                <div className="flex flex-row items-center gap-1">
                  {voucher.attributes.some((attr) => attr.code === 'time') ? (
                    <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  ) : (
                    <DollarSign className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <p className="text-sm font-medium text-gray-700">
                    {getDiscountDisplay()}
                  </p>
                </div>
              </div>
            </div>

            {/* Cột 3: Mã voucher */}
            <div className="text-sm">
              <div className="font-medium text-gray-600">Mã</div>
              <code className=" truncate font-semibold text-[#063ba7]">
                {voucher.vouchers?.[0]}
              </code>
            </div>

            {/* Cột 4: Khung thời gian sử dụng */}
            <div className="text-sm">
              <div className="font-medium text-gray-500">
                Khung thời gian sử dụng trong ngày
              </div>
              <div className="font-semibold text-gray-800">
                {getTimeDisplayText()}
              </div>
            </div>

            {/* Cột 5: Hạn sử dụng */}
            <div className="text-sm">
              <div className="text-muted-foreground ">Hạn sử dụng</div>
              <div className="font-medium">
                {formatDateTimeRange(fromDate, toDate)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  },
)

VoucherCard.displayName = 'VoucherCard'
