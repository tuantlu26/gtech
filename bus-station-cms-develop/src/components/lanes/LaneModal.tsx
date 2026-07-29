import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import type { CreateLaneDto, Lane, UpdateLaneDto } from '@/types/lane.types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCreateLane, useUpdateLane } from '@/hooks/useLanes'
import {
  AutoOpenBarrierRule,
  BlackLicensePlateRule,
  LaneType,
} from '@/types/lane.types'

interface LaneModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  lane?: Lane | null
}

/**
 * Modal để tạo mới hoặc chỉnh sửa lane
 */
export function LaneModal({
  open,
  onOpenChange,
  lane: initialLane,
}: LaneModalProps) {
  // State quản lý lane internal
  const [lane, setLane] = useState<Lane | null>(initialLane || null)

  const isEditing = !!lane
  const createMutation = useCreateLane()
  const updateMutation = useUpdateLane()

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    computerMachine: '',
    type: LaneType.ENTRY,
    blackLicensePlateRule: BlackLicensePlateRule.ALLOW,
    autoOpenBarrierRule: AutoOpenBarrierRule.WHEN_VALID,
    islandLane: '',
    useLoop: false,
    displayLedBoard: false,
    minimumTimeBetweenAccess: '',
  })

  // Reset lane khi modal mở/đóng hoặc initialLane thay đổi
  useEffect(() => {
    if (open) {
      setLane(initialLane || null)
    } else {
      // Reset khi đóng modal
      setLane(null)
    }
  }, [open, initialLane])

  // Reset form khi modal đóng/mở
  useEffect(() => {
    if (open) {
      if (lane) {
        // Editing mode - populate form với data hiện tại
        setFormData({
          name: lane.name,
          code: lane.code,
          computerMachine: lane.computerMachine,
          type: lane.type,
          blackLicensePlateRule:
            lane.blackLicensePlateRule || BlackLicensePlateRule.ALLOW,
          autoOpenBarrierRule:
            lane.autoOpenBarrierRule || AutoOpenBarrierRule.WHEN_VALID,
          islandLane: lane.islandLane || '',
          useLoop: lane.useLoop,
          displayLedBoard: lane.displayLedBoard,
          minimumTimeBetweenAccess:
            lane.minimumTimeBetweenAccess?.toString() || '',
        })
      } else {
        // Creating mode - reset form về default
        setFormData({
          name: '',
          code: '',
          computerMachine: '',
          type: LaneType.ENTRY,
          blackLicensePlateRule: BlackLicensePlateRule.ALLOW,
          autoOpenBarrierRule: AutoOpenBarrierRule.WHEN_VALID,
          islandLane: '',
          useLoop: false,
          displayLedBoard: false,
          minimumTimeBetweenAccess: '',
        })
      }
    }
  }, [open, lane])

  // Handle submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.code || !formData.computerMachine) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc')
      return
    }

    try {
      if (lane) {
        // Update existing lane
        const updateData: UpdateLaneDto = {
          name: formData.name,
          code: formData.code,
          computerMachine: formData.computerMachine,
          type: formData.type,
          blackLicensePlateRule: formData.blackLicensePlateRule,
          autoOpenBarrierRule: formData.autoOpenBarrierRule,
          useLoop: formData.useLoop,
          displayLedBoard: formData.displayLedBoard,
        }

        if (formData.islandLane.trim())
          updateData.islandLane = formData.islandLane
        if (formData.minimumTimeBetweenAccess) {
          updateData.minimumTimeBetweenAccess = Number(
            formData.minimumTimeBetweenAccess,
          )
        }

        await updateMutation.mutateAsync({
          id: lane.id,
          data: updateData,
        })
        toast.success('Cập nhật lane thành công')
      } else {
        // Create new lane
        const createData: CreateLaneDto = {
          name: formData.name,
          code: formData.code,
          computerMachine: formData.computerMachine,
          type: formData.type,
          blackLicensePlateRule: formData.blackLicensePlateRule,
          autoOpenBarrierRule: formData.autoOpenBarrierRule,
          useLoop: formData.useLoop,
          displayLedBoard: formData.displayLedBoard,
        }

        if (formData.islandLane) createData.islandLane = formData.islandLane
        if (formData.minimumTimeBetweenAccess) {
          createData.minimumTimeBetweenAccess = Number(
            formData.minimumTimeBetweenAccess,
          )
        }

        const newLane = await createMutation.mutateAsync(createData)
        toast.success('Tạo lane thành công')

        // Chuyển sang mode edit với lane vừa tạo
        if (newLane.id) {
          setLane(newLane as unknown as Lane)
          // Không đóng modal, để user tiếp tục chỉnh sửa
          return
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Có lỗi xảy ra')
    }
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Chỉnh sửa lane' : 'Tạo lane mới'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Cập nhật thông tin lane'
              : 'Tạo lane mới cho hệ thống quản lý bãi đỗ xe'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {/* Tên lane */}
            <div className="space-y-2">
              <Label htmlFor="name">Tên lane *</Label>
              <Input
                id="name"
                placeholder="Nhập tên lane"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>

            {/* Mã lane */}
            <div className="space-y-2">
              <Label htmlFor="code">Mã lane *</Label>
              <Input
                id="code"
                placeholder="Nhập mã lane"
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Máy tính */}
            <div className="space-y-2">
              <Label htmlFor="computerMachine">Máy tính *</Label>
              <Input
                id="computerMachine"
                placeholder="Nhập tên máy tính"
                value={formData.computerMachine}
                onChange={(e) =>
                  setFormData({ ...formData, computerMachine: e.target.value })
                }
                required
              />
            </div>

            {/* Loại lane */}
            <div className="space-y-2">
              <Label htmlFor="type">Loại lane *</Label>
              <Select
                value={formData.type}
                onValueChange={(value: LaneType) =>
                  setFormData({ ...formData, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn loại lane" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={LaneType.ENTRY}>Vào</SelectItem>
                  <SelectItem value={LaneType.EXIT}>Ra</SelectItem>
                  <SelectItem value={LaneType.KIOSK_ENTRY}>
                    Kiosk vào
                  </SelectItem>
                  <SelectItem value={LaneType.KIOSK_EXIT}>Kiosk ra</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Quy tắc biển số đen */}
            <div className="space-y-2">
              <Label htmlFor="blackLicensePlateRule">Quy tắc biển số đen</Label>
              <Select
                value={formData.blackLicensePlateRule}
                onValueChange={(value: BlackLicensePlateRule) =>
                  setFormData({ ...formData, blackLicensePlateRule: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn quy tắc" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={BlackLicensePlateRule.ALLOW}>
                    Cho phép
                  </SelectItem>
                  <SelectItem value={BlackLicensePlateRule.NOT_ALLOW}>
                    Không cho phép
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Quy tắc mở barrier tự động */}
            <div className="space-y-2">
              <Label htmlFor="autoOpenBarrierRule">Quy tắc mở barrier</Label>
              <Select
                value={formData.autoOpenBarrierRule}
                onValueChange={(value: AutoOpenBarrierRule) =>
                  setFormData({ ...formData, autoOpenBarrierRule: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn quy tắc" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={AutoOpenBarrierRule.WHEN_VALID}>
                    Khi hợp lệ
                  </SelectItem>
                  <SelectItem value={AutoOpenBarrierRule.NEVER}>
                    Không bao giờ
                  </SelectItem>
                  <SelectItem value={AutoOpenBarrierRule.ALWAYS}>
                    Luôn luôn
                  </SelectItem>
                  <SelectItem value={AutoOpenBarrierRule.WHEN_REGISTERED_VALID}>
                    Khi đăng ký hợp lệ
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Island lane */}
            <div className="space-y-2">
              <Label htmlFor="islandLane">Island lane</Label>
              <Input
                id="islandLane"
                placeholder="Nhập island lane"
                value={formData.islandLane}
                onChange={(e) =>
                  setFormData({ ...formData, islandLane: e.target.value })
                }
              />
            </div>

            {/* Thời gian tối thiểu giữa các lần truy cập */}
            <div className="space-y-2">
              <Label htmlFor="minimumTimeBetweenAccess">
                Thời gian tối thiểu (giây)
              </Label>
              <Input
                id="minimumTimeBetweenAccess"
                type="number"
                placeholder="Nhập số giây"
                value={formData.minimumTimeBetweenAccess}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    minimumTimeBetweenAccess: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Sử dụng loop */}
            <div className="flex items-center space-x-2">
              <Switch
                id="useLoop"
                checked={formData.useLoop}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, useLoop: checked })
                }
              />
              <Label htmlFor="useLoop">Sử dụng loop detection</Label>
            </div>

            {/* Hiển thị LED board */}
            <div className="flex items-center space-x-2">
              <Switch
                id="displayLedBoard"
                checked={formData.displayLedBoard}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, displayLedBoard: checked })
                }
              />
              <Label htmlFor="displayLedBoard">Hiển thị LED board</Label>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? isEditing
                  ? 'Đang cập nhật...'
                  : 'Đang tạo...'
                : isEditing
                  ? 'Cập nhật'
                  : 'Tạo lane'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
