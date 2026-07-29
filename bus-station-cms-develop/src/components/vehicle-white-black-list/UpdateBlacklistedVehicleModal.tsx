import React, { useCallback, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { BlacklistedVehicle, UpdateBlacklistedVehicleFormData } from '@/types/blacklisted-vehicle.types'
import { blacklistedVehicleService } from '@/lib/blacklisted-vehicle-service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface UpdateBlacklistedVehicleModalProps {
  vehicle: BlacklistedVehicle | null
  isOpen: boolean
  onClose: () => void
}

const UpdateBlacklistedVehicleModal: React.FC<UpdateBlacklistedVehicleModalProps> = ({
  vehicle,
  isOpen,
  onClose,
}) => {
  const queryClient = useQueryClient()

  // State cho form data
  const [formData, setFormData] = useState<UpdateBlacklistedVehicleFormData>({
    code: vehicle?.code || '',
    note: vehicle?.note || '',
  })

  // State cho form validation
  const [errors, setErrors] = useState<{
    code?: string
  }>({})

  // Mutation để update vehicle
  const updateMutation = useMutation({
    mutationFn: async (data: UpdateBlacklistedVehicleFormData) => {
      if (!vehicle) throw new Error('Không tìm thấy thông tin phương tiện')

      return blacklistedVehicleService.updateBlacklistedVehicle({
        id: vehicle.id,
        code: data.code,
        note: data.note,
      })
    },
    onSuccess: () => {
      // Refresh data sau khi update thành công
      queryClient.invalidateQueries({ queryKey: ['blacklisted-vehicles'] })

      toast.success('Cập nhật thành công! Thông tin phương tiện đã được cập nhật')

      onClose()
    },
    onError: (error) => {
      toast.error(error.message || 'Có lỗi xảy ra khi cập nhật phương tiện')
    },
  })

  // Validate form
  const validateForm = useCallback((): boolean => {
    const newErrors: { code?: string } = {}

    if (!formData.code.trim()) {
      newErrors.code = 'Biển số là bắt buộc'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData])

  // Handle form submit
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    updateMutation.mutate(formData)
  }, [formData, validateForm, updateMutation])

  // Handle input change
  const handleInputChange = useCallback((field: keyof UpdateBlacklistedVehicleFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))

    // Clear error khi user bắt đầu nhập
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }, [errors])

  // Reset form khi modal mở/đóng
  React.useEffect(() => {
    if (isOpen && vehicle) {
      setFormData({
        code: vehicle.code,
        note: vehicle.note,
      })
      setErrors({})
    }
  }, [isOpen, vehicle])

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Cập nhật phương tiện bị cấm</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">
              Biển số <span className="text-red-500">*</span>
            </Label>
            <Input
              id="code"
              type="text"
              placeholder="Nhập biển số"
              value={formData.code}
              onChange={(e) => handleInputChange('code', e.target.value)}
              className={errors.code ? 'border-red-500' : ''}
            />
            {errors.code && (
              <p className="text-sm text-red-500">{errors.code}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Ghi chú</Label>
            <Textarea
              id="note"
              placeholder="Nhập ghi chú (tùy chọn)"
              value={formData.note}
              onChange={(e) => handleInputChange('note', e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={updateMutation.isPending}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default UpdateBlacklistedVehicleModal