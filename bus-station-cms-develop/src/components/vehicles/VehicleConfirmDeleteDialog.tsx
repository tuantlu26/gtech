import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface VehicleConfirmDeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  loading?: boolean
  vehicleName?: string
}

/**
 * Dialog xác nhận xóa vehicle
 */
export const VehicleConfirmDeleteDialog: React.FC<
  VehicleConfirmDeleteDialogProps
> = ({ open, onOpenChange, onConfirm, loading = false, vehicleName }) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Xác nhận xóa phương tiện</DialogTitle>
          <DialogDescription>
            Bạn có chắc chắn muốn xóa phương tiện{' '}
            <span className="font-semibold">{vehicleName || 'này'}</span> không?
            <br />
            Hành động này không thể hoàn tác.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Hủy
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={loading}>
            {loading ? 'Đang xóa...' : 'Xóa'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
