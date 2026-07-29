import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useForm } from 'react-hook-form'
import { Info } from 'lucide-react'
import { IdentityGroupMultiSelect } from '../ui/identity-group-multi-select'
import type { VoucherFormData } from '@/types/voucher.types'
import type { Voucher } from '@/lib/parking-service/types'
import { CustomModal } from '@/components/ui/custom-modal'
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
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import DateTimePicker from '@/components/ui/date-time-picker'
import { TimeInput } from '@/components/ui/time-input'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useIdentityGroupsForSelect } from '@/hooks/useIdentityGroups'
import { formatCurrency, formatPrice } from '@/utils/currencyFormatter'
import { transformVoucherToFormData } from '@/hooks/useVouchers'

interface VoucherModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  voucher?: Voucher | null
  onSubmit: (data: VoucherFormData) => Promise<Voucher | undefined> | void
  loading?: boolean
}

// Options cho các dropdown theo API mới
const TYPE_OPTIONS = [
  { value: 'REUSEABLE' as const, label: 'Có thể sử dụng nhiều lần' },
  { value: 'NON_REUSEABLE' as const, label: 'Chỉ dùng một lần' },
]

const DISCOUNT_TYPE_OPTIONS = [
  { value: 'cash' as const, label: 'Giảm theo số tiền' },
  { value: 'time' as const, label: 'Giảm thời gian gửi xe' },
]

// Helper function để format giá trị mặc định
const getDefaultValues = (voucher?: Voucher | null): VoucherFormData => {
  if (voucher) {
    // Sử dụng transformVoucherToFormData từ hooks để chuyển đổi từ Voucher sang VoucherFormData
    return transformVoucherToFormData(voucher)
  }

  return {
    name: '',
    type: 'REUSEABLE',
    discountType: 'cash',
    discountAmount: 0,
    quantity: undefined,
    identityGroupIds: [],
    fromDate: '',
    toDate: '',
    fromTime: '00:00',
    toTime: '23:59',
  }
}

/**
 * Modal tạo mới và chỉnh sửa voucher cho bãi đỗ xe
 * Tối ưu hóa với React.memo và useCallback để tránh re-render không cần thiết
 */
export const VoucherModal: React.FC<VoucherModalProps> = memo(
  ({ open, onOpenChange, voucher: initialVoucher, onSubmit, loading }) => {
    // State quản lý voucher internal
    const [voucher, setVoucher] = useState<Voucher | null>(
      initialVoucher || null,
    )

    const isEditing = !!voucher
    const title = isEditing ? 'Chỉnh sửa voucher' : 'Thêm mới Voucher'

    // Lấy danh sách nhóm định danh
    const { data: identityGroups = [] } = useIdentityGroupsForSelect()

    // Tạo options cho select nhóm định danh được memoized
    const identityGroupOptions = useMemo(
      () =>
        identityGroups.map((group: any) => ({
          id: group.id,
          name: group.group_name || group.name,
          vehicleTypeLabel:
            group.vehicleType === 0
              ? 'Ô tô'
              : group.vehicleType === 1
                ? 'Xe máy'
                : 'Xe đạp',
          type: group.type,
        })),
      [identityGroups],
    )

    // Tạo defaultValues được memoized để tránh tạo mới object mỗi lần render
    const defaultValues = getDefaultValues(voucher)

    // Setup form với react-hook-form
    const form = useForm<VoucherFormData>({
      defaultValues,
    })

    // Reset voucher khi modal mở/đóng hoặc initialVoucher thay đổi
    useEffect(() => {
      if (open) {
        setVoucher(initialVoucher || null)
      } else {
        // Reset khi đóng modal
        setVoucher(null)
      }
    }, [open, initialVoucher])

    // Reset form khi modal mở/đóng hoặc voucher thay đổi
    useEffect(() => {
      if (open) {
        const newDefaultValues = getDefaultValues(voucher)
        form.reset(newDefaultValues)
      }
    }, [open, voucher, form])

    // Xử lý submit form được memoized
    const handleSubmit = useCallback(
      async (data: VoucherFormData) => {
        // Log data để debug
        console.log('Form data being submitted:', data)

        try {
          // Gọi onSubmit để xử lý tạo/cập nhật voucher
          const result = await onSubmit(data)

          // Nếu đang tạo mới và thành công, chuyển sang edit mode
          if (!voucher && result) {
            setVoucher(result)
            // Không đóng modal, để user tiếp tục chỉnh sửa
            return
          }
        } catch (error) {
          // Error đã được handle trong onSubmit
          console.error('Error in handleSubmit:', error)
        }
      },
      [onSubmit, voucher],
    )

    // Xử lý đóng modal được memoized
    const handleClose = useCallback(() => {
      onOpenChange(false)
      form.reset(getDefaultValues())
    }, [onOpenChange, form])

    return (
      <CustomModal
        isOpen={open}
        onClose={handleClose}
        title={title}
        className="w-1/3"
        contentClassName="max-h-[90vh]"
      >
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tên voucher - span toàn bộ */}
              <FormField
                control={form.control}
                name="name"
                rules={{ required: 'Vui lòng nhập tên voucher' }}
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel className="text-sm font-semibold">
                      <span className="text-red-500">*</span> Tên
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Nhập tên voucher" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Loại voucher */}
              <FormField
                control={form.control}
                name="type"
                rules={{ required: 'Loại voucher là bắt buộc' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold">
                      <span className="text-red-500">*</span> Loại
                    </FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn loại voucher" />
                        </SelectTrigger>
                        <SelectContent>
                          {TYPE_OPTIONS.map((option) => (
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

              {/* Số lượng phát hành */}
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => {
                  const currentType = form.watch('type')
                  const isDisabled = currentType === 'REUSEABLE'

                  return (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold">
                        Số lượng phát hành
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          min="0"
                          step="1"
                          disabled={isDisabled}
                          {...field}
                          value={field.value || ''}
                          onChange={(e) => {
                            const value = e.target.value
                            field.onChange(
                              value === '' ? undefined : Number(value),
                            )
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )
                }}
              />

              {/* Hình thức giảm giá */}
              <FormField
                control={form.control}
                name="discountType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold">
                      Hình thức giảm giá
                    </FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={(value) => {
                          console.log('DiscountType changed to:', value)
                          field.onChange(value)
                        }}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn hình thức giảm giá" />
                        </SelectTrigger>
                        <SelectContent>
                          {DISCOUNT_TYPE_OPTIONS.map((option) => (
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

              {/* Giá trị giảm giá */}
              <FormField
                control={form.control}
                name="discountAmount"
                render={({ field }) => {
                  const discountType = form.watch('discountType')
                  const isTimeDiscount = discountType === 'time'
                  const label = isTimeDiscount
                    ? 'Giá trị giảm giá (Phút)'
                    : 'Giá trị giảm giá (VNĐ)'

                  const [displayValue, setDisplayValue] = useState('')
                  const [isFocused, setIsFocused] = useState(false)
                  const isFirstMount = useRef(true)
                  const previousDiscountType = useRef(discountType)

                  // Clear giá trị khi user thay đổi discount type (không clear khi form reset với voucher data)
                  useEffect(() => {
                    if (isFirstMount.current) {
                      isFirstMount.current = false
                      previousDiscountType.current = discountType
                      return
                    }

                    // Chỉ clear khi discount type thực sự thay đổi do user action
                    if (previousDiscountType.current !== discountType) {
                      field.onChange(0)
                      setDisplayValue('')
                      previousDiscountType.current = discountType
                    }
                  }, [isTimeDiscount, discountType, field.onChange])

                  // Update display value khi field value hoặc focus state thay đổi
                  useEffect(() => {
                    if (field.value > 0) {
                      if (isTimeDiscount) {
                        if (isFocused) {
                          setDisplayValue(field.value.toString())
                        } else {
                          setDisplayValue(`${field.value} phút`)
                        }
                      } else {
                        // VNĐ: Format khác nhau giữa focus và blur
                        if (isFocused) {
                          setDisplayValue(formatPrice(field.value)) // Chỉ dấu chấm
                        } else {
                          setDisplayValue(formatCurrency(field.value)) // Có "đ"
                        }
                      }
                    } else {
                      setDisplayValue('')
                    }
                  }, [field.value, isFocused]) // Trigger khi value hoặc focus thay đổi

                  const handleFocus = () => {
                    setIsFocused(true)
                    if (field.value > 0) {
                      if (isTimeDiscount) {
                        setDisplayValue(field.value.toString())
                      } else {
                        // VNĐ: Chỉ hiển thị dấu chấm, không có đơn vị
                        setDisplayValue(formatPrice(field.value))
                      }
                    }
                  }

                  const handleBlur = () => {
                    setIsFocused(false)
                    if (field.value > 0) {
                      if (isTimeDiscount) {
                        setDisplayValue(`${field.value} phút`)
                      } else {
                        setDisplayValue(formatCurrency(field.value)) // Có "đ"
                      }
                    }
                  }

                  const handleChange = (
                    e: React.ChangeEvent<HTMLInputElement>,
                  ) => {
                    const value = e.target.value

                    if (isTimeDiscount) {
                      // Phút: Chỉ cho phép nhập số
                      const numericValue = value.replace(/[^\d]/g, '')
                      setDisplayValue(numericValue)
                      field.onChange(
                        numericValue === '' ? 0 : Number(numericValue),
                      )
                    } else {
                      // VNĐ: Loại bỏ tất cả ký tự không phải số và format chỉ với dấu chấm
                      const numericValue = value.replace(/[^\d]/g, '')
                      const numberValue =
                        numericValue === '' ? 0 : Number(numericValue)

                      // Format chỉ với dấu chấm, không có đơn vị khi đang nhập
                      if (numericValue) {
                        setDisplayValue(formatPrice(numberValue))
                      } else {
                        setDisplayValue('')
                      }

                      field.onChange(numberValue)
                    }
                  }

                  return (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold">
                        {label}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="0"
                          value={displayValue}
                          onFocus={handleFocus}
                          onBlur={handleBlur}
                          onChange={handleChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )
                }}
              />

              {/* Nhóm định danh khả dụng - span toàn bộ */}
              <FormField
                control={form.control}
                name="identityGroupIds"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel className="font-semibold text-sm">
                      Nhóm định danh khả dụng{' '}
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="size-4 text-gray-500" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-[250px] text-sm font-medium">
                          Nhóm định danh nào có thể dùng voucher này? (Bỏ trống
                          nếu muốn tất cả đều khả dụng)
                        </TooltipContent>
                      </Tooltip>
                    </FormLabel>
                    <FormControl>
                      <IdentityGroupMultiSelect
                        options={identityGroupOptions}
                        selectedValues={field.value}
                        onSelectionChange={field.onChange}
                        placeholder="Nhóm định danh"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Hạn sử dụng */}
            <div className="space-y-1">
              <div className="text-sm font-semibold flex items-center gap-1">
                Hạn sử dụng
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="size-4 text-gray-500 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[200px] text-sm font-medium">
                    Để trống nếu khung thời gian chưa được xác định
                  </TooltipContent>
                </Tooltip>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Từ ngày */}
                <FormField
                  control={form.control}
                  name="fromDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <DateTimePicker
                          value={field.value || ''}
                          onChange={field.onChange}
                          placeholder="Từ ngày"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Đến ngày */}
                <FormField
                  control={form.control}
                  name="toDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <DateTimePicker
                          value={field.value || ''}
                          onChange={field.onChange}
                          placeholder="Đến ngày"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Khung thời gian sử dụng trong ngày */}
            <div className="space-y-2">
              <div className="text-sm font-semibold flex items-center gap-1">
                Khung thời gian sử dụng trong ngày{' '}
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="size-4 text-gray-500 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[200px] text-sm font-medium">
                    Để trống nếu khung thời gian chưa được xác định
                  </TooltipContent>
                </Tooltip>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Từ giờ */}
                <FormField
                  control={form.control}
                  name="fromTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <TimeInput
                          value={field.value}
                          onChange={field.onChange}
                          label="Từ giờ"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Đến giờ */}
                <FormField
                  control={form.control}
                  name="toTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <TimeInput
                          value={field.value}
                          onChange={field.onChange}
                          label="Đến giờ"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={loading}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={loading}>
                {loading
                  ? isEditing
                    ? 'Đang cập nhật...'
                    : 'Đang tạo...'
                  : isEditing
                    ? 'Cập nhật voucher'
                    : 'Tạo voucher'}
              </Button>
            </div>
          </form>
        </Form>
      </CustomModal>
    )
  },
)

VoucherModal.displayName = 'VoucherModal'
