import React, { useCallback, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { CreateBlacklistedVehicleFormData } from '@/types/blacklisted-vehicle.types'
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

interface CreateBlacklistedVehicleModalProps {
  isOpen: boolean
  onClose: () => void
}

const CreateBlacklistedVehicleModal: React.FC<
  CreateBlacklistedVehicleModalProps
> = ({ isOpen, onClose }) => {
  const queryClient = useQueryClient()

  // State cho form data
  const [formData, setFormData] = useState<CreateBlacklistedVehicleFormData>({
    code: '',
    note: '',
  })

  // State cho form validation
  const [errors, setErrors] = useState<{
    code?: string
  }>({})

  // Mutation để create vehicle
  const createMutation = useMutation({
    mutationFn: async (data: CreateBlacklistedVehicleFormData) => {
      return blacklistedVehicleService.createBlacklistedVehicle({
        code: data.code,
        note: data.note,
      })
    },
    onSuccess: () => {
      // Refresh data sau khi create thành công
      queryClient.invalidateQueries({ queryKey: ['blacklisted-vehicles'] })

      toast.success('Tạo mới thành công! Đã thêm phương tiện vào danh sách cấm')

      // Reset form và đóng modal
      handleReset()
      onClose()
    },
    onError: (error) => {
      toast.error(error.message || 'Có lỗi xảy ra khi tạo phương tiện')
    },
  })

  // Validate form
  const validateForm = useCallback((): boolean => {
    const newErrors: { code?: string } = {}

    if (!formData.code.trim()) {
      newErrors.code = 'Vui lòng nhập biển số'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData])

  // Handle form submit
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      if (!validateForm()) return

      createMutation.mutate(formData)
    },
    [formData, validateForm, createMutation],
  )

  // Handle input change
  const handleInputChange = useCallback(
    (field: keyof CreateBlacklistedVehicleFormData, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }))

      // Clear error khi user bắt đầu nhập
      if (errors[field as keyof typeof errors]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }))
      }
    },
    [errors],
  )

  // Reset form
  const handleReset = useCallback(() => {
    setFormData({
      code: '',
      note: '',
    })
    setErrors({})
  }, [])

  // Handle close modal
  const handleClose = useCallback(() => {
    if (!createMutation.isPending) {
      handleReset()
      onClose()
    }
  }, [createMutation.isPending, handleReset, onClose])

  // Reset form khi modal mở
  React.useEffect(() => {
    if (isOpen) {
      handleReset()
    }
  }, [isOpen, handleReset])

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Thêm phương tiện vào danh sách cấm</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="create-code">
              Biển số <span className="text-red-500">*</span>
            </Label>
            <Input
              id="create-code"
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
            <Label htmlFor="create-note">Ghi chú</Label>
            <Textarea
              id="create-note"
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
              onClick={handleClose}
              disabled={createMutation.isPending}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Đang tạo...' : 'Tạo mới'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default CreateBlacklistedVehicleModal
