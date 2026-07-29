import React, { useCallback, useMemo } from 'react'
import { AlertTriangle, Trash2 } from 'lucide-react'

import type { DeviceItem } from '@/mock-store'
import { useDeviceAreas } from '@/hooks/useDeviceAreas'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'

interface DeleteDeviceModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  devices: Array<DeviceItem>
  isLoading?: boolean
}

// Status badge styling
const getStatusBadge = (status: string) => {
  const styles = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    maintenance: 'bg-yellow-100 text-yellow-800',
  }

  const labels = {
    active: 'Hoạt động',
    inactive: 'Ngừng hoạt động',
    maintenance: 'Bảo trì',
  }

  return (
    <Badge className={styles[status as keyof typeof styles]}>
      {labels[status as keyof typeof labels]}
    </Badge>
  )
}

const DeleteDeviceModal: React.FC<DeleteDeviceModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  devices,
  isLoading = false,
}) => {
  // Hook để lấy danh sách khu vực
  const { data: areas = [] } = useDeviceAreas()

  // Lấy tên khu vực từ areas data
  const getAreaName = useCallback(
    (areaId: string) => {
      if (!areas.length) return 'Đang tải...'
      const area = areas.find((area) => area.id === areaId)
      return area?.area_name || 'Không xác định'
    },
    [areas],
  )

  // Lấy tên thiết bị dựa trên category
  const getDeviceTypeName = useCallback(() => {
    if (!devices.length) return 'Thiết bị'
    const device = devices[0]
    return device.categoryType === 'door' ? 'Cửa ra vào' : 'Camera'
  }, [devices])

  // Thông tin hiển thị
  const modalInfo = useMemo(() => {
    const deviceType = getDeviceTypeName()
    const isMultiple = devices.length > 1

    return {
      title: isMultiple
        ? `Xóa ${devices.length} ${deviceType.toLowerCase()}`
        : `Xóa ${deviceType.toLowerCase()}`,
      description: isMultiple
        ? `Bạn có chắc chắn muốn xóa ${devices.length} ${deviceType.toLowerCase()} đã chọn? Hành động này không thể hoàn tác.`
        : `Bạn có chắc chắn muốn xóa ${deviceType.toLowerCase()} "${devices[0]?.name}"? Hành động này không thể hoàn tác.`,
      confirmText: isMultiple
        ? `Xóa ${devices.length} thiết bị`
        : 'Xóa thiết bị',
    }
  }, [devices, getDeviceTypeName])

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            <span>{modalInfo.title}</span>
          </DialogTitle>
          <DialogDescription className="text-left">
            {modalInfo.description}
          </DialogDescription>
        </DialogHeader>

        {/* Danh sách thiết bị sẽ bị xóa */}
        {devices.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-700">
              Thiết bị sẽ bị xóa:
            </h4>
            <div className="max-h-48 overflow-y-auto space-y-2">
              {devices.map((device) => (
                <div
                  key={device.id}
                  className="p-3 border border-gray-200 rounded-md bg-gray-50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{device.name}</p>
                      <p className="text-xs text-gray-500">
                        {getAreaName(device.areaId)} • {device.location}
                      </p>
                    </div>
                    <div className="ml-2">{getStatusBadge(device.status)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <DialogFooter className="pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <Trash2 className="h-4 w-4" />
            {isLoading ? 'Đang xóa...' : modalInfo.confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default React.memo(DeleteDeviceModal)
