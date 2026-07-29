import { useCallback } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import type { CreateCameraDto } from '@/types/camera-device.types'
import AreaTreeSelectorV2 from '@/components/areas/AreaTreeSelectorV2'
import { useDeviceAreas } from '@/hooks/useDeviceAreas'
import { useCameraCRUD } from '@/hooks/useCameraDevices'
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'

export const Route = createFileRoute('/device-management/camera')({
  component: Camera,
})

// Schema validation cho form tạo camera
const cameraSchema = z.object({
  name: z.string().min(1, 'Tên camera là bắt buộc'),
  ip: z.string().min(1, 'Địa chỉ IP là bắt buộc'),
  port: z
    .number()
    .min(1, 'Port phải lớn hơn 0')
    .max(65535, 'Port không hợp lệ'),
  username: z.string(),
  password: z.string(),
  path: z.string().min(1, 'Đường dẫn stream là bắt buộc'),
  brand: z.enum(['hikvision', 'dahua', 'axis', 'uniview', 'bosch', 'samsung']),
  device_area_id: z.string().nullable(),
  model: z.string().nullable(),
  resolution: z.string().nullable(),
  frame_rate: z.number().nullable(),
})

type CameraFormData = z.infer<typeof cameraSchema>

// Tùy chọn thương hiệu camera
const BRAND_OPTIONS = [
  { value: 'hikvision', label: 'Hikvision' },
  { value: 'dahua', label: 'Dahua' },
  { value: 'axis', label: 'Axis' },
  { value: 'uniview', label: 'Uniview' },
  { value: 'bosch', label: 'Bosch' },
  { value: 'samsung', label: 'Samsung' },
] as const

function Camera() {
  // Hook để lấy danh sách khu vực
  const { data: areas = [] } = useDeviceAreas()

  // Hook để quản lý CRUD operations cho camera
  const { createCameraMutation } = useCameraCRUD()

  // Form setup với react-hook-form cho tạo camera mới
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

  // Handle submit form - tạo camera mới
  const handleSubmit = useCallback(
    (data: CameraFormData) => {
      // Tạo CreateCameraDto từ form data
      const createData: CreateCameraDto = {
        name: data.name,
        ip: data.ip,
        port: data.port,
        username: data.username || '',
        password: data.password || '',
        path: data.path,
        brand: data.brand,
        device_area_id: data.device_area_id || undefined,
        model: data.model || undefined,
        resolution: data.resolution || undefined,
        frame_rate: data.frame_rate || undefined,
        camera_type: 'ip_camera_with_recorder',
      }

      // Gọi API tạo camera với handling success/error
      createCameraMutation.mutate(createData, {
        onSuccess: () => {
          toast.success('Tạo camera thành công!')
          // Reset form sau khi tạo thành công
          form.reset()
        },
        onError: (error) => {
          toast.error(error.message || 'Có lỗi xảy ra khi tạo camera')
        },
      })
    },
    [form, createCameraMutation],
  )

  // Handle reset form
  const handleReset = useCallback(() => {
    form.reset()
  }, [form])

  return (
    <div className="p-4 h-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Thêm Camera Mới</h1>
        <p className="text-gray-600">Tạo camera mới cho hệ thống giám sát</p>
      </div>

      <div className="w-full  bg-white rounded-lg p-4 border flex flex-col">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-col h-full"
          >
            <div className="flex flex-col gap-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                {/* Tên camera */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tên camera *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Nhập tên camera" />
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
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Chọn thương hiệu" />
                          </SelectTrigger>
                          <SelectContent>
                            {BRAND_OPTIONS.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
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
                        <Input {...field} placeholder="192.168.1.100" />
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
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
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
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="admin" />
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
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input {...field} type="password" placeholder="admin" />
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
                      <Input {...field} placeholder="/stream" />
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
                        maxHeightContent="max-h-[300px]"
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
            </div>

            {/* Action buttons */}
            <div className="flex gap-4 pt-4 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                disabled={createCameraMutation.isPending}
                className="cursor-pointer"
              >
                Đặt lại
              </Button>
              <Button
                type="submit"
                disabled={createCameraMutation.isPending}
                className="cursor-pointer"
              >
                {createCameraMutation.isPending ? 'Đang tạo...' : 'Tạo Camera'}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}
