import React from 'react'
import { CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CustomModal } from '@/components/ui/custom-modal'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { useAccessKeyRenewal } from '@/hooks/useAccessKeyRenewal'

interface RenewalModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  vehicleId: string
  onRenewalSuccess: () => void
}

interface RenewalFormData {
  newExpiryDate: Date | undefined
  amount: number
}

/**
 * Modal gia hạn lại phương tiện với form có 2 field:
 * - Ngày hết hạn mới
 * - Phí
 */
export const RenewalModal: React.FC<RenewalModalProps> = ({
  open,
  onOpenChange,
  vehicleId,
  onRenewalSuccess,
}) => {
  const [formData, setFormData] = React.useState<RenewalFormData>({
    newExpiryDate: undefined,
    amount: 0,
  })

  // Sử dụng hook gia hạn lại
  const renewalMutation = useAccessKeyRenewal()

  // Reset form khi modal đóng/mở
  React.useEffect(() => {
    if (open) {
      setFormData({
        newExpiryDate: undefined,
        amount: 0,
      })
    }
  }, [open])

  const handleSubmit = React.useCallback(async () => {
    // Validation
    if (!formData.newExpiryDate) {
      toast.error('Vui lòng chọn ngày hết hạn mới')
      return
    }

    if (!formData.amount || formData.amount <= 0) {
      toast.error('Vui lòng nhập phí gia hạn')
      return
    }

    // Kiểm tra ngày hết hạn phải lớn hơn ngày hiện tại
    if (formData.newExpiryDate <= new Date()) {
      toast.error('Ngày hết hạn mới phải lớn hơn ngày hiện tại')
      return
    }

    try {
      // Gọi API gia hạn lại
      await renewalMutation.mutateAsync({
        vehicleId,
        newExpiryDate: formData.newExpiryDate,
        amount: formData.amount,
      })

      toast.success('Gia hạn phương tiện thành công!')
      onRenewalSuccess()
      onOpenChange(false)
    } catch (error: any) {
      console.error('Renewal error:', error)
      toast.error(error.message || 'Có lỗi xảy ra khi gia hạn phương tiện')
    }
  }, [formData, vehicleId, onRenewalSuccess, onOpenChange, renewalMutation])

  const handleCancel = () => {
    onOpenChange(false)
  }

  return (
    <CustomModal
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title="Gia hạn lại"
      className="w-[400px]"
    >
      <div className="space-y-6 p-6">
        {/* Ngày hết hạn mới */}
        <div className="space-y-2">
          <Label htmlFor="newExpiryDate" className="text-sm font-medium">
            Ngày hết hạn mới <span className="text-red-500">*</span>
          </Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'w-full justify-start text-left font-normal',
                  !formData.newExpiryDate && 'text-muted-foreground',
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {formData.newExpiryDate ? (
                  format(formData.newExpiryDate, 'dd/MM/yyyy', { locale: vi })
                ) : (
                  <span>Ngày hết hạn</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={formData.newExpiryDate}
                onSelect={(date) =>
                  setFormData((prev) => ({ ...prev, newExpiryDate: date }))
                }
                initialFocus
                locale={vi}
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Phí */}
        <div className="space-y-2">
          <Label htmlFor="amount" className="text-sm font-medium">
            Phí <span className="text-red-500">*</span>
          </Label>
          <Input
            id="amount"
            type="number"
            placeholder="0"
            value={formData.amount || ''}
            onChange={(e) => {
              const value = parseInt(e.target.value) || 0
              setFormData((prev) => ({ ...prev, amount: value }))
            }}
            min="0"
            step="1000"
            className="w-full"
          />
        </div>

        {/* Action buttons */}
        <div className="flex justify-end gap-2 pt-4">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={renewalMutation.isPending}
          >
            Đặt lại
          </Button>
          <Button onClick={handleSubmit} disabled={renewalMutation.isPending}>
            {renewalMutation.isPending ? 'Đang xử lý...' : 'Lưu'}
          </Button>
        </div>
      </div>
    </CustomModal>
  )
}
