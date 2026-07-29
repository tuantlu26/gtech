import * as React from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { CheckCircle2, Plus, X, XCircle } from 'lucide-react'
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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  useCreateIdentityClassification,
  useIdentityClassificationById,
  useUpdateIdentityClassification,
} from '@/hooks/useIdentityClassifications'
import { useIdentityGroupsForSelect } from '@/hooks/useIdentityGroups'
import { VehicleFormDialog } from '@/components/vehicles/VehicleFormDialog'

export interface IdentityClassificationForm {
  id?: string
  name: string
  code: string
  collectionId: string
  type: number // 0: xe, 1: thẻ, 2: khác
  status: number // 1: active, 0: inactive
  note?: string
}

export const TYPE_OPTIONS = [
  { value: 1, label: 'Thẻ' },
  { value: 2, label: 'Mã QR' },
  { value: 3, label: 'Vân tay' },
  { value: 4, label: 'Khuôn mặt' },
]
export const STATUS_OPTIONS = [
  { value: 0, label: 'Đã khoá' },
  { value: 1, label: 'Đang sử dụng' },
  { value: 2, label: 'Chưa sử dụng' },
]

const getDefaultFormValues = (
  item?: Partial<IdentityClassificationForm>,
): IdentityClassificationForm => ({
  name: item?.name || '',
  code: item?.code || '',
  collectionId: item?.collectionId || '',
  type: item?.type ?? TYPE_OPTIONS[0].value,
  status: item?.status ?? STATUS_OPTIONS[0].value,
  note: item?.note || '',
})

interface IdentityClassificationFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingId?: string
}

export default function IdentityClassificationFormDialog({
  open,
  onOpenChange,
  editingId: initialEditingId,
}: IdentityClassificationFormDialogProps) {
  // State quản lý editingId internal
  const [editingId, setEditingId] = React.useState<string | undefined>(
    initialEditingId,
  )

  // Sử dụng internalEditingId thay vì editingId truyền từ props

  const form = useForm<IdentityClassificationForm>({
    defaultValues: getDefaultFormValues(),
  })

  // Vehicle modal states
  const [isVehicleModalOpen, setIsVehicleModalOpen] = React.useState(false)
  const [editingVehicleId, setEditingVehicleId] = React.useState<
    string | undefined
  >(undefined)

  // Fetch identity data nếu đang edit
  const {
    data: identityData,
    isLoading: isLoadingIdentity,
    refetch: refetchIdentityData,
  } = useIdentityClassificationById(editingId || '', Boolean(editingId))

  // Vehicles list từ identity data (trường metrics)
  const vehicles = React.useMemo(
    () => identityData?.metrics || [],
    [identityData?.metrics],
  )

  // Mutations
  const createMutation = useCreateIdentityClassification()
  const updateMutation = useUpdateIdentityClassification()

  // Data hooks
  const { data: identityGroups, isLoading: isLoadingCollections } =
    useIdentityGroupsForSelect()

  // Group options
  const groupOptions = React.useMemo(
    () =>
      identityGroups?.map((group) => ({
        value: group.id,
        label: group.name,
      })) || [],
    [identityGroups],
  )

  // Key để force re-render Select component khi collections thay đổi
  const [collectionSelectKey, setCollectionSelectKey] = React.useState(0)

  // Vehicle handlers
  const handleCreateVehicle = React.useCallback(() => {
    setEditingVehicleId(undefined)
    setIsVehicleModalOpen(true)
  }, [])

  const handleEditVehicle = React.useCallback((vehicle: { id: string }) => {
    setEditingVehicleId(vehicle.id)
    setIsVehicleModalOpen(true)
  }, [])

  const handleVehicleModalClose = React.useCallback(() => {
    setIsVehicleModalOpen(false)
    setEditingVehicleId(undefined)
  }, [])

  // Callback để refresh danh sách phương tiện sau khi tạo/cập nhật vehicle
  const handleVehicleChange = React.useCallback(async () => {
    if (editingId) {
      // Refetch identity data để cập nhật danh sách vehicles
      await refetchIdentityData()
    }
  }, [editingId, refetchIdentityData])

  // Reset editingId khi modal mở/đóng hoặc initialEditingId thay đổi
  React.useEffect(() => {
    if (open) {
      setEditingId(initialEditingId)
      // Force re-render Select khi mở modal
      setCollectionSelectKey((prev) => prev + 1)
    } else {
      // Reset khi đóng modal
      setEditingId(undefined)
    }
  }, [open, initialEditingId])

  // Reset form when data changes
  React.useEffect(() => {
    if (open) {
      if (identityData) {
        // Đang edit - sử dụng data từ API
        const formValues = getDefaultFormValues(identityData)
        form.reset(formValues)
      } else if (editingId) {
        // Đang trong quá trình load data
        // Không reset form để tránh flicker
      } else {
        // Tạo mới - sử dụng default values
        form.reset(getDefaultFormValues())
      }
    } else {
      // Modal đóng - reset form về default
      form.reset(getDefaultFormValues())
    }
  }, [identityData, open, form, editingId])

  // Đảm bảo form value được sync khi có data mới
  React.useEffect(() => {
    if (editingId && identityData && open) {
      // Force re-render Select khi có data mới
      setCollectionSelectKey((prev) => prev + 1)
    }
  }, [editingId, identityData, open])

  const handleSubmit = async (values: IdentityClassificationForm) => {
    try {
      if (editingId && identityData) {
        // Update existing identity
        await updateMutation.mutateAsync({
          id: editingId,
          data: values,
        })
        toast.success('Cập nhật định danh thành công!')
      } else {
        // Create new identity
        const newIdentity = await createMutation.mutateAsync(values)
        toast.success('Tạo định danh thành công!')

        // Chuyển sang mode edit với identity vừa tạo
        if (newIdentity.id) {
          setEditingId(newIdentity.id)
          // Không đóng modal, để user tiếp tục chỉnh sửa
          return
        }
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra khi lưu định danh!')
      console.error('Identity submit error:', error)
    }
  }

  const isLoading =
    createMutation.isPending || updateMutation.isPending || isLoadingIdentity
  const isEditing = Boolean(editingId)

  return (
    <>
      <CustomModal
        isOpen={open}
        onClose={() => onOpenChange(false)}
        title={`${isEditing ? 'Chỉnh sửa' : 'Tạo mới'} định danh`}
        className={`${!isEditing ? 'w-[500px]' : 'w-full max-w-[1200px] mx-auto'}`}
        contentClassName="p-0"
      >
        <div className="flex flex-col lg:flex-row gap-6 p-6">
          {/* Form bên trái */}
          <div className={`${isEditing ? 'flex-1' : 'w-full'} min-w-0`}>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleSubmit)}
                className="space-y-4"
                autoComplete="off"
              >
                <div className="flex gap-x-3">
                  <FormField
                    control={form.control}
                    name="name"
                    rules={{
                      required: 'Vui lòng nhập tên định danh',
                      minLength: {
                        value: 2,
                        message: 'Tên phải có ít nhất 2 ký tự',
                      },
                    }}
                    render={({ field }) => (
                      <FormItem className="w-full">
                        <FormLabel>
                          <span className="text-red-500">*</span> Tên
                        </FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="code"
                    rules={{
                      required: 'Vui lòng nhập mã định danh',
                      minLength: {
                        value: 2,
                        message: 'Mã phải có ít nhất 2 ký tự',
                      },
                    }}
                    render={({ field }) => (
                      <FormItem className="w-full">
                        <FormLabel>
                          <span className="text-red-500">*</span>Mã
                        </FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="collectionId"
                  rules={{
                    required: 'Vui lòng chọn nhóm định danh',
                  }}
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel>
                        <span className="text-red-500">*</span>Nhóm định danh
                      </FormLabel>
                      <FormControl>
                        <Select
                          key={`collection-select-${collectionSelectKey}`}
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={isLoadingCollections}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue
                              placeholder={
                                isLoadingCollections
                                  ? 'Đang tải...'
                                  : 'Chọn nhóm định danh'
                              }
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {groupOptions.length === 0 &&
                              !isLoadingCollections && (
                                <SelectItem value="no-items" disabled>
                                  Không có nhóm định danh nào
                                </SelectItem>
                              )}
                            {groupOptions.map((opt) => (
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
                <div className="flex gap-x-3">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem className="w-full">
                        <FormLabel>Loại</FormLabel>
                        <FormControl>
                          <Select
                            value={field.value.toString()}
                            onValueChange={(v) => field.onChange(Number(v))}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Chọn loại" />
                            </SelectTrigger>
                            <SelectContent>
                              {TYPE_OPTIONS.map((opt) => (
                                <SelectItem
                                  key={opt.value}
                                  value={opt.value.toString()}
                                >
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
                    name="status"
                    render={({ field }) => (
                      <FormItem className="w-full">
                        <FormLabel>Trạng thái</FormLabel>
                        <FormControl>
                          <Select
                            value={field.value.toString()}
                            onValueChange={(v) => field.onChange(Number(v))}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Chọn trạng thái" />
                            </SelectTrigger>
                            <SelectContent>
                              {STATUS_OPTIONS.map((opt) => (
                                <SelectItem
                                  key={opt.value}
                                  value={opt.value.toString()}
                                >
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
                <FormField
                  control={form.control}
                  name="note"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ghi chú</FormLabel>
                      <FormControl>
                        <Textarea {...field} className="min-h-16" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end space-x-2 border-t pt-6">
                  <Button
                    type="button"
                    variant="destructive"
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
                    {isLoading
                      ? 'Đang xử lý...'
                      : isEditing
                        ? 'Lưu thay đổi'
                        : 'Lưu'}
                  </Button>
                </div>
              </form>
            </Form>
          </div>

          {/* Danh sách phương tiện - bên phải (chỉ hiển thị khi đang chỉnh sửa) */}
          {isEditing && (
            <div className="flex-2 min-w-0 border-t lg:border-t-0 lg:border-l pt-6 lg:pt-0 lg:pl-6 w-full lg:min-w-[600px]">
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">
                    Danh sách Phương tiện liên kết ({vehicles.length})
                  </h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCreateVehicle}
                    className="flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Tạo Xe mới
                  </Button>
                </div>

                {/* Bảng phương tiện */}
                {vehicles.length > 0 ? (
                  <div className="overflow-x-auto -mx-2 lg:mx-0">
                    <table className="w-full min-w-[600px] border-collapse border border-gray-200">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-4 py-2 text-left font-medium">
                            Biển số
                          </th>
                          <th className="px-4 py-2 text-left font-medium">
                            Khách hàng
                          </th>
                          <th className="px-4 py-2 text-left font-medium">
                            Nhóm định danh
                          </th>
                          <th className="px-4 py-2 text-left font-medium">
                            TT
                          </th>
                          <th className="px-4 py-2 text-center font-medium"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {vehicles.map((vehicle) => (
                          <tr key={vehicle.id} className="hover:bg-gray-50">
                            <td className="px-4 py-2">
                              <span className="text-blue-600 font-medium">
                                {vehicle.code}
                              </span>
                            </td>
                            <td className="px-4 py-2">
                              {vehicle.customer?.name || 'N/A'}
                            </td>

                            <td className="px-4 py-2">
                              {vehicle.collection?.name || 'N/A'}
                            </td>

                            <td className="px-4 py-2">
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="flex">
                                      {vehicle.status === 1 ? (
                                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                                      ) : (
                                        <XCircle className="h-5 w-5 text-red-600" />
                                      )}
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent className="text-sm font-medium">
                                    {vehicle.status === 1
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
                                onClick={() => handleEditVehicle(vehicle)}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                Sửa
                              </Button>
                            </td>
                          </tr>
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
          onOpenChange={handleVehicleModalClose}
          editingId={editingVehicleId}
          metricsId={editingId} // Pass current identity classification ID
          collectionId={identityData?.collectionId} // Pass collection ID để tự động chọn nhóm
          onVehicleChange={handleVehicleChange} // Pass callback để refresh danh sách
        />
      )}
    </>
  )
}
