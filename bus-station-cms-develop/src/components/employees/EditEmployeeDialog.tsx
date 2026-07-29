import React, { useEffect } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
// import CardTypeGallery from './CardTypeGallery'
// import type { CardTypeOption } from './CardTypeGallery'
import type { Employee } from '@/lib/employee-service'
import { CustomModal } from '@/components/ui/custom-modal'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { employeeService } from '@/lib/employee-service'
import { departmentStore } from '@/mock-store'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { toast } from 'sonner'

interface EditEmployeeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: Employee | null
}

type EditEmployeeForm = {
  fullName: string
  email: string
  isActive: boolean
  department_id: string
}

export const EditEmployeeDialog: React.FC<EditEmployeeDialogProps> = ({
  open,
  onOpenChange,
  employee,
}) => {
  const methods = useForm<EditEmployeeForm>({
    defaultValues: {
      fullName: '',
      email: '',
      isActive: true,
      department_id: '',
    },
  })
  const {
    handleSubmit,
    reset,
    control,
    formState: { isSubmitting },
  } = methods

  const departments = departmentStore.getFlatDepartments()

  // Cập nhật form khi employee thay đổi
  useEffect(() => {
    if (employee) {
      reset({
        fullName: employee.fullName,
        email: employee.email,
        isActive: employee.isActive,
        department_id: employee.department_id,
      })
    }
  }, [employee, reset])

  const onSubmit = async (data: EditEmployeeForm) => {
    if (!employee) return
    try {
      await employeeService.updateEmployee(employee.id, {
        ...data,
      })
      toast.success('Cập nhật nhân viên thành công!')
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err.message || 'Lỗi khi cập nhật nhân viên')
    }
  }

  if (!employee) return null

  return (
    <CustomModal
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title="Sửa thông tin nhân viên"
      className="max-w-1/2 w-full"
      contentClassName="flex flex-col h-full p-0"
    >
      {/* Scrollable Content */}
      <div className="flex-1 overflow-auto p-6">
        <FormProvider {...methods}>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Mã nhân viên</label>
              <Input value={employee.employeeId} disabled />
            </div>
            <FormField
              name="fullName"
              control={control}
              rules={{ required: 'Vui lòng nhập họ tên' }}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Họ tên" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="email"
              control={control}
              rules={{
                required: 'Vui lòng nhập email',
                pattern: {
                  value: /^[^\s@]+@[^ 0-\s@]+\.[^\s@]+$/,
                  message: 'Email không hợp lệ',
                },
              }}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Email" type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="department_id"
              control={control}
              rules={{ required: 'Vui lòng chọn phòng ban' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phòng ban</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn phòng ban" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((department) => (
                        <SelectItem key={department.id} value={department.id}>
                          {department.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      id="isActive"
                    />
                    <label htmlFor="isActive">Kích hoạt</label>
                  </div>
                </FormItem>
              )}
            />
          </div>
        </FormProvider>
      </div>

      {/* Fixed Buttons at bottom */}
      <div className="flex-shrink-0 bg-white border-t px-6 py-2">
        <div className="flex items-center justify-end gap-3">
          <Button
            variant="outline"
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button
            type="button"
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Đang cập nhật...' : 'Cập nhật'}
          </Button>
        </div>
      </div>
    </CustomModal>
  )
}
