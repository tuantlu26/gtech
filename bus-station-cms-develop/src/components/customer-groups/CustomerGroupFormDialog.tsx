import { useForm } from 'react-hook-form'
import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import z from 'zod'
import { Check, Info, X } from 'lucide-react'
import type { CustomerCollection } from '@/lib/parking-service/types/customer.types'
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
import { TreeSelect } from '@/components/ui/tree-select'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useCustomerGroupsForSelect } from '@/hooks/useCustomerGroups'

// Component riêng để xử lý input thời gian gia hạn tự động
const AutoRenewalInput = React.memo(
  ({
    field,
  }: {
    field: {
      name: string
      value: number | undefined
      onChange: (value: number | undefined) => void
      onBlur: () => void
      disabled?: boolean
    }
  }) => {
    // State nội bộ để quản lý giá trị hiển thị
    const [displayValue, setDisplayValue] = React.useState(
      field.value === undefined ? '' : field.value.toString(),
    )

    // Đồng bộ displayValue với field.value khi field.value thay đổi từ bên ngoài
    React.useEffect(() => {
      setDisplayValue(field.value === undefined ? '' : field.value.toString())
    }, [field.value])

    const handleClear = () => {
      setDisplayValue('')
      field.onChange(undefined)
    }

    return (
      <div className="relative">
        <Input
          name={field.name}
          type="text"
          className="w-full pr-8"
          value={displayValue}
          onChange={(e) => {
            const inputValue = e.target.value

            // Chỉ cho phép nhập số (bao gồm cả số 0) và string rỗng
            if (inputValue === '' || /^\d+$/.test(inputValue)) {
              setDisplayValue(inputValue) // Cập nhật hiển thị

              // Xử lý giá trị cho form
              if (inputValue.trim() === '') {
                field.onChange(undefined)
              } else {
                const numValue = Number(inputValue.trim())
                if (!isNaN(numValue) && numValue >= 0) {
                  field.onChange(numValue)
                }
              }
            }
            // Nếu không phải số, không làm gì cả (không cập nhật displayValue)
          }}
          onPaste={(e) => {
            // Xử lý paste - chỉ cho phép paste số
            const pasteText = e.clipboardData.getData('text')
            if (pasteText && !/^\d+$/.test(pasteText)) {
              e.preventDefault() // Chặn paste nếu không phải số
            }
          }}
          onKeyDown={(e) => {
            // Chặn các phím không phải số (trừ các phím điều khiển)
            const allowedKeys = [
              'Backspace',
              'Delete',
              'Tab',
              'Escape',
              'Enter',
              'Home',
              'End',
              'ArrowLeft',
              'ArrowRight',
              'ArrowUp',
              'ArrowDown',
            ]

            if (
              !allowedKeys.includes(e.key) &&
              !e.ctrlKey &&
              !e.metaKey && // Cho phép Ctrl+A, Ctrl+C, Ctrl+V, etc.
              !/^\d$/.test(e.key)
            ) {
              e.preventDefault()
            }
          }}
          onBlur={() => {
            field.onBlur()
            // Chỉ reset displayValue nếu có giá trị hợp lệ
            // Nếu field.value là undefined thì giữ nguyên displayValue rỗng
            if (field.value !== undefined) {
              setDisplayValue(field.value.toString())
            } else {
              setDisplayValue('') // Đảm bảo hiển thị rỗng khi không có giá trị
            }
          }}
          disabled={field.disabled}
          placeholder="Nhập số ngày"
        />
        {displayValue && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            disabled={field.disabled}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    )
  },
)

AutoRenewalInput.displayName = 'AutoRenewalInput'

// Giá trị mặc định cho form
const getDefaultFormValues = (group?: Partial<CustomerCollection>) => ({
  name: group?.name || '',
  code: group?.code || '',
  parentId: group?.parentId || '',
  autoRenewal: group?.autoRenewal,
})
const customerGroupFormSchema = z.object({
  name: z.string().min(1, 'Vui lòng nhập Tên Nhóm Khách hàng'),
  autoRenewal: z
    .number()
    .min(0, 'Thời gian gia hạn phải là số không âm')
    .optional(),
  parentId: z.string().optional(),
})

type CustomerGroupFormValues = z.infer<typeof customerGroupFormSchema>

export type { CustomerGroupFormValues }

interface CustomerGroupFormDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  initialData?: Partial<CustomerCollection>
  onSubmit: (data: CustomerGroupFormValues) => void
  loading?: boolean
}

export default function CustomerGroupFormDialog({
  open,
  onOpenChange,
  initialData,
  onSubmit,
  loading = false,
}: CustomerGroupFormDialogProps) {
  const form = useForm<CustomerGroupFormValues>({
    defaultValues: getDefaultFormValues(initialData),
    resolver: zodResolver(customerGroupFormSchema),
  })

  // Query để lấy danh sách nhóm khách hàng cho dropdown
  const { data: customerGroups } = useCustomerGroupsForSelect()

  // Reset form khi modal mở/đóng hoặc có initialData mới
  React.useEffect(() => {
    form.reset(getDefaultFormValues(initialData))
  }, [initialData, open, form])

  // Xử lý submit form
  const handleSubmit = (data: CustomerGroupFormValues) => {
    onSubmit(data)
  }

  // Chuyển đổi customer groups thành options cho TreeSelect
  // Loại bỏ nhóm hiện tại khỏi danh sách để tránh tự tham chiếu
  const parentGroupOptions = React.useMemo(() => {
    if (!customerGroups) return []

    return customerGroups
      .filter((group) => group.id !== initialData?.id) // Loại bỏ chính nó
      .map((group) => ({
        id: group.id!,
        name: group.name,
        code: group.code,
        parentId: group.parentId,
      }))
  }, [customerGroups, initialData?.id])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="border-b pb-4">
          <DialogTitle>
            {initialData?.id ? 'Chỉnh sửa' : 'Thêm mới'} Nhóm khách hàng
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-10 mt-6"
            autoComplete="off"
          >
            {/* Tên nhóm khách hàng */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-sm">
                    <span className="text-red-500">*</span> Tên
                  </FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Nhóm cha */}
            <FormField
              control={form.control}
              name="parentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold">
                    Nhóm khách hàng cha
                  </FormLabel>
                  <FormControl>
                    <TreeSelect
                      options={parentGroupOptions}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder="Chọn nhóm khách hàng"
                      searchPlaceholder="Tìm kiếm nhóm cha..."
                      emptyMessage="Không tìm thấy nhóm nào"
                      className="w-full"
                      clearable
                      initialExpandedNodes={
                        new Set(parentGroupOptions.map((option) => option.id))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Thời gian gia hạn tự động */}
            <FormField
              control={form.control}
              name="autoRenewal"
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold">
                      Thời gian gia hạn tự động sau khi hết hạn
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="size-4 text-blue-400 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs font-medium text-sm">
                          Hệ thống sẽ tự động gia hạn cho các phương tiện thuộc
                          nhóm này thêm một số ngày nhất định mà không cần người
                          dùng thực hiện thao tác thủ công
                        </TooltipContent>
                      </Tooltip>
                    </FormLabel>
                    <FormControl>
                      <AutoRenewalInput field={field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )
              }}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
                className="cursor-pointer"
              >
                <X className="size-4" />
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="cursor-pointer"
              >
                <Check className="size-4" />
                {loading
                  ? 'Đang xử lý...'
                  : initialData?.id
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
