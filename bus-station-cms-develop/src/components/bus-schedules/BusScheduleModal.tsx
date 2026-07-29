import React, { useCallback, useEffect, useState } from 'react'
import { ChevronDown, Clock, Users } from 'lucide-react'
import { toast } from 'sonner'
import { PlaceSelector } from './PlaceSelector'
import type {
  BusSchedule,
  CreateBusScheduleRequest,
} from '@/types/bus-schedule.types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CustomModal } from '@/components/ui/custom-modal'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command'
import {
  useActivateSchedule,
  useCreateBusSchedule,
  useDeactivateSchedule,
  useUpdateBusSchedule,
} from '@/hooks/useBusSchedules'

interface BusScheduleModalProps {
  isOpen: boolean
  onClose: () => void
  schedule?: BusSchedule | null
  defaultBusId?: string
}

// Component modal tạo/chỉnh sửa lịch trình
export const BusScheduleModal = React.memo<BusScheduleModalProps>(
  ({ isOpen, onClose, schedule, defaultBusId }) => {
    // Tất cả các ngày trong tuần (không bao gồm option "Cả tuần")
    const allDaysValues = [0, 1, 2, 3, 4, 5, 6]

    // Form state - cập nhật để hỗ trợ mảng ngày
    const [formData, setFormData] = useState<CreateBusScheduleRequest>({
      bus_id: defaultBusId || '',
      departure_place_id: 24, // Mặc định là Hà Nội (ID = 24)
      departure_time: '08:00', // Giá trị mặc định hợp lệ
      days_of_week: [1], // Mặc định chọn Thứ 2
      available_seats: 0,
      notes: '',
    })

    // State để theo dõi trạng thái hoạt động
    const [isActive, setIsActive] = useState(true)

    // Hooks
    const createMutation = useCreateBusSchedule()
    const updateMutation = useUpdateBusSchedule()
    const activateMutation = useActivateSchedule()
    const deactivateMutation = useDeactivateSchedule()

    // Load dữ liệu khi edit
    useEffect(() => {
      if (schedule) {
        setFormData({
          bus_id: schedule.bus_id,
          departure_place_id: schedule.departure_place_id,
          departure_time: schedule.departure_time,
          // Ưu tiên days_of_week nếu có, không thì dùng day_of_week
          days_of_week:
            schedule.days_of_week && schedule.days_of_week.length > 0
              ? schedule.days_of_week
              : [schedule.day_of_week],
          available_seats: schedule.available_seats || 0,
          notes: schedule.notes || '',
        })
        setIsActive(schedule.is_active)
      } else {
        // Reset form khi tạo mới - điểm xuất phát mặc định là Hà Nội
        setFormData({
          bus_id: defaultBusId || '',
          departure_place_id: 24, // Mặc định là Hà Nội
          departure_time: '08:00', // Giá trị mặc định hợp lệ
          days_of_week: [1], // Mặc định chọn Thứ 2
          available_seats: 0,
          notes: '',
        })
        setIsActive(true)
      }
    }, [schedule, defaultBusId, isOpen])

    // Form handlers
    const handleInputChange = useCallback(
      (field: keyof CreateBusScheduleRequest, value: string | number) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
      },
      [],
    )

    // Handler cho chọn ngày trong tuần
    const handleDayToggle = useCallback(
      (dayValue: number, checked: boolean) => {
        setFormData((prev) => {
          const currentDays = prev.days_of_week || []

          // Xử lý option "Cả tuần"
          if (dayValue === -1) {
            if (checked) {
              // Chọn cả tuần - chọn tất cả các ngày
              return {
                ...prev,
                days_of_week: [...allDaysValues].sort(),
              }
            } else {
              // Bỏ chọn cả tuần - bỏ chọn tất cả
              return {
                ...prev,
                days_of_week: [],
              }
            }
          }

          // Xử lý các ngày riêng lẻ
          if (checked) {
            // Thêm ngày vào danh sách nếu chưa có
            if (!currentDays.includes(dayValue)) {
              return {
                ...prev,
                days_of_week: [...currentDays, dayValue].sort(),
              }
            }
          } else {
            // Xóa ngày khỏi danh sách
            return {
              ...prev,
              days_of_week: currentDays.filter((day) => day !== dayValue),
            }
          }
          return prev
        })
      },
      [allDaysValues],
    )

    const handleSubmit = useCallback(
      async (e: React.FormEvent) => {
        e.preventDefault()

        // Validation
        if (!formData.departure_place_id || formData.departure_place_id === 0) {
          toast.error('Vui lòng chọn điểm xuất phát')
          return
        }

        if (!formData.days_of_week || formData.days_of_week.length === 0) {
          toast.error('Vui lòng chọn ít nhất một ngày trong tuần')
          return
        }

        // Thêm :00 (giây) vào cuối nếu chưa có format HH:MM:SS
        const departureTime =
          formData.departure_time && formData.departure_time.length === 5
            ? formData.departure_time + ':00'
            : formData.departure_time

        // Tạo data để gửi lên - luôn gửi days_of_week dạng mảng
        const submitData: CreateBusScheduleRequest = {
          ...formData,
          departure_time: departureTime,
          days_of_week: formData.days_of_week,
        }

        try {
          if (schedule) {
            // Cập nhật lịch trình
            await updateMutation.mutateAsync({
              scheduleId: schedule.id,
              data: submitData,
            })

            // Sau khi cập nhật thành công, kiểm tra và cập nhật trạng thái nếu có thay đổi
            if (isActive !== schedule.is_active) {
              if (isActive) {
                await activateMutation.mutateAsync(schedule.id)
              } else {
                await deactivateMutation.mutateAsync(schedule.id)
              }
            }
          } else {
            // Tạo lịch trình mới
            const newSchedule = await createMutation.mutateAsync(submitData)

            // Nếu tạo mới và trạng thái là không hoạt động, thì gọi API deactivate
            if (!isActive) {
              await deactivateMutation.mutateAsync(newSchedule.id)
            }
          }
          onClose()
        } catch (error) {
          console.error('Error saving schedule:', error)
        }
      },
      [
        schedule,
        formData,
        isActive,
        updateMutation,
        createMutation,
        activateMutation,
        deactivateMutation,
        onClose,
      ],
    )

    const handleClose = useCallback(() => {
      onClose()
    }, [onClose])

    const isLoading =
      createMutation.isPending ||
      updateMutation.isPending ||
      activateMutation.isPending ||
      deactivateMutation.isPending

    // Danh sách ngày trong tuần
    const daysOfWeek = [
      { value: -1, label: 'Cả tuần', isFullWeek: true },
      { value: 1, label: 'Thứ 2' },
      { value: 2, label: 'Thứ 3' },
      { value: 3, label: 'Thứ 4' },
      { value: 4, label: 'Thứ 5' },
      { value: 5, label: 'Thứ 6' },
      { value: 6, label: 'Thứ 7' },
      { value: 0, label: 'Chủ nhật' },
    ]

    // Kiểm tra xem có đang chọn cả tuần không
    const isFullWeekSelected =
      formData.days_of_week?.length === 7 &&
      allDaysValues.every((day) => formData.days_of_week?.includes(day))

    return (
      <CustomModal
        isOpen={isOpen}
        onClose={handleClose}
        title={
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            {schedule ? 'Chỉnh sửa lịch trình' : 'Tạo lịch trình mới'}
          </div>
        }
        contentClassName="flex flex-col h-full p-0"
      >
        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-6">
          <form className="space-y-6">
            {/* Điểm xuất phát - chỉ giữ lại điểm xuất phát */}
            <div className="space-y-2">
              <Label htmlFor="departure_place_id">
                Điểm xuất phát <span className="text-red-500">*</span>
              </Label>
              <PlaceSelector
                onValueChange={(value) =>
                  handleInputChange('departure_place_id', value || 24)
                }
                placeholder="Bến xe Yên Sở"
                disabled={true}
              />
            </div>

            {/* Thời gian khởi hành và Ngày trong tuần */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="departure_time">Giờ khởi hành *</Label>
                <Input
                  type="time"
                  value={formData.departure_time}
                  onChange={(e) =>
                    handleInputChange('departure_time', e.target.value)
                  }
                  required
                  className="[&::-webkit-datetime-edit-ampm-field]:hidden [&::-webkit-datetime-edit-ampm-field]:opacity-0"
                />
              </div>

              <div className="space-y-2">
                <Label>
                  Ngày trong tuần <span className="text-red-500">*</span>
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className="w-full justify-between max-w-53"
                    >
                      <span className="truncate">
                        {formData.days_of_week &&
                        formData.days_of_week.length > 0
                          ? isFullWeekSelected
                            ? 'Cả tuần'
                            : formData.days_of_week
                                .sort()
                                .map(
                                  (dayValue) =>
                                    daysOfWeek.find((d) => d.value === dayValue)
                                      ?.label,
                                )
                                .join(', ')
                          : 'Chọn'}
                      </span>
                      <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command>
                      <CommandEmpty>Không tìm thấy ngày nào.</CommandEmpty>
                      <CommandGroup>
                        {daysOfWeek.map((day) => (
                          <CommandItem
                            key={day.value}
                            value={day.label}
                            onSelect={() => {
                              const isSelected =
                                day.value === -1
                                  ? isFullWeekSelected
                                  : formData.days_of_week?.includes(
                                      day.value,
                                    ) || false
                              handleDayToggle(day.value, !isSelected)
                            }}
                          >
                            <Checkbox
                              checked={
                                day.value === -1
                                  ? isFullWeekSelected
                                  : formData.days_of_week?.includes(
                                      day.value,
                                    ) || false
                              }
                              className="mr-2 pointer-events-none"
                            />
                            {day.label}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Chỉ giữ lại số chỗ trống và trạng thái */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="available_seats">Số chỗ trống</Label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="0"
                    value={formData.available_seats || ''}
                    onChange={(e) =>
                      handleInputChange(
                        'available_seats',
                        parseInt(e.target.value) || 0,
                      )
                    }
                    className="pl-10 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]"
                    min="0"
                  />
                </div>
              </div>
              {schedule && (
                <div className="flex items-center gap-2 mt-5">
                  <Label>Trạng thái</Label>
                  <Switch
                    checked={isActive}
                    onCheckedChange={setIsActive}
                    disabled={isLoading}
                  />
                </div>
              )}
            </div>

            {/* Ghi chú */}
            <div className="space-y-2">
              <Label htmlFor="notes">Ghi chú</Label>
              <Textarea
                placeholder="Nhập ghi chú cho lịch trình..."
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                rows={3}
              />
            </div>
          </form>
        </div>

        {/* Fixed Buttons at bottom */}
        <div className="flex-shrink-0 bg-white border-t px-6 py-2">
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Bỏ Qua
            </Button>
            <Button type="button" onClick={handleSubmit} disabled={isLoading}>
              {isLoading ? 'Đang xử lý...' : schedule ? 'Cập nhật' : 'Tạo mới'}
            </Button>
          </div>
        </div>
      </CustomModal>
    )
  },
)

BusScheduleModal.displayName = 'BusScheduleModal'
