import { useForm } from 'react-hook-form'
import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Check, CheckCircle2, Plus, X, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import type { Customer } from '@/lib/parking-service/types/customer.types'

import type { AccessKey } from '@/lib/parking-service/types/access-key.types'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { CustomModal } from '@/components/ui/custom-modal'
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
import { Textarea } from '@/components/ui/textarea'

import { TreeSelect } from '@/components/ui/tree-select'
import { VehicleFormDialog } from '@/components/vehicles/VehicleFormDialog'
import IdentityClassificationFormDialog from '@/components/identity-classifications/IdentityClassificationFormDialog'
import { useCustomerGroupsForSelect } from '@/hooks/useCustomerGroups'
import { useVehiclesByCustomer } from '@/hooks/useParkingVehicles'
import {
  useCreateCustomer,
  useCustomerById,
  useUpdateCustomer,
} from '@/hooks/useCustomers'
import { formatDate, formatTime } from '@/utils/dateFormatter'

// Schema validation cho form
const customerFormSchema = z.object({
  name: z
    .string()
    .min(1, 'Vui lòng nhập tên khách hàng')
    .max(255, 'Tên không được quá 255 ký tự'),
  code: z
    .string()
    .min(1, 'Vui lòng nhập mã khách hàng')
    .max(50, 'Mã không được quá 50 ký tự'),
  phoneNumber: z
    .string()
    .optional()
    .or(z.literal(''))
    .refine(
      (value) => {
        // Nếu không có giá trị thì hợp lệ (optional)
        if (!value || value === '') return true
        // Kiểm tra số điện thoại: 10 số, bắt đầu từ 0
        const phoneRegex = /^0[0-9]{9}$/
        return phoneRegex.test(value)
      },
      {
        message: 'Số điện thoại phải có 10 số và bắt đầu từ số 0',
      },
    ),
  address: z
    .string()
    .optional()
    .or(z.literal(''))
    .refine(
      (value) => {
        // Nếu không có giá trị thì hợp lệ (optional)
        if (!value || value === '') return true
        // Kiểm tra giới hạn 200 ký tự
        return value.length <= 200
      },
      {
        message: 'Địa chỉ không được quá 200 ký tự',
      },
    ),
  collectionId: z.string().optional().or(z.literal('')),
})

type CustomerFormData = z.infer<typeof customerFormSchema>

// Giá trị mặc định cho form
const getDefaultFormValues = (
  customer?: Partial<Customer>,
): CustomerFormData => ({
  name: customer?.name || '',
  code: customer?.code || '',
  phoneNumber: customer?.phoneNumber || '',
  address: customer?.address || '',
  collectionId: customer?.collectionId || '',
})

interface CustomerFormDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  editingId?: string // ID khách hàng để edit (optional)
  onCustomerCreated?: (customerId: string) => void // Callback khi tạo khách hàng thành công
}

export default function CustomerFormDialog({
  open,
  onOpenChange,
  editingId: initialEditingId,
  onCustomerCreated,
}: CustomerFormDialogProps) {
  // State quản lý editingId internal
  const [editingId, setEditingId] = React.useState<string | undefined>(
    initialEditingId,
  )

  const [isVehicleModalOpen, setIsVehicleModalOpen] = React.useState(false)
  const [selectedVehicleId, setSelectedVehicleId] = React.useState<string>('')
  const [isIdentityModalOpen, setIsIdentityModalOpen] = React.useState(false)
  const [selectedIdentityId, setSelectedIdentityId] = React.useState<string>('')

  // Fetch customer data nếu đang edit
  const { data: customerData, isLoading: isLoadingCustomer } = useCustomerById(
    editingId || '',
    Boolean(editingId),
  )

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: getDefaultFormValues(),
  })

  // Mutations
  const createMutation = useCreateCustomer()
  const updateMutation = useUpdateCustomer()

  // Query để lấy danh sách nhóm khách hàng cho dropdown
  const { data: customerGroups } = useCustomerGroupsForSelect()

  // Query để lấy danh sách phương tiện của khách hàng (chỉ khi đang chỉnh sửa)
  const { data: vehiclesData } = useVehiclesByCustomer(
    editingId || '',
    Boolean(editingId),
  )

  const vehicles: Array<AccessKey> = React.useMemo(() => {
    return vehiclesData?.data || []
  }, [vehiclesData?.data])

  // Reset editingId khi modal mở/đóng hoặc initialEditingId thay đổi
  React.useEffect(() => {
    if (open) {
      setEditingId(initialEditingId)
    } else {
      // Reset khi đóng modal
      setEditingId(undefined)
    }
  }, [open, initialEditingId])

  // Reset form khi modal mở/đóng hoặc có customerData mới
  React.useEffect(() => {
    form.reset(getDefaultFormValues(customerData))
  }, [customerData, open])

  // Xử lý submit form
  const handleSubmit = async (data: CustomerFormData) => {
    try {
      if (editingId && customerData) {
        await updateMutation.mutateAsync({
          id: editingId,
          ...data,
        } as Customer)
        toast.success('Cập nhật khách hàng thành công!')
      } else {
        const newCustomer = await createMutation.mutateAsync(data)
        toast.success('Tạo khách hàng thành công!')

        // Gọi callback nếu có
        if (onCustomerCreated && newCustomer.id) {
          onCustomerCreated(newCustomer.id)
        }

        // Chuyển sang mode edit với customer vừa tạo
        if (newCustomer.id) {
          setEditingId(newCustomer.id)
          // Không đóng modal, để user tiếp tục chỉnh sửa
          return
        }
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra khi lưu khách hàng!')
      console.error('Customer submit error:', error)
    }
  }

  // Xử lý mở modal tạo phương tiện
  const handleCreateVehicle = React.useCallback(() => {
    setSelectedVehicleId('')
    setIsVehicleModalOpen(true)
  }, [])

  // Xử lý mở modal sửa phương tiện
  const handleEditVehicle = React.useCallback((accessKey: AccessKey) => {
    setSelectedVehicleId(accessKey.id || '')
    setIsVehicleModalOpen(true)
  }, [])

  // Xử lý mở modal sửa định danh
  const handleEditIdentity = React.useCallback((identityId: string) => {
    setSelectedIdentityId(identityId)
    setIsIdentityModalOpen(true)
  }, [])

  const isLoading =
    createMutation.isPending || updateMutation.isPending || isLoadingCustomer

  const isEditing = Boolean(editingId)

  return (
    <>
      <CustomModal
        isOpen={open}
        onClose={() => onOpenChange(false)}
        title={`${isEditing ? 'Chỉnh sửa' : 'Thêm mới'} khách hàng`}
        className={`${!isEditing ? 'w-[600px]' : 'w-full max-w-[1400px] mx-auto'}`}
        contentClassName="p-0"
      >
        <div className="flex flex-col xl:flex-row gap-6 p-6 mt-4">
          {/* Form khách hàng - bên trái */}
          <div className="flex-1 min-w-0">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleSubmit)}
                className="space-y-8"
                autoComplete="off"
              >
                <div className="flex gap-x-4">
                  {/* Tên khách hàng */}
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem className="w-full">
                        <FormLabel className="text-sm font-bold">
                          <span className="text-red-500">*</span>Tên
                        </FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Mã khách hàng */}
                  <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem className="w-full">
                        <FormLabel className="text-sm font-bold">
                          <span className="text-red-500">*</span>Mã
                        </FormLabel>
                        <FormControl className="w-full">
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex gap-x-4">
                  {/* Số điện thoại */}
                  <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem className="w-full">
                        <FormLabel className="text-sm font-bold">
                          Số điện thoại
                        </FormLabel>
                        <FormControl>
                          <Input {...field} type="tel" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Địa chỉ */}
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem className="w-full">
                        <FormLabel className="text-sm font-bold">
                          Địa chỉ
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            rows={1}
                            className="min-h-9 overflow-hidden"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                {/* Nhóm khách hàng */}
                <FormField
                  control={form.control}
                  name="collectionId"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel className="text-sm font-bold">
                        Nhóm khách hàng
                      </FormLabel>
                      <FormControl>
                        <TreeSelect
                          options={
                            customerGroups?.map((group) => ({
                              id: group.id!,
                              name: group.name,
                              code: group.code,
                              parentId: group.parentId,
                            })) || []
                          }
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder="Chọn nhóm khách hàng"
                          searchPlaceholder="Tìm kiếm nhóm khách hàng..."
                          emptyMessage="Không tìm thấy nhóm khách hàng"
                          className="w-full"
                          clearable
                          initialExpandedNodes={
                            new Set(
                              customerGroups?.map((group) => group.id!) || [],
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Nút submit */}
                <div className="flex gap-2 pt-4 border-t border-gray-200 justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                    disabled={isLoading}
                    className="cursor-pointer"
                  >
                    <X className="size-4" />
                    Hủy bỏ
                  </Button>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="cursor-pointer"
                  >
                    <Check className="size-4" />
                    {isLoading
                      ? 'Đang xử lý...'
                      : isEditing
                        ? 'Cập nhật'
                        : 'Lưu'}
                  </Button>
                </div>
              </form>
            </Form>
          </div>

          {/* Danh sách phương tiện - bên phải (chỉ hiển thị khi đang chỉnh sửa) */}
          {isEditing && (
            <div className="flex-2 min-w-0 border-t xl:border-t-0 xl:border-l pt-6 xl:pt-0 xl:pl-6 w-full xl:min-w-[700px]">
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">
                    Danh sách Phương tiện của khách hàng
                  </h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCreateVehicle}
                    className="cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Đăng ký Phương tiện
                  </Button>
                </div>

                {/* Bảng phương tiện */}
                {vehicles.length > 0 ? (
                  <div className="overflow-x-auto -mx-2 xl:mx-0">
                    <table className="w-full min-w-[700px] text-sm border-collapse border border-gray-200">
                      <thead>
                        <tr className="bg-gray-50 font-semibold">
                          <th className=" px-4 py-2 text-left">Tên</th>
                          <th className=" px-4 py-2 text-left">Biển số</th>
                          <th className=" px-4 py-2 text-left">Nhóm</th>
                          <th className=" px-4 py-2 text-left">Hết hạn</th>
                          <th className=" px-4 py-2 text-center">TT</th>
                          <th className=" px-4 py-2 text-center"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {vehicles.map((accessKey) => (
                          <React.Fragment key={accessKey.id}>
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-2">
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <span className="font-semibold">
                                        {accessKey.name}
                                      </span>
                                    </TooltipTrigger>
                                    <TooltipContent className="text-sm font-medium">
                                      {accessKey.name}
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </td>
                              <td className="px-4 py-2">
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <span className="text-[#006c9c] font-bold">
                                        {accessKey.code}
                                      </span>
                                    </TooltipTrigger>
                                    <TooltipContent className="text-sm font-medium">
                                      {accessKey.code}
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </td>
                              <td className="px-4 py-2">
                                {accessKey.collection?.name ? (
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <span className="font-semibold">
                                          {accessKey.collection.name}
                                        </span>
                                      </TooltipTrigger>
                                      <TooltipContent className="text-sm font-medium">
                                        {accessKey.collection.name}
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                ) : (
                                  '-'
                                )}
                              </td>
                              <td className="px-4 py-2">
                                {accessKey.expiredUtc ? (
                                  <div className="text-sm font-medium">
                                    <p>{formatDate(accessKey.expiredUtc)}</p>
                                    <p>{formatTime(accessKey.expiredUtc)}</p>
                                  </div>
                                ) : (
                                  '-'
                                )}
                              </td>
                              <td className="px-4 py-2">
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <div className="flex justify-center">
                                        {accessKey.status === 1 ? (
                                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                                        ) : (
                                          <XCircle className="h-5 w-5 text-red-600" />
                                        )}
                                      </div>
                                    </TooltipTrigger>
                                    <TooltipContent className="text-sm font-medium">
                                      {accessKey.status === 1
                                        ? 'Đang sử dụng'
                                        : 'Đã khóa'}
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </td>
                              <td className="px-4 py-2 text-center">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditVehicle(accessKey)}
                                  className="cursor-pointer text-blue-600 hover:text-white underline"
                                >
                                  Sửa
                                </Button>
                              </td>
                            </tr>
                            <tr>
                              <td
                                colSpan={6}
                                className="border-b px-4 py-2 bg-gray-50"
                              >
                                <div className="text-sm">
                                  {accessKey.metrics &&
                                  accessKey.metrics.length > 0 ? (
                                    <>
                                      <span className="font-medium">
                                        Định danh đang liên kết (
                                        {accessKey.metrics.length}):{' '}
                                      </span>

                                      <span className="text-blue-600">
                                        {accessKey.metrics.map(
                                          (metric, index) => (
                                            <span
                                              key={`${accessKey.id}-${index}`}
                                            >
                                              <button
                                                type="button"
                                                className="text-blue-600 hover:underline"
                                                onClick={() =>
                                                  handleEditIdentity(metric.id)
                                                }
                                              >
                                                {metric.name} ({metric.code})
                                              </button>
                                              {index <
                                                (accessKey.metrics?.length ||
                                                  0) -
                                                  1 && ', '}
                                            </span>
                                          ),
                                        )}
                                      </span>
                                    </>
                                  ) : (
                                    <div className="flex items-center text-blue-600 bg-blue-200 w-90 px-2 rounded-md py-1">
                                      <svg
                                        className="w-4 h-4 mr-1"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                      >
                                        <path
                                          fillRule="evenodd"
                                          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                          clipRule="evenodd"
                                        />
                                      </svg>
                                      Phương tiện chưa được liên kết với định
                                      danh nào!
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          </React.Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Chưa có phương tiện nào
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </CustomModal>

      {/* Vehicle Modal */}
      {isVehicleModalOpen && (
        <VehicleFormDialog
          open={isVehicleModalOpen}
          onOpenChange={setIsVehicleModalOpen}
          editingId={selectedVehicleId}
          customerId={editingId} // Truyền ID customer để set mặc định khi tạo phương tiện
        />
      )}

      {/* Identity Modal */}
      {isIdentityModalOpen && (
        <IdentityClassificationFormDialog
          open={isIdentityModalOpen}
          onOpenChange={setIsIdentityModalOpen}
          editingId={selectedIdentityId}
        />
      )}
    </>
  )
}
