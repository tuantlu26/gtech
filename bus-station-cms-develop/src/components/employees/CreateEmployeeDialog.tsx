import React from 'react'
import { FormProvider, useForm } from 'react-hook-form'
// import CardTypeGallery from './CardTypeGallery'
import { toast } from 'sonner'
import DepartmentTreeSelector from './DepartmentTreeSelector'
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
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { useCreateEmployee } from '@/hooks/useEmployees'

// const CARD_TYPE_LIST: Array<CardTypeOption> = [
//   {
//     value: 'Normal Card',
//     label: 'Normal Card',
//     cardNo: 'CARD0001',
//     qrCode:
//       'https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=CARD0001',
//   },
//   {
//     value: 'VIP Card',
//     label: 'VIP Card',
//     cardNo: 'CARDVIP01',
//     qrCode:
//       'https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=CARDVIP01',
//   },
// ]

const ROLE_LIST = [
  {
    value: 'retailer',
    label: 'Nhân viên bán vé',
  },
  {
    value: 'admin',
    label: 'Quản trị viên',
  },
  {
    value: 'manager',
    label: 'Quản lý',
  },
  {
    value: 'operator',
    label: 'Nhân viên vận hành',
  },
]

interface CreateEmployeeForm {
  employeeId: string
  fullName: string
  email: string
  password: string
  role: 'admin' | 'manager' | 'operator' | 'retailer'
  isActive: boolean
  department_id: string | null
  // cardType: 'Normal Card' | 'VIP Card'
}

interface CreateEmployeeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  departmentId?: string | null
}

export const CreateEmployeeDialog: React.FC<CreateEmployeeDialogProps> = ({
  open,
  onOpenChange,
  departmentId,
}) => {
  const methods = useForm<CreateEmployeeForm>({
    defaultValues: {
      employeeId: '',
      fullName: '',
      email: '',
      password: '',
      role: 'retailer',
      isActive: true,
      department_id: departmentId || null,
    },
  })
  const {
    handleSubmit,
    reset,
    control,
    formState: { isSubmitting },
    // watch,
  } = methods

  // const departments = departmentStore.getFlatDepartments()
  // const employeeIdValue = watch('employeeId')

  const createEmployeeMutation = useCreateEmployee()

  const onSubmit = async (data: CreateEmployeeForm) => {
    try {
      // Validate department_id trước khi submit
      if (!data.department_id) {
        toast.error('Vui lòng chọn phòng ban')
        return
      }

      // Convert form data to match API requirement
      const submitData = {
        ...data,
        department_id: data.department_id, // Đã validate không null ở trên
      }

      await createEmployeeMutation.mutateAsync(submitData as any)
      toast.success('Tạo nhân viên thành công!')
      onOpenChange(false)
      reset({
        employeeId: '',
        fullName: '',
        email: '',
        password: '',
        isActive: true,
        department_id: departmentId || null,
        role: 'retailer',
      })
    } catch (err: any) {
      // Hiển thị lỗi chung
      toast.error(
        err?.message ||
          createEmployeeMutation.error?.message ||
          'Lỗi khi tạo nhân viên',
      )
    }
  }

  return (
    <CustomModal
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title="Thêm nhân viên mới"
      className="w-2xl h-full"
      contentClassName="flex flex-col h-full p-0"
    >
      {/* Scrollable Content */}
      <div className="flex-1 overflow-auto p-6">
        <FormProvider {...methods}>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <FormField
              name="employeeId"
              control={control}
              rules={{ required: 'Vui lòng nhập mã nhân viên' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Mã nhân viên <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Mã nhân viên" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="fullName"
              control={control}
              rules={{ required: 'Vui lòng nhập họ tên' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Họ tên <span className="text-red-500">*</span>
                  </FormLabel>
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
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Email không hợp lệ',
                },
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Email <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Email" type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="password"
              control={control}
              rules={{
                required: 'Vui lòng nhập mật khẩu',
                minLength: { value: 6, message: 'Mật khẩu tối thiểu 6 ký tự' },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/,
                  message:
                    'Mật khẩu phải có ít nhất 1 chữ hoa, 1 chữ thường, 1 số và 1 ký tự đặc biệt',
                },
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Mật khẩu <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Mật khẩu" type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="role"
              control={control}
              rules={{ required: 'Vui lòng chọn vai trò' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Vai trò <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full cursor-pointer">
                        <SelectValue placeholder="Chọn vai trò" />
                      </SelectTrigger>
                      <SelectContent className="w-full">
                        {ROLE_LIST.map((role) => (
                          <SelectItem
                            className="cursor-pointer"
                            key={role.value}
                            value={role.value}
                          >
                            {role.label}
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
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kích hoạt</FormLabel>
                  <div className="flex items-center gap-2 mt-1">
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      id="isActive"
                    />
                    <label htmlFor="isActive">Bật/Tắt</label>
                  </div>
                </FormItem>
              )}
            />
          </div>
          <FormField
            name="department_id"
            control={control}
            rules={{ required: 'Vui lòng chọn phòng ban' }}
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>
                  Phòng ban <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <DepartmentTreeSelector
                    className="w-full"
                    selectedDepartmentId={field.value}
                    onSelect={field.onChange}
                    placeholder="Chọn phòng ban..."
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </FormProvider>
      </div>

      {/* Fixed Buttons at bottom */}
      <div className="flex-shrink-0 bg-white border-t px-6 py-2">
        <div className="flex items-center justify-end gap-3">
          <Button
            variant="outline"
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting || createEmployeeMutation.isPending}
            className="cursor-pointer"
          >
            Hủy
          </Button>
          <Button
            type="button"
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting || createEmployeeMutation.isPending}
            className="cursor-pointer"
          >
            {isSubmitting || createEmployeeMutation.isPending
              ? 'Đang tạo...'
              : 'Tạo mới'}
          </Button>
        </div>
      </div>
    </CustomModal>
  )
}
