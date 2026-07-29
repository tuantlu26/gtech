import React, { useCallback, useEffect, useState } from 'react'
import { MoveRight } from 'lucide-react'
import type { DeviceItem } from '@/mock-store'
import { useDeviceAreas } from '@/hooks/useDeviceAreas'
import { useUpdateDevice } from '@/hooks/useDevices'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import SearchableSelect from '@/components/ui/searchable-select'

interface DeviceAreaTransferModalProps {
  isOpen: boolean
  onClose: () => void
  device: DeviceItem | null
  onTransferSuccess?: () => void
}

const DeviceAreaTransferModal: React.FC<DeviceAreaTransferModalProps> = ({
  isOpen,
  onClose,
  device,
  onTransferSuccess,
}) => {
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null)

  // React Query hooks
  const { data: areas = [], isLoading: areasLoading } = useDeviceAreas()
  const updateDeviceMutation = useUpdateDevice()

  // Chuyển đổi areas thành options cho SearchableSelect (loại bỏ area hiện tại)
  const areaOptions = React.useMemo(() => {
    if (!device) return []
    return areas
      .filter((area) => area.id !== device.areaId) // Loại bỏ area hiện tại
      .map((area) => ({
        value: area.id,
        label: area.area_name,
      }))
  }, [areas, device])

  // Lấy thông tin area hiện tại và area đích
  const currentArea = device
    ? areas.find((area) => area.id === device.areaId)
    : null
  const targetArea = selectedAreaId
    ? areas.find((area) => area.id === selectedAreaId)
    : null

  // Reset selected area khi modal mở/đóng
  useEffect(() => {
    if (isOpen) {
      setSelectedAreaId(null)
    }
  }, [isOpen])

  const handleTransfer = useCallback(async () => {
    if (!device || !selectedAreaId) return

    try {
      await updateDeviceMutation.mutateAsync({
        id: device.id,
        updates: {
          areaId: selectedAreaId,
          location: targetArea?.area_name || 'Không xác định',
        },
      })

      onTransferSuccess?.()
      onClose()
    } catch (error) {
      console.error('Lỗi khi chuyển thiết bị:', error)
    }
  }, [
    device,
    selectedAreaId,
    targetArea,
    updateDeviceMutation,
    onTransferSuccess,
    onClose,
  ])

  const handleCancel = useCallback(() => {
    onClose()
  }, [onClose])

  if (!device) return null

  const isTransferDisabled = !selectedAreaId || selectedAreaId === device.areaId
  const isLoading = updateDeviceMutation.isPending

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MoveRight className="h-5 w-5" />
            Chuyển thiết bị sang khu vực khác
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Thông tin thiết bị */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">
              Thiết bị được chọn
            </h3>
            <div className="space-y-1 text-sm">
              <p>
                <span className="font-medium">Tên:</span> {device.name}
              </p>
              <p>
                <span className="font-medium">Khu vực hiện tại:</span>{' '}
                {currentArea?.area_name || 'Không xác định'}
              </p>
              <p>
                <span className="font-medium">Vị trí:</span> {device.location}
              </p>
            </div>
          </div>

          {/* Chọn khu vực đích */}
          <div className="space-y-2">
            <Label>
              Chọn khu vực đích <span className="text-red-500">*</span>
            </Label>
            {areasLoading ? (
              <div className="h-32 border rounded p-2 flex items-center justify-center text-gray-500">
                Đang tải danh sách khu vực...
              </div>
            ) : (
              <SearchableSelect
                options={areaOptions}
                value={selectedAreaId || ''}
                onValueChange={(value) => setSelectedAreaId(value || null)}
                placeholder="Chọn khu vực đích..."
                searchPlaceholder="Tìm kiếm khu vực..."
                emptyMessage="Không tìm thấy khu vực phù hợp."
              />
            )}
          </div>

          {/* Xem trước thay đổi */}
          {selectedAreaId && targetArea && (
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-medium text-green-900 mb-2">
                Xem trước thay đổi
              </h3>
              <div className="flex items-center gap-4 text-sm">
                <div className="text-gray-600">
                  <span className="font-medium">Từ:</span>{' '}
                  {currentArea?.area_name || 'Không xác định'}
                </div>
                <MoveRight className="h-4 w-4 text-green-600" />
                <div className="text-green-700">
                  <span className="font-medium">Đến:</span>{' '}
                  {targetArea.area_name}
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={isLoading}>
            Hủy
          </Button>
          <Button
            onClick={handleTransfer}
            disabled={isTransferDisabled || isLoading}
          >
            {isLoading ? 'Đang chuyển...' : 'Chuyển thiết bị'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default React.memo(DeviceAreaTransferModal)
