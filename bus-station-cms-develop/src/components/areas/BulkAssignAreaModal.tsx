import React from 'react'
import AreaTreeSelectorV2 from './AreaTreeSelectorV2'
import { useDeviceAreas } from '@/hooks/useDeviceAreas'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

interface BulkAssignAreaModalProps {
  isOpen: boolean
  onClose: () => void
  onAssign: (areaId: string) => void
  isLoading?: boolean
}

const BulkAssignAreaModal: React.FC<BulkAssignAreaModalProps> = ({
  isOpen,
  onClose,
  onAssign,
  isLoading = false,
}) => {
  const { data: areas = [] } = useDeviceAreas()
  const [selectedAreaId, setSelectedAreaId] = React.useState<string | null>(
    null,
  )

  // Reset selection when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setSelectedAreaId(null)
    }
  }, [isOpen])

  const handleAssign = () => {
    if (selectedAreaId) {
      onAssign(selectedAreaId)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Chọn khu vực để gán camera</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          <AreaTreeSelectorV2
            areas={areas}
            selectedAreaId={selectedAreaId}
            onSelectArea={setSelectedAreaId}
            placeholder="Chọn khu vực..."
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Huỷ
          </Button>
          <Button
            onClick={handleAssign}
            disabled={!selectedAreaId || isLoading}
          >
            {isLoading ? 'Đang xử lý...' : 'Xác nhận'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default React.memo(BulkAssignAreaModal)
