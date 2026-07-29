import React from 'react'
import type { BlacklistedVehicle } from '@/types/blacklisted-vehicle.types'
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

interface DeleteConfirmationDialogProps {
  vehicle: BlacklistedVehicle | null
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  isDeleting?: boolean
}

const DeleteConfirmationDialog: React.FC<DeleteConfirmationDialogProps> = ({
  vehicle,
  isOpen,
  onClose,
  onConfirm,
  isDeleting = false,
}) => {
  if (!vehicle) return null

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xác nhận xóa phương tiện</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <div>
              Bạn có chắc chắn muốn xóa phương tiện khỏi danh sách cấm không?
            </div>
            <div className="bg-gray-50 p-3 rounded-md">
              <div className="font-semibold">Biển số: {vehicle.code}</div>
              {vehicle.note && (
                <div className="text-sm text-gray-600 mt-1">
                  Ghi chú: {vehicle.note}
                </div>
              )}
            </div>
            <div className="text-red-600 text-sm">
              ⚠️ Hành động này không thể hoàn tác
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>
            Hủy
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
          >
            {isDeleting ? 'Đang xóa...' : 'Xóa'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default DeleteConfirmationDialog