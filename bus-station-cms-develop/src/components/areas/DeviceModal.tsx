import React, { useCallback, useEffect, useState } from 'react'
import { Settings } from 'lucide-react'

import type { CategoryType, DeviceItem, DeviceStatus } from '@/mock-store'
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

interface DeviceModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (device: Partial<DeviceItem>) => void
  editingDevice: DeviceItem | null
  categoryType: CategoryType
}

const DeviceModal: React.FC<DeviceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingDevice,
  categoryType,
}) => {
  const [formData, setFormData] = useState<{
    name: string
    areaId: string | null
    status: DeviceStatus
    location: string
  }>({
    name: '',
    areaId: null,
    status: 'active',
    location: '',
  })

  // React Query hooks
  const { data: areas = [], isLoading: areasLoading } = useDeviceAreas()

  // Chuyển đổi areas thành options cho SearchableSelect
  const areaOptions = React.useMemo(() => {
    return areas.map((area) => ({
      value: area.id,
      label: area.area_name,
    }))
  }, [areas])

  // Reset form khi modal mở/đóng hoặc editingDevice thay đổi
  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: editingDevice?.name || '',
        areaId: editingDevice?.areaId || null,
        status: editingDevice?.status || 'active',
        location: editingDevice?.location || '',
      })
    } else {
      setFormData({ name: '', areaId: null, status: 'active', location: '' })
    }
  }, [isOpen, editingDevice])

  const handleInputChange = useCallback(
    (field: string, value: string | null) => {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }))
    },
    [],
  )

  const handleSave = useCallback(() => {
    if (!formData.name.trim() || !formData.areaId) return

    const deviceData: Partial<DeviceItem> = {
      name: formData.name.trim(),
      areaId: formData.areaId,
      status: formData.status,
      location:
        formData.location.trim() ||
        areas.find((area) => area.id === formData.areaId)?.area_name ||
        'Không xác định',
      categoryType,
    }

    // Thêm id nếu đang edit
    if (editingDevice) {
      deviceData.id = editingDevice.id
    }

    onSave(deviceData)
  }, [formData, editingDevice, categoryType, areas, onSave])

  const handleCancel = useCallback(() => {
    onClose()
  }, [onClose])

  const isEditing = !!editingDevice

  const statusOptions = [
    { value: 'active', label: 'Hoạt động' },
    { value: 'inactive', label: 'Ngừng hoạt động' },
    { value: 'maintenance', label: 'Bảo trì' },
  ]

  const categoryLabels = {
    door: 'Cửa ra vào',
    elevator: 'Thang máy',
    camera: 'Camera',
    vehicle: 'Phương tiện',
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            {isEditing
              ? `Sửa ${categoryLabels[categoryType]}`
              : `Thêm ${categoryLabels[categoryType]} mới`}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4 overflow-y-auto">
          {/* Chọn khu vực */}
          <div className="space-y-2">
            <Label>
              Khu vực <span className="text-red-500">*</span>
            </Label>
            {areasLoading ? (
              <div className="h-64 border rounded p-2 flex items-center justify-center text-gray-500">
                Đang tải danh sách khu vực...
              </div>
            ) : (
              <SearchableSelect
                options={areaOptions}
                value={formData.areaId || ''}
                onValueChange={(value) =>
                  handleInputChange('areaId', value || null)
                }
                placeholder="Chọn khu vực..."
                searchPlaceholder="Tìm kiếm khu vực..."
                emptyMessage="Không tìm thấy khu vực phù hợp."
              />
            )}
          </div>

          {/* Tên thiết bị */}
          <div className="space-y-2">
            <Label htmlFor="device-name">
              Tên thiết bị <span className="text-red-500">*</span>
            </Label>
            <Input
              id="device-name"
              placeholder={`Nhập tên ${categoryLabels[categoryType].toLowerCase()}...`}
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="w-full"
            />
          </div>

          {/* Vị trí */}
          <div className="space-y-2">
            <Label htmlFor="device-location">Vị trí</Label>
            <Input
              id="device-location"
              placeholder="Nhập vị trí cụ thể (tùy chọn)..."
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              className="w-full"
            />
          </div>

          {/* Trạng thái */}
          <div className="space-y-2">
            <Label>Trạng thái</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => handleInputChange('status', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn trạng thái" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            Hủy
          </Button>
          <Button
            onClick={handleSave}
            disabled={!formData.name.trim() || !formData.areaId}
          >
            {isEditing ? 'Cập nhật' : 'Thêm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default React.memo(DeviceModal)
