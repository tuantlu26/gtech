import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Info, X } from 'lucide-react'
import { toast } from 'sonner'
import * as z from 'zod'
import type {
  CreateVehicleRequest,
  UpdateVehicleRequest,
} from '@/lib/parking-service/types/vehicle.types'

import { Button } from '@/components/ui/button'
import { CustomModal } from '@/components/ui/custom-modal'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ClearableSelect,
  ClearableSelectContent,
  ClearableSelectItem,
  ClearableSelectTrigger,
  ClearableSelectValue,
} from '@/components/ui/clearable-select'
import { Textarea } from '@/components/ui/textarea'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  useAccessKeysByCollection,
  useIdentityGroupsForSelect,
} from '@/hooks/useIdentityGroups'
import {
  useCreateVehicle,
  useUpdateVehicle,
  useVehicleById,
} from '@/hooks/useParkingVehicles'
import { useCustomers } from '@/hooks/useCustomers'
import CustomerFormDialog from '@/components/customers/CustomerFormDialog'
import { DatePicker } from '@/components/ui/date-picker'
import { convertUtcToLocal } from '@/utils/dateFormatter'

// Constants cho trạng thái theo yêu cầu mới
const VEHICLE_STATUS_OPTIONS = {
  LOCKED: 'LOCKED', // Đã khóa - 0
  IN_USE: 'IN_USE', // Đang sử dụng - 1
} as const

type VehicleStatusType =
  (typeof VEHICLE_STATUS_OPTIONS)[keyof typeof VEHICLE_STATUS_OPTIONS]

const VEHICLE_STATUS_LABELS = {
  [VEHICLE_STATUS_OPTIONS.LOCKED]: 'Đã khóa',
  [VEHICLE_STATUS_OPTIONS.IN_USE]: 'Đang sử dụng',
} as const

const VEHICLE_STATUS_NUMERIC_VALUES = {
  [VEHICLE_STATUS_OPTIONS.LOCKED]: 0,
  [VEHICLE_STATUS_OPTIONS.IN_USE]: 1,
} as const

const vehicleFormSchema = z.object({
  name: z.string(),
  code: z
    .string()
    .min(1, 'Biển số không được để trống')
    .regex(
      /^[0-9A-Z-]+$/,
      'Biển số chỉ được chứa chữ in hoa, số và dấu gạch ngang (ví dụ: 30A-12355)',
    ),
  collectionId: z.string().min(1, 'Vui lòng chọn nhóm định danh'),
  customerId: z.string().min(1, 'Vui lòng chọn khách hàng'),
  metricsId: z.string().optional(), // Single ID sẽ chuyển thành array khi submit
  activateUtc: z.string().min(1, 'Vui lòng chọn ngày kích hoạt'),
  expiredUtc: z.string().min(1, 'Vui lòng chọn ngày hết hạn'),
  status: z.enum(['LOCKED', 'IN_USE']), // Chỉ chấp nhận 2 giá trị này
  note: z.string().max(200, 'Ghi chú không được quá 200 ký tự').optional(),
})

type VehicleFormValues = z.infer<typeof vehicleFormSchema>

interface VehicleFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingId?: string // ID của phương tiện khi edit
  customerId?: string // ID khách hàng để set mặc định khi tạo mới
  metricsId?: string // ID định danh để set mặc định khi tạo mới
  collectionId?: string // ID nhóm định danh để set mặc định khi tạo mới
  onVehicleChange?: () => void // Callback để refresh danh sách phương tiện
}

// Thêm function tính toán thời gian hết hạn
const calculateExpirationDuration = (
  activateUtc: string,
  expiredUtc: string,
): string => {
  if (!activateUtc || !expiredUtc) return 'HSD: 1 tháng'

  const activateDate = new Date(activateUtc)
  const expiredDate = new Date(expiredUtc)

  // Tính số ngày chênh lệch
  const timeDifference = expiredDate.getTime() - activateDate.getTime()
  const totalDays = Math.ceil(timeDifference / (1000 * 60 * 60 * 24))

  if (totalDays <= 0) return 'HSD: 0 ngày'

  // Tính tháng và ngày
  const months = Math.floor(totalDays / 30)
  const days = totalDays % 30

  if (months === 0) {
    return `HSD: ${totalDays} ngày`
  } else if (days === 0) {
    return `HSD: ${months} tháng`
  } else {
    return `HSD: ${months} tháng ${days} ngày`
  }
}

export const VehicleFormDialog: React.FC<VehicleFormDialogProps> = ({
  open,
  onOpenChange,
  editingId: initialEditingId,
  customerId,
  metricsId,
  collectionId,
  onVehicleChange,
}) => {
  // State quản lý editingId internal
  const [editingId, setEditingId] = React.useState<string | undefined>(
    initialEditingId,
  )

  useEffect(() => {
    if (open) {
      setEditingId(initialEditingId)
      // Force re-render Select components khi mở modal
      setCollectionSelectKey((prev) => prev + 1)
      setCustomerSelectKey((prev) => prev + 1)
    } else {
      setEditingId(undefined)
    }
  }, [open, initialEditingId])

  // State for customer creation modal
  const [isCustomerModalOpen, setIsCustomerModalOpen] = React.useState(false)

  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues: {
      name: '',
      code: '',
      collectionId: '',
      customerId: customerId || '',
      metricsId: undefined,
      activateUtc: '',
      expiredUtc: '',
      status: VEHICLE_STATUS_OPTIONS.IN_USE,
      note: '',
    },
  })

  // Fetch vehicle data nếu đang edit
  const { data: vehicleData, isLoading: isLoadingVehicle } = useVehicleById(
    editingId || '',
    Boolean(editingId),
  )
  // Mutations
  const createMutation = useCreateVehicle()
  const updateMutation = useUpdateVehicle()

  // Data hooks
  const { data: identityGroups, isLoading: isLoadingCollections } =
    useIdentityGroupsForSelect()
  const { data: customersData, refetch: refetchCustomers } = useCustomers({
    paging: false,
  })

  // Watch collectionId để lấy danh sách access keys
  const watchedCollectionId = form.watch('collectionId')
  const { data: accessKeys = [], isLoading: isLoadingAccessKeys } =
    useAccessKeysByCollection(watchedCollectionId)

  // Watch cả hai trường ngày để tính toán thời gian hết hạn
  const watchedActivateUtc = form.watch('activateUtc')
  const watchedExpiredUtc = form.watch('expiredUtc')

  // Tính toán thời gian hết hạn
  const expirationDuration = React.useMemo(() => {
    return calculateExpirationDuration(watchedActivateUtc, watchedExpiredUtc)
  }, [watchedActivateUtc, watchedExpiredUtc])

  // Prepare data for select options
  const collections = React.useMemo(
    () =>
      identityGroups
        ? identityGroups
            .filter((group) => group.id)
            .map((group) => ({
              id: group.id,
              name: group.name,
            }))
        : [],
    [identityGroups],
  )

  // Key để force re-render Select component khi collections thay đổi
  const [collectionSelectKey, setCollectionSelectKey] = React.useState(0)

  // Key để force re-render Select component khách hàng khi customers thay đổi
  const [customerSelectKey, setCustomerSelectKey] = React.useState(0)

  const customers = React.useMemo(
    () =>
      customersData?.data
        ? customersData.data
            .filter((customer) => customer.id)
            .map((customer) => ({
              id: customer.id!,
              name: customer.name,
            }))
        : [],
    [customersData],
  )

  // Reset form khi vehicleData thay đổi hoặc khi mở modal mới
  useEffect(() => {
    if (vehicleData) {
      // Đang edit - dùng dữ liệu từ vehicleData
      const currentStatusNumeric =
        typeof vehicleData.status === 'number' ? vehicleData.status : 1
      let formStatus: VehicleStatusType = VEHICLE_STATUS_OPTIONS.IN_USE
      if (currentStatusNumeric === 0) {
        formStatus = VEHICLE_STATUS_OPTIONS.LOCKED
      }

      // Fix: Lấy ID từ metrics array đúng cách
      let metricsIdValue = ''
      if (vehicleData.metrics && vehicleData.metrics.length > 0) {
        const firstMetric = vehicleData.metrics[0]
        if (typeof firstMetric === 'string') {
          metricsIdValue = firstMetric
        } else if (typeof firstMetric === 'object' && firstMetric.id) {
          metricsIdValue = firstMetric.id
        }
      }

      form.reset({
        name: vehicleData.name || '',
        code: vehicleData.code || '',
        collectionId: vehicleData.collectionId || '',
        customerId: vehicleData.customerId || '',
        metricsId: metricsIdValue,
        activateUtc: vehicleData.activateUtc
          ? convertUtcToLocal(vehicleData.activateUtc).toISOString()
          : '',
        expiredUtc: vehicleData.expiredUtc
          ? convertUtcToLocal(vehicleData.expiredUtc).toISOString()
          : '',
        status: formStatus,
        note: vehicleData.note || '',
      })
    } else if (open) {
      // Tạo mới - sử dụng ngày giờ hiện tại và cộng thêm 1 tháng
      const now = new Date()
      const oneMonthLater = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        now.getDate(),
        now.getHours(),
        now.getMinutes(),
      )

      form.reset({
        name: '',
        code: '',
        collectionId: collectionId || '', // Set mặc định từ prop
        customerId: customerId || '', // Set mặc định từ prop
        metricsId: metricsId || undefined, // Set mặc định từ prop
        activateUtc: now.toISOString(), // Ngày giờ hiện tại
        expiredUtc: oneMonthLater.toISOString(), // Cộng thêm 1 tháng
        status: VEHICLE_STATUS_OPTIONS.IN_USE,
        note: '',
      })
    }
  }, [vehicleData, open, customerId, metricsId, collectionId])

  // Đảm bảo form value được sync khi có data mới
  useEffect(() => {
    if (editingId && vehicleData && open) {
      // Force re-render Select khi có data mới
      setCollectionSelectKey((prev) => prev + 1)
    }
  }, [editingId, vehicleData, open])

  const handleSubmit = async (values: VehicleFormValues) => {
    try {
      // Convert status to numeric value
      const statusNumericValue = VEHICLE_STATUS_NUMERIC_VALUES[values.status]

      // Convert form values to API format
      const submitData: CreateVehicleRequest | UpdateVehicleRequest = {
        name: values.name,
        code: values.code,
        type: 0, // Mặc định là ô tô (0) vì đã bỏ field loại xe
        collectionId: values.collectionId,
        customerId: values.customerId,
        metrics: values.metricsId ? [values.metricsId] : [], // Convert single ID to array
        activateUtc: values.activateUtc,
        expiredUtc: values.expiredUtc,
        status: statusNumericValue || 1, // Sử dụng || thay vì ??
      }
      // Thêm note nếu có nội dung
      if (values.note && values.note.trim() !== '') {
        submitData.note = values.note.trim()
      }

      if (editingId && vehicleData) {
        // Update existing vehicle
        await updateMutation.mutateAsync({
          id: editingId,
          data: submitData as UpdateVehicleRequest,
        })
      } else {
        // Create new vehicle
        const newVehicle = await createMutation.mutateAsync(
          submitData as CreateVehicleRequest,
        )

        // Gọi callback để refresh danh sách ngay sau khi tạo mới thành công
        if (onVehicleChange) {
          onVehicleChange()
        }

        // Chuyển sang mode edit với vehicle vừa tạo
        if (newVehicle.id) {
          setEditingId(newVehicle.id)
          // Không đóng modal, để user tiếp tục chỉnh sửa
          return
        }
      }

      // Gọi callback để refresh danh sách nếu có (cho trường hợp update)
      if (onVehicleChange) {
        onVehicleChange()
      }
    } catch (error) {
      console.error('Error submitting vehicle:', error)
    }
  }

  const handleClose = () => {
    form.reset()
    onOpenChange(false)
  }

  // Handler for customer creation success
  const handleCustomerCreated = async (newCustomerId: string) => {
    try {
      // Refetch customers to get the latest list
      const result = await refetchCustomers()

      // Đảm bảo có dữ liệu mới trước khi set value
      if (result.data?.data) {
        // Auto-select the newly created customer
        form.setValue('customerId', newCustomerId)

        // Force re-render Select component để cập nhật UI
        setCustomerSelectKey((prev) => prev + 1)

        // Find the customer name for the toast message
        const customer = result.data.data.find((c) => c.id === newCustomerId)
        if (customer) {
          toast.success(`Đã chọn khách hàng: ${customer.name}`)
        } else {
          toast.success('Khách hàng mới đã được chọn')
        }
      } else {
        // Fallback: Set value anyway và hiển thị message chung
        form.setValue('customerId', newCustomerId)
        setCustomerSelectKey((prev) => prev + 1)
        toast.success('Khách hàng mới đã được chọn')
      }
    } catch (error) {
      console.error('Error handling customer creation:', error)
      // Vẫn set value để đảm bảo UI hoạt động
      form.setValue('customerId', newCustomerId)
      setCustomerSelectKey((prev) => prev + 1)
      toast.success('Khách hàng mới đã được chọn')
    }
  }

  const isLoading =
    createMutation.isPending || updateMutation.isPending || isLoadingVehicle

  return (
    <>
      <CustomModal
        isOpen={open}
        onClose={handleClose}
        title={editingId ? 'Chỉnh sửa Phương tiện' : 'Thêm mới Phương tiện'}
        className="min-w-1/3"
        contentClassName="max-h-[80vh]"
      >
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4 mt-3"
          >
            <div className="flex gap-x-4">
              {/* Tên */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-semibold">Tên</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Biển số */}
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-semibold">
                      <span className="text-red-500">*</span> Biển số
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        style={{ textTransform: 'uppercase' }}
                        onChange={(e) =>
                          field.onChange(e.target.value.toUpperCase())
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {/* 2 cột: Ngày hoạt động, Ngày hết hạn */}
            <div className="grid grid-cols-2 gap-4">
              {/* Ngày hoạt động */}
              <FormField
                control={form.control}
                name="activateUtc"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-semibold">
                      Ngày hoạt động
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="size-4 text-gray-400 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="font-medium text-sm max-w-[250px]">
                          Ngày phương tiện bắt được phép sử dụng dịch vụ gửi xe
                        </TooltipContent>
                      </Tooltip>
                    </FormLabel>
                    <FormControl>
                      <DatePicker
                        selected={
                          field.value ? new Date(field.value) : undefined
                        }
                        onSelect={(date) =>
                          field.onChange(date ? date.toISOString() : '')
                        }
                        placeholder="Chọn ngày hoạt động"
                        showTime={true}
                        showSeconds={true}
                        clearable={false}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Ngày hết hạn */}
              <FormField
                control={form.control}
                name="expiredUtc"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-semibold">
                      Ngày hết hạn ({expirationDuration})
                    </FormLabel>
                    <FormControl>
                      <DatePicker
                        selected={
                          field.value ? new Date(field.value) : undefined
                        }
                        onSelect={(date) =>
                          field.onChange(date ? date.toISOString() : '')
                        }
                        placeholder="Chọn ngày hết hạn"
                        showTime={true}
                        showSeconds={true}
                        clearable={false}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {/* Nhóm định danh */}
            <FormField
              control={form.control}
              name="collectionId"
              render={({ field }) => {
                return (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-semibold">
                      <span className="text-red-500">*</span> Nhóm định danh
                    </FormLabel>
                    <Select
                      key={`collection-select-${collectionSelectKey}`}
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={isLoadingCollections}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue
                            placeholder={
                              isLoadingCollections
                                ? 'Đang tải...'
                                : 'Chọn nhóm định danh'
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {collections.length === 0 && !isLoadingCollections && (
                          <SelectItem value="no-items" disabled>
                            Không có nhóm định danh nào
                          </SelectItem>
                        )}
                        {collections.map((collection) => (
                          <SelectItem key={collection.id} value={collection.id}>
                            {collection.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )
              }}
            />
            {/* Định danh */}
            {watchedCollectionId && (
              <FormField
                control={form.control}
                name="metricsId"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-semibold">
                      Định danh{' '}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="size-4 text-gray-400 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="font-medium text-sm max-w-[250px]">
                          Hãy chọn nhóm định danh trước. Hệ thống cho phép
                          phương tiện có thể liên kết với các định danh thuộc
                          nhóm này
                        </TooltipContent>
                      </Tooltip>
                    </FormLabel>
                    <ClearableSelect
                      onValueChange={(value) => field.onChange(value)}
                      value={field.value}
                      disabled={isLoadingAccessKeys}
                    >
                      <FormControl>
                        <ClearableSelectTrigger
                          className="w-full"
                          hasValue={!!field.value}
                          onClear={() => field.onChange('')}
                        >
                          <ClearableSelectValue
                            placeholder={
                              isLoadingAccessKeys
                                ? 'Đang tải...'
                                : accessKeys.length === 0
                                  ? 'Không có định danh nào'
                                  : 'Định danh liên kết với phương tiện'
                            }
                          />
                        </ClearableSelectTrigger>
                      </FormControl>
                      <ClearableSelectContent>
                        {accessKeys.length === 0 && !isLoadingAccessKeys && (
                          <ClearableSelectItem value="no-items" disabled>
                            Không có định danh nào
                          </ClearableSelectItem>
                        )}
                        {accessKeys.map((accessKey: any) => (
                          <ClearableSelectItem
                            key={accessKey.id}
                            value={accessKey.id || ''}
                          >
                            {accessKey.name} ({accessKey.code})
                          </ClearableSelectItem>
                        ))}
                      </ClearableSelectContent>
                    </ClearableSelect>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            {/* Khách hàng */}
            <FormField
              control={form.control}
              name="customerId"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-end gap-x-2">
                    <div className="w-full">
                      <FormLabel className="text-sm font-semibold">
                        <span className="text-red-500">*</span> Khách hàng
                      </FormLabel>
                      <ClearableSelect
                        key={`customer-select-${customerSelectKey}`}
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <ClearableSelectTrigger
                            className="w-full"
                            hasValue={!!field.value}
                            onClear={() => field.onChange('')}
                          >
                            <ClearableSelectValue placeholder="Thêm mới hoặc chọn khách hàng dưới đây" />
                          </ClearableSelectTrigger>
                        </FormControl>
                        <ClearableSelectContent>
                          {customers.map((customer) => (
                            <ClearableSelectItem
                              key={customer.id}
                              value={customer.id}
                            >
                              {customer.name}
                            </ClearableSelectItem>
                          ))}
                        </ClearableSelectContent>
                      </ClearableSelect>
                    </div>
                    <div className="w-fit">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsCustomerModalOpen(true)}
                        className="cursor-pointer h-9 w-fit"
                      >
                        Tạo khách hàng
                      </Button>
                    </div>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex gap-x-4 mb-4">
              {/* Trạng thái */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-semibold">
                      Trạng thái
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn trạng thái" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={VEHICLE_STATUS_OPTIONS.LOCKED}>
                          <div className="size-1.5 rounded-full bg-red-500" />
                          {VEHICLE_STATUS_LABELS[VEHICLE_STATUS_OPTIONS.LOCKED]}
                        </SelectItem>
                        <SelectItem value={VEHICLE_STATUS_OPTIONS.IN_USE}>
                          <div className="size-1.5 rounded-full bg-green-400" />
                          {VEHICLE_STATUS_LABELS[VEHICLE_STATUS_OPTIONS.IN_USE]}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Ghi chú */}
              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-semibold">
                      Ghi chú
                    </FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={1} className="min-h-9" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {/* Nút hành động */}
            <div className="flex justify-end space-x-2 pt-6 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isLoading}
                className="cursor-pointer"
              >
                <X className="size-4" /> Hủy bỏ
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="cursor-pointer"
              >
                {isLoading ? (
                  'Đang xử lý...'
                ) : (
                  <div className="flex items-center gap-x-2">
                    <Check /> Lưu
                  </div>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CustomModal>

      {/* Customer Creation Modal */}
      <CustomerFormDialog
        open={isCustomerModalOpen}
        onOpenChange={setIsCustomerModalOpen}
        onCustomerCreated={handleCustomerCreated}
      />
    </>
  )
}
