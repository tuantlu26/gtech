import React, { memo } from 'react'
import type { Voucher } from '@/types/voucher.types'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface ConfirmDeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  voucher?: Voucher | null
  onConfirm: () => void
  loading?: boolean
}

/**
 * Dialog xác nhận xóa voucher
 * Tối ưu hóa với React.memo để tránh re-render không cần thiết
 */
export const ConfirmDeleteDialog: React.FC<ConfirmDeleteDialogProps> = memo(
  ({ open, onOpenChange, voucher, onConfirm, loading }) => {
    if (!voucher) return null

    return (
      <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa voucher</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa voucher{' '}
              <span className="font-semibold">"{voucher.name}"</span> không?
              <br />
              <br />
              Hành động này không thể hoàn tác. Voucher sẽ bị xóa vĩnh viễn khỏi
              hệ thống.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={onConfirm}
              disabled={loading}
              className="bg-red-600 hover:bg-red-700"
            >
              {loading ? 'Đang xóa...' : 'Xóa voucher'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  },
)

ConfirmDeleteDialog.displayName = 'ConfirmDeleteDialog'
