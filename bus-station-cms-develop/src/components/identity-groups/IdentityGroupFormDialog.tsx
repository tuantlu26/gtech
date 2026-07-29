import { useForm } from 'react-hook-form'
import * as React from 'react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'

export interface IdentityGroupSimple {
  id?: string
  code: string
  group_name: string
  description: string
  type: string
  vehicle_type: string
  plate_comparison_level: string
  comparison_method: string
  auto_recognition_timing: string[]
  is_active: boolean
}

const TYPE_OPTIONS = [
  { value: 'monthly', label: 'Tháng' },
  { value: 'daily', label: 'Ngày' },
  { value: 'vip', label: 'VIP' },
]
const VEHICLE_TYPE_OPTIONS = [
  { value: 'car', label: 'Ô tô' },
  { value: 'motorcycle', label: 'Xe máy' },
  { value: 'bicycle', label: 'Xe đạp' },
]
const PLATE_COMPARISON_LEVEL_OPTIONS = [
  { value: 'exact', label: 'Chính xác' },
  { value: 'approximate', label: 'Xấp xỉ' },
  { value: 'not_quite_right', label: 'Không chính xác' },
]
const COMPARISON_METHOD_OPTIONS = [
  { value: 'compare_all', label: 'So sánh tất cả' },
  { value: 'entry_plate_only', label: 'Chỉ có biển vào' },
  { value: 'vehicle_plate_only', label: 'Chỉ có biển xe' },
]
const AUTO_RECOGNITION_TIMING_OPTIONS = [
  { value: 'when_entering', label: 'Khi vào' },
  { value: 'when_exiting', label: 'Khi ra' },
]

const getDefaultFormValues = (group?: Partial<IdentityGroupSimple>) => ({
  code: group?.code || '',
  group_name: group?.group_name || '',
  description: group?.description || '',
  type: group?.type || TYPE_OPTIONS[0].value,
  vehicle_type: group?.vehicle_type || VEHICLE_TYPE_OPTIONS[0].value,
  plate_comparison_level:
    group?.plate_comparison_level || PLATE_COMPARISON_LEVEL_OPTIONS[0].value,
  comparison_method:
    group?.comparison_method || COMPARISON_METHOD_OPTIONS[0].value,
  auto_recognition_timing: group?.auto_recognition_timing || [],
  is_active: group?.is_active ?? true,
})

export default function IdentityGroupFormDialog({
  open,
  onOpenChange,
  initialData,
  onSubmit,
  loading,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  initialData?: Partial<IdentityGroupSimple>
  onSubmit: (data: Partial<IdentityGroupSimple>) => void
  loading?: boolean
}) {
  const form = useForm({
    defaultValues: getDefaultFormValues(initialData),
  })
  React.useEffect(() => {
    form.reset(getDefaultFormValues(initialData))
  }, [initialData, open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {initialData?.id ? 'Chỉnh sửa' : 'Tạo mới'} nhóm định danh
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
            autoComplete="off"
          >
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="group_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên *</FormLabel>
                    <FormControl>
                      <Input {...field} required placeholder="Nhập tên nhóm" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mã *</FormLabel>
                    <FormControl>
                      <Input {...field} required placeholder="Nhập mã nhóm" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loại</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn loại" />
                        </SelectTrigger>
                        <SelectContent>
                          {TYPE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="vehicle_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loại phương tiện</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn loại phương tiện" />
                        </SelectTrigger>
                        <SelectContent>
                          {VEHICLE_TYPE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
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
              <FormField
                control={form.control}
                name="is_active"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trạng thái</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value ? 'active' : 'inactive'}
                        onValueChange={(v) => field.onChange(v === 'active')}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn trạng thái" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Đã sử dụng</SelectItem>
                          <SelectItem value="inactive">Chưa sử dụng</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="plate_comparison_level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mức so sánh</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn mức so sánh" />
                        </SelectTrigger>
                        <SelectContent>
                          {PLATE_COMPARISON_LEVEL_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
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
              <FormField
                control={form.control}
                name="comparison_method"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cách thức so sánh</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn cách thức" />
                        </SelectTrigger>
                        <SelectContent>
                          {COMPARISON_METHOD_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="auto_recognition_timing"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Thời điểm nhận diện tự động</FormLabel>
                    <FormControl>
                      <div className="flex flex-col gap-2">
                        {AUTO_RECOGNITION_TIMING_OPTIONS.map((opt) => (
                          <label
                            key={opt.value}
                            className="flex items-center gap-2"
                          >
                            <Checkbox
                              checked={field.value?.includes(opt.value)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  field.onChange([
                                    ...(field.value || []),
                                    opt.value,
                                  ])
                                } else {
                                  field.onChange(
                                    (field.value || []).filter(
                                      (v: string) => v !== opt.value,
                                    ),
                                  )
                                }
                              }}
                            />
                            <span>{opt.label}</span>
                          </label>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ghi chú</FormLabel>
                  <FormControl>
                    <textarea
                      {...field}
                      placeholder="Nhập ghi chú"
                      className="w-full min-h-[60px] max-h-[120px] rounded border border-input px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      maxLength={200}
                    />
                  </FormControl>
                  <div className="text-xs text-muted-foreground text-right">
                    {field.value?.length || 0}/200
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Bỏ qua
              </Button>
              <Button type="submit" disabled={loading}>
                Lưu
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
