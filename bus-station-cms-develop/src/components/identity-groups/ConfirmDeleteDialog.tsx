import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

// Confirm dialog for delete action
export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  onConfirm,
  loading,
  title = 'Xác nhận xoá',
  message = 'Bạn có chắc chắn muốn xoá mục này không?',
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onConfirm: () => void
  loading?: boolean
  title?: string
  message?: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div>{message}</div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Huỷ
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={loading}>
            Xoá
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// Confirm dialog for lock/unlock action
export function ConfirmLockDialog({
  open,
  onOpenChange,
  onConfirm,
  loading,
  isLocking,
  groupName,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onConfirm: () => void
  loading?: boolean
  isLocking: boolean
  groupName: string
}) {
  const title = isLocking ? 'Xác nhận khoá nhóm' : 'Xác nhận mở khoá nhóm'
  const message = isLocking
    ? `Bạn có chắc chắn muốn khoá nhóm định danh "${groupName}" không?`
    : `Bạn có chắc chắn muốn mở khoá nhóm định danh "${groupName}" không?`
  const buttonText = isLocking ? 'Khoá' : 'Mở khoá'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div>{message}</div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Huỷ
          </Button>
          <Button
            variant={isLocking ? "destructive" : "default"}
            onClick={onConfirm}
            disabled={loading}
          >
            {buttonText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// Export default as ConfirmDeleteDialog for backward compatibility
export default ConfirmDeleteDialog
