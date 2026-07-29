import React, { useCallback, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import AreaTreeSelectorV2 from './AreaTreeSelectorV2'
import type { CameraDevice, CreateCameraDto } from '@/types/camera-device.types'
import { useDeviceAreas } from '@/hooks/useDeviceAreas'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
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

// Schema validation cho form
const cameraSchema = z.object({
  name: z.string().min(1, 'Tên camera là bắt buộc'),
  ip: z.string().min(1, 'Địa chỉ IP là bắt buộc'),
  port: z
    .number()
    .min(1, 'Port phải lớn hơn 0')
    .max(65535, 'Port không hợp lệ'),
  username: z.string().min(1, 'Username là bắt buộc'),
  password: z.string().min(1, 'Password là bắt buộc'),
  path: z.string().min(1, 'Đường dẫn stream là bắt buộc'),
  brand: z.enum(['hikvision', 'dahua', 'axis', 'uniview', 'bosch', 'samsung']),
  device_area_id: z.string().nullable(),
  model: z.string().nullable(),
  resolution: z.string().nullable(),
  frame_rate: z.number().nullable(),
})

type CameraFormData = z.infer<typeof cameraSchema>

interface CameraModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (cameraData: CreateCameraDto | CameraDevice) => void
  camera?: CameraDevice | null // Nếu có camera thì là edit mode
  isLoading?: boolean
}

// Tùy chọn thương hiệu camera
const BRAND_OPTIONS = [
  { value: 'hikvision', label: 'Hikvision' },
  { value: 'dahua', label: 'Dahua' },
  { value: 'axis', label: 'Axis' },
  { value: 'uniview', label: 'Uniview' },
  { value: 'bosch', label: 'Bosch' },
  { value: 'samsung', label: 'Samsung' },
] as const

const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onSave,
  camera,
  isLoading = false,
}) => {
  // Xác định mode: add hay edit
  const isEditMode = Boolean(camera)

  // Hook để lấy danh sách khu vực
  const { data: areas = [] } = useDeviceAreas()

  // Form setup với react-hook-form
  const form = useForm<CameraFormData>({
    resolver: zodResolver(cameraSchema),
    defaultValues: {
      name: '',
      ip: '',
      port: 554,
      username: 'admin',
      password: 'admin',
      path: '/stream',
      brand: 'hikvision',
      device_area_id: null,
      model: null,
      resolution: null,
      frame_rate: null,
    },
  })

  // Reset form khi modal mở/đóng hoặc camera thay đổi
  useEffect(() => {
    if (isOpen) {
      if (camera) {
        // Edit mode: fill form với data từ camera
        form.reset({
          name: camera.name,
          ip: camera.ip,
          port: camera.port,
          username: camera.username,
          password: camera.password,
          path: camera.path,
          brand: camera.brand,
          device_area_id: camera.device_area_id,
          model: camera.model,
          resolution: camera.resolution,
          frame_rate: camera.frame_rate,
        })
      } else {
        // Add mode: reset form về default
        form.reset({
          name: '',
          ip: '',
          port: 554,
          username: 'admin',
          password: 'admin',
          path: '/stream',
          brand: 'hikvision',
          device_area_id: null,
          model: null,
          resolution: null,
          frame_rate: null,
        })
      }
    }
  }, [isOpen, camera, form])

  // Handle form submit
  const handleSubmit = useCallback(
    (data: CameraFormData) => {
      if (isEditMode && camera) {
        // Edit mode: tạo updated camera object với chỉ các field cần thiết
        const updatedCamera: CameraDevice = {
          ...camera,
          name: data.name,
          ip: data.ip,
          port: data.port,
          username: data.username,
          password: data.password,
          path: data.path,
          brand: data.brand,
          device_area_id: data.device_area_id || null,
          model: data.model || null,
          resolution: data.resolution || null,
          frame_rate: data.frame_rate || null,
          updated_at: new Date().toISOString(),
        }
        onSave(updatedCamera)
      } else {
        // Add mode: tạo CreateCameraDto
        const createData: CreateCameraDto = {
          name: data.name,
          ip: data.ip,
          port: data.port,
          username: data.username,
          password: data.password,
          path: data.path,
          brand: data.brand,
          device_area_id: data.device_area_id || undefined,
          model: data.model || undefined,
          resolution: data.resolution || undefined,
          frame_rate: data.frame_rate || undefined,
        }
        onSave(createData)
      }
    },
    [isEditMode, camera, onSave],
  )

  // Handle close
  const handleClose = useCallback(() => {
    form.reset()
    onClose()
  }, [form, onClose])

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? 'Chỉnh sửa Camera' : 'Thêm Camera Mới'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              {/* Tên camera */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên camera *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Nhập tên camera"
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Thương hiệu */}
              <FormField
                control={form.control}
                name="brand"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Thương hiệu *</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={isLoading}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn thương hiệu" />
                        </SelectTrigger>
                        <SelectContent>
                          {BRAND_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Địa chỉ IP */}
              <FormField
                control={form.control}
                name="ip"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Địa chỉ IP *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="192.168.1.100"
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Port */}
              <FormField
                control={form.control}
                name="port"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Port *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        placeholder="554"
                        disabled={isLoading}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Username */}
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="admin"
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Password */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        placeholder="admin"
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Đường dẫn stream */}
            <FormField
              control={form.control}
              name="path"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Đường dẫn stream *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="/stream"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Khu vực với AreaTreeSelectorV2 */}
            <FormField
              control={form.control}
              name="device_area_id"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <AreaTreeSelectorV2
                      title="Khu vực"
                      areas={areas}
                      selectedAreaId={field.value}
                      onSelectArea={(areaId) => field.onChange(areaId)}
                      placeholder="Chọn khu vực cho camera..."
                      clearOptionText="-- Không chọn khu vực --"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              {/* Model */}
              <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Model</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value || ''}
                        placeholder="Nhập model camera"
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Resolution */}
              <FormField
                control={form.control}
                name="resolution"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Độ phân giải</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value || ''}
                        placeholder="1920x1080"
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Frame rate */}
            <FormField
              control={form.control}
              name="frame_rate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frame rate (fps)</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      value={field.value || ''}
                      placeholder="30"
                      disabled={isLoading}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value ? Number(e.target.value) : null,
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isLoading}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading
                  ? 'Đang lưu...'
                  : isEditMode
                    ? 'Cập nhật'
                    : 'Tạo mới'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default React.memo(CameraModal)
