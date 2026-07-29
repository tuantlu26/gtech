import React from 'react'
import { Trash2 } from 'lucide-react'
import type { Entry } from '@/lib/parking-service/types/entry-exit.types'
import { Button } from '@/components/ui/button'
import { CustomModal } from '@/components/ui/custom-modal'

interface DeleteEntryDialogProps {
  isOpen: boolean
  onClose: () => void
  entry: Entry | null
  onConfirm: () => void
  isLoading?: boolean
}

/**
 * Dialog xác nhận xóa entry
 */
const DeleteEntryDialog = React.memo<DeleteEntryDialogProps>(
  ({ isOpen, onClose, entry, onConfirm, isLoading = false }) => {
    return (
      <CustomModal
        isOpen={isOpen}
        onClose={onClose}
        title="Xác nhận xóa"
        className="w-full max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
            <Trash2 className="w-6 h-6 text-red-600" />
          </div>

          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900">
              Xóa xe Định danh
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Bạn có chắc chắn muốn xóa định danh{' '}
              <span className="font-semibold text-gray-900">
                {entry?.accessKey?.code || 'N/A'}
              </span>{' '}
              không? Hành động này không thể hoàn tác.
            </p>
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose} disabled={isLoading}>
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={onConfirm}
              disabled={isLoading}
            >
              {isLoading ? 'Đang xóa...' : 'Xóa'}
            </Button>
          </div>
        </div>
      </CustomModal>
    )
  },
)

DeleteEntryDialog.displayName = 'DeleteEntryDialog'

export default DeleteEntryDialog
