import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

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

// Confirm dialog for lock/unlock identity action
export function ConfirmLockDialog({
  open,
  onOpenChange,
  onConfirm,
  loading,
  isLocking,
  identityName,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onConfirm: () => void
  loading?: boolean
  isLocking: boolean
  identityName: string
}) {
  const title = isLocking ? 'Xác nhận khoá định danh' : 'Xác nhận mở khoá định danh'
  const message = isLocking
    ? `Bạn có chắc chắn muốn khoá định danh "${identityName}" không?`
    : `Bạn có chắc chắn muốn mở khoá định danh "${identityName}" không?`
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

export default ConfirmDeleteDialog
