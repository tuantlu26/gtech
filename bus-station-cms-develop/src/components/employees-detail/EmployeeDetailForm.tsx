import { FormProvider } from 'react-hook-form'
import EmployeeAvatarCard from './EmployeeAvatarCard'
import MultiSelectFleet from './MultiSelectFleet'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import DepartmentTreeSelector from '@/components/employees/DepartmentTreeSelector'

/**
 * EmployeeDetailForm: Form chi tiết nhân viên, tách từ page chi tiết nhân viên.
 * Nhận props từ parent: methods, handleSubmit, onSubmit, control, employee, fleets, ...
 * Sử dụng FormProvider để truyền context cho các field con.
 */
const EmployeeDetailForm = ({
  methods,
  handleSubmit,
  onSubmit,
  control,
  employee,
  fleets,
  isFleetsLoading,
  isAssignedFleetsLoading,
  isSubmitting,
  isFormSubmitting,
  updateEmployeeMutation,
  assignFleetMutation,
  navigate,
}: any) => (
  <FormProvider {...methods}>
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-8 h-full"
    >
      <div className="flex gap-8 px-4">
        {/* Ảnh + info */}
        <EmployeeAvatarCard
          avatarUrl={employee.avatarUrl}
          fullName={employee.fullName}
          imageName={employee.imageName || 'Image_name123.jpg'}
          imageSizeMb={employee.imageSizeMb || '24'}
        />
        <div className="w-full space-y-4">
          {/* Thông tin cơ bản */}
          <div className="grid grid-cols-2 gap-6">
            <div className="flex flex-col justify-between">
              <label className="block text-xs font-bold text-[#8A8A8A] mb-1">
                Mã nhân viên
              </label>
              <Input
                value={employee.employeeId}
                disabled
                className="bg-[#EFEFEF] text-[#181818] font-semibold"
              />
            </div>
            <FormField
              name="fullName"
              control={control}
              rules={{ required: 'Vui lòng nhập họ tên' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-xs font-bold text-[#8A8A8A]">
                    Họ tên
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Họ tên" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="w-full">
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
                    <FormLabel className="block text-xs font-bold text-[#8A8A8A]">
                      Email
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Email" type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {/* Chọn phòng ban */}
            <FormField
              name="department_id"
              control={control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-xs font-bold text-[#8A8A8A]">
                    Phòng ban
                  </FormLabel>
                  <FormControl>
                    <DepartmentTreeSelector
                      selectedDepartmentId={field.value}
                      onSelect={field.onChange}
                      placeholder="Chọn phòng ban..."
                      className="w-full"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Fleet selector - luôn render FormField để tránh lỗi hooks */}
          <div
            style={{
              display: employee.role === 'retailer' ? 'block' : 'none',
            }}
          >
            <FormField
              name="fleetIds"
              control={control}
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel className="block text-xs font-bold text-[#8A8A8A]">
                    Nhà xe (có thể chọn nhiều)
                  </FormLabel>
                  <MultiSelectFleet
                    value={field.value}
                    onChange={field.onChange}
                    options={fleets}
                    disabled={
                      isFleetsLoading ||
                      isAssignedFleetsLoading ||
                      employee.role !== 'retailer'
                    }
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="col-span-2 flex items-center gap-3 mt-2">
            <FormField
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-xs font-bold text-[#8A8A8A]">
                    Kích hoạt
                  </FormLabel>
                  <div className="flex items-center gap-2 mt-1">
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      id="isActive"
                    />
                    <label htmlFor="isActive" className="text-gray-600">
                      {field.value ? 'Đang hoạt động' : 'Ngừng hoạt động'}
                    </label>
                  </div>
                </FormItem>
              )}
            />
          </div>
          <div className="col-span-2 mt-2">
            <label className="block text-xs font-bold text-[#8A8A8A] mb-1">
              Mô tả
            </label>
            <textarea
              className="w-full bg-[#F8F8F8] rounded-xl p-4 min-h-[100px] text-sm"
              placeholder="Text"
              maxLength={200}
              defaultValue={
                employee.description ? String(employee.description) : ''
              }
            />
            <div className="text-xs text-[#5C5C5C] text-right mt-1">0/200</div>
          </div>
        </div>
      </div>
      {/* Nút lưu/bỏ qua */}
      <div className="flex justify-start px-6 gap-4 border-t border-gray-100 pt-6 mt-auto">
        <Button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 rounded-lg cursor-pointer"
          disabled={
            isSubmitting ||
            isFormSubmitting ||
            updateEmployeeMutation.isPending ||
            assignFleetMutation.isPending
          }
        >
          {isSubmitting ||
          isFormSubmitting ||
          updateEmployeeMutation.isPending ||
          assignFleetMutation.isPending
            ? 'Đang lưu...'
            : 'Lưu'}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="font-bold px-8 rounded-lg text-[#2D5BFF] bg-[#ECF0FF] border-none cursor-pointer"
          onClick={() => navigate({ to: '/person-management/employees' })}
          disabled={
            isSubmitting ||
            isFormSubmitting ||
            updateEmployeeMutation.isPending ||
            assignFleetMutation.isPending
          }
        >
          Bỏ qua
        </Button>
      </div>
    </form>
  </FormProvider>
)

export default EmployeeDetailForm
