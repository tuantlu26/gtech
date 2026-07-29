import React, { useCallback, useState } from 'react'

import type { DeviceItem, DeviceStatus } from '@/mock-store'
import { useDeviceAreas } from '@/hooks/useDeviceAreas'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import SearchableSelect from '@/components/ui/searchable-select'

interface AddCameraModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (deviceData: Partial<DeviceItem>) => void
  isLoading?: boolean
}

// Tùy chọn trạng thái thiết bị
const STATUS_OPTIONS = [
  { value: 'active', label: 'Hoạt động' },
  { value: 'maintenance', label: 'Bảo trì' },
  { value: 'inactive', label: 'Ngừng hoạt động' },
] as const

const AddCameraModal: React.FC<AddCameraModalProps> = ({
  isOpen,
  onClose,
  onSave,
  isLoading = false,
}) => {
  // State cho form data
  const [formData, setFormData] = useState({
    name: '',
    areaId: '',
    status: 'active' as DeviceStatus,
    location: '',
  })

  // State cho validation errors
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Hook để lấy danh sách khu vực
  const { data: areas = [] } = useDeviceAreas()

  // Chuyển đổi areas thành options cho SearchableSelect
  const areaOptions = React.useMemo(() => {
    return areas.map((area) => ({
      value: area.id,
      label: area.area_name,
    }))
  }, [areas])

  // Xử lý thay đổi input
  const handleInputChange = useCallback(
    (field: string, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }))

      // Clear error khi user bắt đầu nhập
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: '' }))
      }
    },
    [errors],
  )

  // Validate form trước khi submit
  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Tên thiết bị không được để trống'
    }

    if (!formData.areaId) {
      newErrors.areaId = 'Vui lòng chọn khu vực'
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Vị trí không được để trống'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData])

  // Xử lý submit form
  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()

      if (!validateForm()) {
        return
      }

      // Tạo device data để gửi lên
      const deviceData: Partial<DeviceItem> = {
        name: formData.name.trim(),
        areaId: formData.areaId,
        categoryType: 'camera',
        status: formData.status,
        location: formData.location.trim(),
      }

      onSave(deviceData)
    },
    [formData, validateForm, onSave],
  )

  // Reset form khi modal đóng
  const handleClose = useCallback(() => {
    setFormData({
      name: '',
      areaId: '',
      status: 'active',
      location: '',
    })
    setErrors({})
    onClose()
  }, [onClose])

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span>Thêm camera mới</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Tên thiết bị */}
          <div className="space-y-2">
            <Label htmlFor="device-name" className="text-sm font-medium">
              Tên thiết bị <span className="text-red-500">*</span>
            </Label>
            <Input
              id="device-name"
              placeholder="Nhập tên camera..."
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name}</p>
            )}
          </div>

          {/* Chọn khu vực */}
          <div className="space-y-2">
            <Label htmlFor="area-select" className="text-sm font-medium">
              Khu vực <span className="text-red-500">*</span>
            </Label>
            <SearchableSelect
              options={areaOptions}
              value={formData.areaId}
              onValueChange={(value) => handleInputChange('areaId', value)}
              placeholder="Chọn khu vực..."
              searchPlaceholder="Tìm kiếm khu vực..."
              emptyMessage="Không tìm thấy khu vực phù hợp."
              error={!!errors.areaId}
            />
            {errors.areaId && (
              <p className="text-sm text-red-500">{errors.areaId}</p>
            )}
          </div>

          {/* Vị trí */}
          <div className="space-y-2">
            <Label htmlFor="location" className="text-sm font-medium">
              Vị trí <span className="text-red-500">*</span>
            </Label>
            <Input
              id="location"
              placeholder="Nhập vị trí camera..."
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              className={errors.location ? 'border-red-500' : ''}
            />
            {errors.location && (
              <p className="text-sm text-red-500">{errors.location}</p>
            )}
          </div>

          {/* Trạng thái */}
          <div className="space-y-2">
            <Label htmlFor="status-select" className="text-sm font-medium">
              Trạng thái
            </Label>
            <Select
              value={formData.status}
              onValueChange={(value) =>
                handleInputChange('status', value as DeviceStatus)
              }
            >
              <SelectTrigger id="status-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Đang thêm...' : 'Thêm camera'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default React.memo(AddCameraModal)
