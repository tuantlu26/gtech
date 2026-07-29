import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import AreaTreeSelectorV2 from './AreaTreeSelectorV2'
import type { DeviceArea } from '@/types/device-area.types'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  useCreateDeviceArea,
  useDeviceAreas,
  useUpdateDeviceArea,
} from '@/hooks/useDeviceAreas'

// Schema validation cho form
const deviceAreaSchema = z.object({
  area_name: z
    .string()
    .min(1, 'Tên khu vực không được để trống')
    .max(64, 'Tên khu vực không được quá 64 ký tự')
    .regex(
      /^[^/\\.?*<>|]+$/,
      'Tên khu vực không được chứa ký tự đặc biệt: /\\.?*<>|',
    ),
  description: z.string().optional(),
  parent_area_id: z.string().optional(),
  sequence_index: z.number().min(0, 'Thứ tự phải >= 0').optional(),
})

type DeviceAreaFormData = z.infer<typeof deviceAreaSchema>

interface DeviceAreaModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  deviceArea?: DeviceArea | null // null để tạo mới, DeviceArea để sửa
  parentAreaId?: string // Để set parent mặc định khi tạo mới
}

const DeviceAreaModal = React.memo<DeviceAreaModalProps>(
  ({ open, onOpenChange, deviceArea, parentAreaId }) => {
    const { data: allAreas = [] } = useDeviceAreas()
    const createMutation = useCreateDeviceArea()
    const updateMutation = useUpdateDeviceArea()

    const isEditing = !!deviceArea
    const title = isEditing
      ? 'Sửa khu vực thiết bị'
      : 'Tạo khu vực thiết bị mới'

    const form = useForm<DeviceAreaFormData>({
      resolver: zodResolver(deviceAreaSchema),
      defaultValues: {
        area_name: '',
        description: '',
        parent_area_id: parentAreaId || '',
        sequence_index: 0,
      },
    })

    // Reset form khi mở modal
    React.useEffect(() => {
      if (open) {
        if (isEditing) {
          form.reset({
            area_name: deviceArea.area_name,
            description: deviceArea.description || '',
            parent_area_id: deviceArea.parent_area_id || undefined,
            sequence_index: deviceArea.sequence_index,
          })
        } else {
          form.reset({
            area_name: '',
            description: '',
            parent_area_id: parentAreaId || undefined,
            sequence_index: 0,
          })
        }
      }
    }, [open, isEditing, deviceArea, parentAreaId, form])

    // Filter chỉ những areas đang active
    const activeAreas = React.useMemo(() => {
      return allAreas.filter((area) => area.is_active)
    }, [allAreas])

    const onSubmit = async (data: DeviceAreaFormData) => {
      try {
        if (isEditing) {
          await updateMutation.mutateAsync({
            id: deviceArea.id,
            data,
          })
        } else {
          await createMutation.mutateAsync(data)
        }

        onOpenChange(false)
        form.reset()
      } catch (error) {
        console.error('Lỗi khi lưu device area:', error)
      }
    }

    const isLoading = createMutation.isPending || updateMutation.isPending

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Tên khu vực */}
              <FormField
                control={form.control}
                name="area_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên khu vực *</FormLabel>
                    <FormControl>
                      <Input placeholder="Nhập tên khu vực" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Mô tả */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mô tả</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Nhập mô tả khu vực (tùy chọn)"
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Khu vực cha */}
              <FormField
                control={form.control}
                name="parent_area_id"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <AreaTreeSelectorV2
                        title="Khu vực cha"
                        areas={activeAreas}
                        selectedAreaId={field.value || null}
                        onSelectArea={(areaId) => field.onChange(areaId)}
                        excludeAreaId={isEditing ? deviceArea.id : undefined}
                        maxHeightContent="max-h-[200px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Thứ tự sắp xếp */}
              <FormField
                control={form.control}
                name="sequence_index"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Thứ tự sắp xếp</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        placeholder="0"
                        className="[&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]"
                        {...field}
                        value={field.value === 0 ? '' : field.value}
                        onChange={(e) => {
                          const value = e.target.value
                          field.onChange(value === '' ? 0 : Number(value))
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Action buttons */}
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={isLoading}
                  className="cursor-pointer"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="cursor-pointer"
                >
                  {isLoading
                    ? 'Đang lưu...'
                    : isEditing
                      ? 'Cập nhật'
                      : 'Tạo mới'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    )
  },
)

export default DeviceAreaModal
