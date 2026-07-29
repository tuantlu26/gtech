import React, { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { Entry } from '@/lib/parking-service/types/entry-exit.types'
import { CustomModal } from '@/components/ui/custom-modal'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useLanes } from '@/hooks/useParkingDevices'
import { useCreateExit } from '@/hooks/useExitVehicles'
import { useVoucherTypes } from '@/hooks/useVoucherTypes'
import { useVoucherDiscount } from '@/hooks/useVoucherDiscount'
import { LaneType } from '@/lib/parking-service/types'

interface ExitVehicleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  entry: Entry | null
  onSuccess?: () => void
}

/**
 * Component modal để ghi vé ra cho xe đang gửi
 */
export const ExitVehicleModal = React.memo(
  ({ open, onOpenChange, entry, onSuccess }: ExitVehicleModalProps) => {
    const [selectedLaneId, setSelectedLaneId] = useState<string>('')
    const [note, setNote] = useState<string>('')
    const [selectedVoucherId, setSelectedVoucherId] = useState<string>('')
    const [charCount, setCharCount] = useState(0)

    // Lấy danh sách làn ra
    const { data: lanes = [], isLoading: lanesLoading } = useLanes()
    const exitLanes = useMemo(
      () => lanes.filter((lane) => lane.laneType === LaneType.EXIT),
      [lanes],
    )

    // Lấy danh sách voucher types
    const { voucherOptions, isLoading: voucherLoading } = useVoucherTypes()

    // Hook áp dụng voucher discount
    const { applyVoucherDiscount } = useVoucherDiscount()

    // Hook tạo exit
    const createExitMutation = useCreateExit()

    // Xử lý thay đổi ghi chú
    const handleNoteChange = useCallback((value: string) => {
      if (value.length <= 100) {
        setNote(value)
        setCharCount(value.length)
      }
    }, [])

    // Xử lý thay đổi voucher
    const handleVoucherChange = useCallback((voucherId: string) => {
      setSelectedVoucherId(voucherId)
    }, [])

    // Xử lý lưu
    const handleSave = useCallback(async () => {
      if (!entry) {
        toast.error('Không có thông tin xe để ghi vé ra')
        return
      }

      if (!selectedLaneId) {
        toast.error('Vui lòng chọn làn ra')
        return
      }

      if (!note.trim()) {
        toast.error('Vui lòng nhập ghi chú')
        return
      }

      try {
        // Tạo ghi chú theo format yêu cầu
        const accessKeyInfo =
          entry.accessKey?.name ||
          entry.accessKey?.code ||
          entry.accessKeyId ||
          'Unknown'
        const computedNote = `GHI VÉ RA TRÊN WEB: ${note.trim()}, Định danh: ${accessKeyInfo}`

        const exitData = {
          deviceId: selectedLaneId,
          accessKeyId: entry.accessKeyId || entry.accessKey?.id || '',
          plateNumber: entry.plateNumber,
          ignoreValidator: true,
          note: computedNote,
        }

        await createExitMutation.mutateAsync(exitData)

        // Áp dụng voucher discount im lặng sau khi tạo exit thành công
        if (selectedVoucherId) {
          const selectedVoucher = voucherOptions.find(
            (v) => v.value === selectedVoucherId,
          )
          const accessKeyCode =
            entry.accessKey?.code || entry.accessKey?.id || entry.accessKeyId

          if (selectedVoucher && accessKeyCode) {
            // Gọi API discount im lặng - không cần await
            applyVoucherDiscount(selectedVoucher.code, accessKeyCode)
              .then(() => {
                console.log(
                  '🎫 Voucher discount applied silently after exit creation',
                )
              })
              .catch(() => {
                console.log(
                  '⚠️ Voucher discount failed silently after exit creation',
                )
              })
          }
        }

        toast.success('Ghi vé ra thành công!', {
          description: `Đã ghi vé ra cho xe ${entry.plateNumber}`,
        })

        // Reset form
        setSelectedLaneId('')
        setNote('')
        setSelectedVoucherId('')
        setCharCount(0)

        // Đóng modal
        onOpenChange(false)

        // Callback success
        onSuccess?.()
      } catch (error: any) {
        toast.error('Ghi vé ra thất bại', {
          description: error?.message || 'Vui lòng thử lại sau',
        })
      }
    }, [
      entry,
      selectedLaneId,
      note,
      selectedVoucherId,
      voucherOptions,
      createExitMutation,
      applyVoucherDiscount,
      onOpenChange,
      onSuccess,
    ])

    // Xử lý hủy
    const handleCancel = useCallback(() => {
      // Reset form
      setSelectedLaneId('')
      setNote('')
      setSelectedVoucherId('')
      setCharCount(0)

      // Đóng modal
      onOpenChange(false)
    }, [onOpenChange])

    return (
      <CustomModal
        isOpen={open}
        onClose={() => onOpenChange(false)}
        title="Ghi vé ra"
        className="max-w-md w-full"
      >
        <div className="space-y-4">
          {/* Thông tin xe */}
          {entry && (
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm font-medium">
                Xe: <span className="font-bold">{entry.plateNumber}</span>
              </p>
            </div>
          )}

          {/* Làn ra */}
          <div className="space-y-2">
            <Label htmlFor="lane" className="text-sm font-medium">
              Làn ra <span className="text-red-500">*</span>
            </Label>
            <Select
              value={selectedLaneId}
              onValueChange={setSelectedLaneId}
              disabled={lanesLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Làn" />
              </SelectTrigger>
              <SelectContent>
                {exitLanes.map((lane) => (
                  <SelectItem key={lane.id} value={lane.id}>
                    {lane.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Ghi chú */}
          <div className="space-y-2">
            <Label htmlFor="note" className="text-sm font-medium">
              Ghi chú <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Textarea
                id="note"
                placeholder="Nhập ghi chú..."
                value={note}
                onChange={(e) => handleNoteChange(e.target.value)}
                className="min-h-[80px] pr-16"
                maxLength={100}
              />
              <div className="absolute bottom-2 right-2 text-xs text-gray-500">
                {charCount}/100
              </div>
            </div>
          </div>

          {/* Áp dụng voucher */}
          <div className="space-y-2">
            <Label htmlFor="voucher" className="text-sm font-medium">
              Áp dụng voucher
            </Label>
            <Select
              value={selectedVoucherId}
              onValueChange={handleVoucherChange}
              disabled={voucherLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn voucher" />
              </SelectTrigger>
              <SelectContent>
                {voucherOptions.map((voucher) => (
                  <SelectItem key={voucher.value} value={voucher.value}>
                    {voucher.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={createExitMutation.isPending}
            >
              Hủy bỏ
            </Button>
            <Button
              onClick={handleSave}
              disabled={
                createExitMutation.isPending || !selectedLaneId || !note.trim()
              }
            >
              {createExitMutation.isPending ? 'Đang lưu...' : 'Lưu'}
            </Button>
          </div>
        </div>
      </CustomModal>
    )
  },
)

ExitVehicleModal.displayName = 'ExitVehicleModal'
