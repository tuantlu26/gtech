import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { CustomerItem } from '@/components/white-black-list/CustomerListPage'
import type { WhiteBlackListItem } from '@/components/white-black-list/WhiteListPage'
import { CustomModal } from '@/components/ui/custom-modal'
import { Button } from '@/components/ui/button'

const groups = [
  { label: 'Khách', value: 'customer' },
  { label: 'DS ưu tiên', value: 'white' },
  { label: 'DS đen', value: 'black' },
]

// Zod schema cho validation
const formSchema = z
  .object({
    code: z.string(),
    name: z.string().min(1, 'Họ và tên là bắt buộc'),
    birthday: z.string().optional(),
    phone: z
      .string()
      .regex(/^[0-9]{10,11}$/, 'Số điện thoại không hợp lệ')
      .optional()
      .or(z.literal('')),
    email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
    address: z.string().optional(),
    type: z.enum(['customer', 'white', 'black']),
  })
  .refine(
    (data) => {
      // Custom validation: name bắt buộc khi type không phải customer
      if (data.type !== 'customer' && !data.name.trim()) {
        return false
      }
      return true
    },
    {
      message: 'Họ và tên là bắt buộc khi chọn DS ưu tiên hoặc DS đen',
      path: ['name'],
    },
  )

// Form data type từ zod schema
type FormData = z.infer<typeof formSchema>

export default function WhiteBlackListUpdateModal({
  isOpen,
  onClose,
  selectedCustomer,
}: {
  isOpen: boolean
  onClose: () => void
  selectedCustomer: CustomerItem | WhiteBlackListItem | null
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: '',
      name: '',
      birthday: '',
      phone: '',
      email: '',
      address: '',
      type: 'customer',
    },
  })

  const watchedType = watch('type')

  // Cập nhật form khi selectedCustomer thay đổi
  React.useEffect(() => {
    if (selectedCustomer) {
      reset({
        code: selectedCustomer.code,
        name: selectedCustomer.name,
        birthday: selectedCustomer.birthday,
        phone: selectedCustomer.phone,
        email: selectedCustomer.email,
        address: selectedCustomer.address,
        type: selectedCustomer.type,
      })
    }
  }, [selectedCustomer, reset])

  // Xử lý submit form
  const onSubmit = async (data: FormData) => {
    try {
      console.log('Form data:', data)
      // TODO: Gọi API để cập nhật customer
      // await updateCustomer(selectedCustomer?.id, data)

      // Đóng modal sau khi thành công
      // onClose()
    } catch (error) {
      console.error('Error updating customer:', error)
    }
  }

  if (!selectedCustomer) return null

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title={<span className="font-bold text-xl">Cập nhật</span>}
      contentClassName="p-6"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex gap-8 min-w-[700px]"
      >
        {/* Avatar */}
        <div className="flex flex-col items-center gap-2">
          <img
            src={selectedCustomer.image || '/use-default.jpeg'}
            alt="avatar"
            className="w-48 h-32 rounded-lg object-cover border"
          />
        </div>
        {/* Form */}
        <div className="flex-1 flex flex-col gap-4">
          {/* Mã & Họ tên */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold mb-1 text-[#5C5C5C]">
                Mã
              </label>
              <input
                {...register('code')}
                className="w-full rounded-lg bg-[#F5F5F5] px-4 py-2 text-base font-bold text-[#181818] outline-none border-none"
                readOnly
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold mb-1 text-[#5C5C5C]">
                Họ và tên{' '}
                {watchedType !== 'customer' && (
                  <span className="text-red-500">*</span>
                )}
              </label>
              <input
                {...register('name')}
                className={`w-full rounded-lg bg-[#F5F5F5] px-4 py-2 text-base font-bold text-[#181818] outline-none border-none ${
                  errors.name ? 'border-red-500' : ''
                }`}
              />
              {errors.name && (
                <span className="text-red-500 text-xs mt-1">
                  {errors.name.message}
                </span>
              )}
            </div>
          </div>
          {/* Ngày sinh & Điện thoại */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold mb-1 text-[#5C5C5C]">
                Ngày sinh
              </label>
              <div className="flex items-center pl-4 bg-[#F5F5F5] rounded-lg">
                <span className="text-[#5C5C5C]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M6.10959 1.77778C6.10959 1.34822 5.7784 1 5.36986 1C4.96132 1 4.63014 1.34822 4.63014 1.77778V2.38272H3.72603C2.77277 2.38272 2 3.19524 2 4.19753V7.30864V13.1852C2 14.1875 2.77277 15 3.72603 15H12.274C13.2272 15 14 14.1875 14 13.1852V7.30864V4.19753C14 3.19524 13.2272 2.38272 12.274 2.38272H11.3699V1.77778C11.3699 1.34822 11.0387 1 10.6301 1C10.2216 1 9.89041 1.34822 9.89041 1.77778V2.38272H6.10959V1.77778ZM12.5205 6.53086V4.19753C12.5205 4.05435 12.4102 3.93827 12.274 3.93827H11.3699V4.54321C11.3699 4.97276 11.0387 5.32099 10.6301 5.32099C10.2216 5.32099 9.89041 4.97276 9.89041 4.54321V3.93827H6.10959V4.54321C6.10959 4.97276 5.7784 5.32099 5.36986 5.32099C4.96132 5.32099 4.63014 4.97276 4.63014 4.54321V3.93827H3.72603C3.58985 3.93827 3.47945 4.05435 3.47945 4.19753V6.53086H12.5205ZM3.47945 8.08642H12.5205V13.1852C12.5205 13.3284 12.4102 13.4444 12.274 13.4444H3.72603C3.58985 13.4444 3.47945 13.3284 3.47945 13.1852V8.08642Z"
                      fill="#7C7B7B"
                    />
                  </svg>
                </span>
                <input
                  {...register('birthday')}
                  className="w-full rounded-lg bg-[#F5F5F5] px-4 py-2 text-base font-bold text-[#181818] outline-none border-none"
                />
              </div>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold mb-1 text-[#5C5C5C]">
                Điện thoại
              </label>
              <input
                {...register('phone')}
                className={`w-full rounded-lg bg-[#F5F5F5] px-4 py-2 text-base font-bold text-[#181818] outline-none border-none ${
                  errors.phone ? 'border-red-500' : ''
                }`}
              />
              {errors.phone && (
                <span className="text-red-500 text-xs mt-1">
                  {errors.phone.message}
                </span>
              )}
            </div>
          </div>
          {/* Email */}
          <div>
            <label className="block text-xs font-bold mb-1 text-[#5C5C5C]">
              Email
            </label>
            <input
              {...register('email')}
              className={`w-full rounded-lg bg-[#F5F5F5] px-4 py-2 text-base font-bold text-[#181818] outline-none border-none ${
                errors.email ? 'border-red-500' : ''
              }`}
            />
            {errors.email && (
              <span className="text-red-500 text-xs mt-1">
                {errors.email.message}
              </span>
            )}
          </div>
          {/* Địa chỉ */}
          <div>
            <label className="block text-xs font-bold mb-1 text-[#5C5C5C]">
              Địa chỉ
            </label>
            <input
              {...register('address')}
              className="w-full rounded-lg bg-[#F5F5F5] px-4 py-2 text-base font-normal text-[#181818] outline-none border-none"
              placeholder="Nhập địa chỉ"
            />
          </div>
          {/* Radio group */}
          <div className="flex gap-6 mb-2">
            {groups.map((g) => (
              <label
                key={g.value}
                className="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="radio"
                  {...register('type')}
                  value={g.value}
                  className="accent-[#2D5BFF] w-4 h-4"
                />
                <span className="text-base font-bold">{g.label}</span>
              </label>
            ))}
          </div>
          {/* Actions */}
          <div className="flex justify-end gap-4 mt-4">
            <Button
              type="button"
              variant="outline"
              className="rounded-lg bg-[#ECF0FF] text-[#2D5BFF] border-none font-extrabold text-base px-8 py-3"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Bỏ qua
            </Button>
            <Button
              type="submit"
              className="rounded-lg bg-[#2D5BFF] text-white font-extrabold text-base px-8 py-3"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Đang lưu...' : 'Lưu'}
            </Button>
          </div>
        </div>
      </form>
    </CustomModal>
  )
}
