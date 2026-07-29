import * as React from 'react'
import { Upload, X } from 'lucide-react'
import { toast } from 'sonner'
import type { Bus, CreateBusRequest } from '@/types/fleet-bus.types'
import { CustomModal } from '@/components/ui/custom-modal'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface BusModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'view' | 'edit' | 'create'
  bus?: Bus | null
  fleetId?: string // Cần để gọi API xoá ảnh
  onSubmit?: (data: {
    bus: CreateBusRequest
    images?: Array<File>
    imagesToDelete?: Array<string> // Thêm danh sách ảnh cần xoá
  }) => void | Promise<void>
}

// Danh sách loại xe
const BUS_TYPES = [
  { value: 'chair', label: 'Ghế ngồi' },
  { value: 'bed', label: 'Giường nằm' },
  { value: 'limousine', label: 'Limousine' },
]

// Validation function cho biển số xe
const validateLicensePlate = (value: string): string | null => {
  const trimmedValue = value.trim()

  if (!trimmedValue) {
    return 'Biển số xe là bắt buộc'
  }

  // Kiểm tra bắt buộc có dấu gạch ngang
  if (!trimmedValue.includes('-')) {
    return 'Biển số xe phải có dấu gạch ngang'
  }

  // Pattern cho biển số xe Việt Nam:
  // - Bắt đầu bằng số/chữ (vd: 51H)
  // - Có dấu gạch ngang bắt buộc
  // - Theo sau là số
  // - Có thể có dấu chấm hoặc khoảng trắng và số tiếp theo
  // Ví dụ: 51H-12345, 51H-123.45, 51H-123 45
  const licensePlatePattern = /^[0-9A-Za-z]+-[0-9]+(\.[0-9]+|\s[0-9]+)?$/

  if (!licensePlatePattern.test(trimmedValue)) {
    return 'Biển số xe không đúng định dạng (VD: 51H-12345, 51H-123.45, 51H-123 45)'
  }

  return null
}

export const BusModal: React.FC<BusModalProps> = ({
  open,
  onOpenChange,
  mode,
  bus,
  fleetId, // Để dành cho việc xoá ảnh qua API
  onSubmit,
}) => {
  // Sử dụng fleetId để tránh warning unused variable
  React.useEffect(() => {
    if (fleetId) {
      // Logic xoá ảnh sẽ được implement ở đây
    }
  }, [fleetId])

  const [form, setForm] = React.useState<CreateBusRequest>({
    license_plate: '',
    brand: '',
    model: '',
    bus_type: '',
    seats: 0,
    description: '',
    is_active: true,
  })
  const [selectedImages, setSelectedImages] = React.useState<Array<File>>([])
  const [existingImages, setExistingImages] = React.useState<
    Array<{ id: string; url: string }>
  >([])
  const [imagesToDelete, setImagesToDelete] = React.useState<Array<string>>([]) // Lưu danh sách image ID cần xoá
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const isViewMode = mode === 'view'
  const disabled = isViewMode

  // Reset form khi modal mở/đóng hoặc bus thay đổi
  // Logic này đảm bảo form được khởi tạo đúng dữ liệu cho từng mode
  React.useEffect(() => {
    if (open) {
      console.log('📝 Form effect - mode:', mode, 'bus:', bus?.id)

      if (mode === 'create') {
        // Reset form cho mode create - form trống
        setForm({
          license_plate: '',
          brand: '',
          model: '',
          bus_type: '',
          seats: 0,
          description: '',
          is_active: true,
        })
        setExistingImages([])
        setImagesToDelete([])
        setSelectedImages([])
        setErrors({})
      } else if (mode === 'edit' && bus) {
        // Mode edit - sử dụng bus prop trực tiếp
        console.log('📝 Using bus for edit:', bus.id)

        setForm({
          license_plate: bus.license_plate,
          brand: bus.brand,
          model: bus.model,
          bus_type: bus.bus_type || '', // Đảm bảo không undefined
          seats: bus.seats,
          description: bus.description,
          is_active: bus.is_active,
        })
        setExistingImages(
          bus.images?.map((img) => ({
            id: img.id,
            url: img.sizes.medium,
          })) || [],
        )
        setImagesToDelete([]) // Reset danh sách ảnh cần xoá
        setSelectedImages([])
        setErrors({})
      } else if (mode === 'view' && bus) {
        // Mode view - chỉ hiển thị dữ liệu từ bus prop
        setForm({
          license_plate: bus.license_plate,
          brand: bus.brand,
          model: bus.model,
          bus_type: bus.bus_type || '',
          seats: bus.seats,
          description: bus.description,
          is_active: bus.is_active,
        })
        setExistingImages(
          bus.images?.map((img) => ({
            id: img.id,
            url: img.sizes.medium,
          })) || [],
        )
        setImagesToDelete([])
        setSelectedImages([])
        setErrors({})
      }
    }
  }, [open, mode, bus]) // Chỉ phụ thuộc vào open, mode và bus

  const handleClose = (shouldReset = false) => {
    if (shouldReset) {
      // Reset form khi submit thành công hoặc khi cần thiết
      setForm({
        license_plate: '',
        brand: '',
        model: '',
        bus_type: '',
        seats: 0,
        description: '',
        is_active: true,
      })
      setExistingImages([])
      setImagesToDelete([]) // Reset danh sách ảnh cần xoá
    }
    // Không reset form ở đây để giữ dữ liệu cho lần mở tiếp theo
    setSelectedImages([])
    setIsSubmitting(false)
    setErrors({})
    onOpenChange(false)
  }

  // Hàm riêng cho việc đóng modal thông thường (không reset form)
  const handleCloseModal = () => {
    handleClose(false)
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target

    // Xử lý đặc biệt cho license_plate - loại bỏ space
    let processedValue = value
    if (name === 'license_plate') {
      processedValue = value.replace(/\s/g, '') // Loại bỏ tất cả space
    }

    setForm((prev) => ({
      ...prev,
      [name]:
        name === 'seats'
          ? processedValue === ''
            ? 0
            : Number(processedValue)
          : processedValue,
    }))

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  // Handler riêng cho Select components
  const handleSelectChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))

    // Clear error when user selects value
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleImagesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)

      // Validate file size and type for each file
      const validFiles = files.filter((file) => {
        if (file.size > 25 * 1024 * 1024) {
          toast.error(`File ${file.name} vượt quá 25MB`)
          return false
        }
        if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
          toast.error(`File ${file.name} không đúng định dạng`)
          return false
        }
        return true
      })

      // Tính toán số ảnh hiện tại (existing + selected)
      const currentImageCount =
        existingImages.filter((image) => !imagesToDelete.includes(image.id))
          .length + selectedImages.length
      // Chỉ cho phép thêm ảnh nếu chưa đạt giới hạn tối đa 4 ảnh
      const maxAllowed = 4 - currentImageCount

      if (maxAllowed <= 0) {
        toast.error(
          `🚫 Không thể thêm ảnh! Bạn đã đạt giới hạn tối đa 4 ảnh xe. Vui lòng xóa bớt ảnh cũ để thêm ảnh mới.`,
          { duration: 4000 },
        )
        return
      }

      const filesToAdd = validFiles.slice(0, maxAllowed)

      if (filesToAdd.length > 0) {
        setSelectedImages((prev) => [...prev, ...filesToAdd])

        // Thông báo thành công khi thêm ảnh
        if (filesToAdd.length === 1) {
          toast.success(`✅ Đã thêm 1 ảnh xe thành công!`)
        } else {
          toast.success(`✅ Đã thêm ${filesToAdd.length} ảnh xe thành công!`)
        }

        // Thông báo khi một số ảnh bị bỏ qua do vượt giới hạn
        if (validFiles.length > maxAllowed) {
          toast.warning(
            `⚠️ Chỉ có thể thêm ${maxAllowed} ảnh nữa. Đã bỏ qua ${validFiles.length - maxAllowed} ảnh do vượt giới hạn tối đa 4 ảnh.`,
            { duration: 5000 },
          )
        }
      }
    }
  }

  const removeSelectedImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index))

    // Thông báo sau khi xóa ảnh
    const currentImageCount =
      existingImages.filter((image) => !imagesToDelete.includes(image.id))
        .length +
      selectedImages.length -
      1
    const canAddMore = 4 - currentImageCount
    if (canAddMore > 0) {
      toast.info(`🗑️ Đã xóa ảnh. Bạn có thể thêm ${canAddMore} ảnh nữa.`, {
        duration: 3000,
      })
    }
  }

  // Đánh dấu ảnh đã có để xoá (chỉ ẩn khỏi UI, chưa xoá thực sự)
  const markImageForDeletion = (imageId: string) => {
    setImagesToDelete((prev) => [...prev, imageId])

    // Thông báo sau khi đánh dấu xóa ảnh existing
    const currentImageCount =
      existingImages.filter(
        (image) => !imagesToDelete.includes(image.id) && image.id !== imageId,
      ).length + selectedImages.length
    const canAddMore = 4 - currentImageCount
    if (canAddMore > 0) {
      toast.info(
        `🗑️ Đã đánh dấu xóa ảnh. Bạn có thể thêm ${canAddMore} ảnh nữa.`,
        { duration: 3000 },
      )
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!onSubmit) return

    // Validate required fields
    const newErrors: Record<string, string> = {}

    // Validate license plate with custom function
    const licensePlateError = validateLicensePlate(form.license_plate)
    if (licensePlateError) {
      newErrors.license_plate = licensePlateError
    }

    if (!form.brand.trim()) {
      newErrors.brand = 'Hãng xe là bắt buộc'
    }
    if (!form.model.trim()) {
      newErrors.model = 'Dòng xe là bắt buộc'
    }
    if (!form.bus_type.trim()) {
      newErrors.bus_type = 'Loại xe là bắt buộc'
    }
    if (form.seats <= 0) {
      newErrors.seats = 'Số ghế phải lớn hơn 0'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    try {
      setIsSubmitting(true)
      await onSubmit({
        bus: form,
        images: selectedImages.length > 0 ? selectedImages : undefined,
        imagesToDelete: imagesToDelete.length > 0 ? imagesToDelete : undefined,
      })
      handleClose(true)
    } catch (error: any) {
      console.error('Error submitting bus form:', error)

      // Handle specific API errors
      let statusCode = null
      let errorMessage = ''

      // Extract status code and message from different error formats
      if (error?.response) {
        // Axios-style error
        statusCode = error.response.status
        errorMessage =
          error.response.data?.message ||
          error.response.data?.error ||
          error.message
      } else if (error?.status) {
        // Fetch-style error
        statusCode = error.status
        errorMessage = error.message
      } else if (error?.message) {
        // Generic error
        errorMessage = error.message
        // Try to extract status code from message if present
        if (
          errorMessage.includes('409') ||
          errorMessage.toLowerCase().includes('conflict')
        ) {
          statusCode = 409
        } else if (
          errorMessage.includes('400') ||
          errorMessage.toLowerCase().includes('bad request')
        ) {
          statusCode = 400
        }
      }

      if (statusCode === 409) {
        // Conflict error - license plate already exists
        if (
          errorMessage.toLowerCase().includes('license plate') ||
          errorMessage.toLowerCase().includes('already exists') ||
          errorMessage.toLowerCase().includes('đã tồn tại')
        ) {
          setErrors({
            license_plate:
              'Biển số xe này đã tồn tại, vui lòng sử dụng biển số khác',
          })
          toast.error('Biển số xe đã tồn tại!')
        } else {
          toast.error('Có lỗi xảy ra: ' + errorMessage)
        }
      } else if (statusCode === 400) {
        // Bad request - validation errors
        toast.error(errorMessage || 'Dữ liệu không hợp lệ')
      } else {
        // Generic error
        toast.error(
          mode === 'create'
            ? 'Có lỗi xảy ra khi thêm xe mới'
            : 'Có lỗi xảy ra khi cập nhật thông tin xe',
        )
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const getTitle = () => {
    if (mode === 'create') return 'Thêm mới xe'
    if (mode === 'edit') return 'Chỉnh sửa xe'
    return 'Xem chi tiết xe'
  }

  return (
    <CustomModal
      isOpen={open}
      onClose={handleCloseModal}
      title={getTitle()}
      className="max-w-2xl w-full"
      contentClassName="flex flex-col h-full p-0"
    >
      {/* Scrollable Content */}
      <div className="flex-1 overflow-auto p-6">
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Biển số xe */}
            <div>
              <Label
                htmlFor="license_plate"
                className="text-sm font-medium text-gray-900"
              >
                Biển số xe <span className="text-red-500">*</span>
              </Label>
              <Input
                id="license_plate"
                name="license_plate"
                placeholder="51H47732"
                value={form.license_plate}
                onChange={handleChange}
                disabled={disabled}
                required
                className={`bg-white mt-1 ${errors.license_plate ? 'border-red-500 focus:border-red-500' : ''}`}
              />
              {errors.license_plate && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.license_plate}
                </p>
              )}
            </div>

            {/* Hãng xe */}
            <div>
              <Label
                htmlFor="brand"
                className="text-sm font-medium text-gray-900"
              >
                Hãng xe <span className="text-red-500">*</span>
              </Label>
              <Input
                id="brand"
                name="brand"
                placeholder="Hyundai, Mercedes, Toyota..."
                value={form.brand}
                onChange={handleChange}
                disabled={disabled}
                required
                className={`bg-white mt-1 ${errors.brand ? 'border-red-500 focus:border-red-500' : ''}`}
              />
              {errors.brand && (
                <p className="text-sm text-red-600 mt-1">{errors.brand}</p>
              )}
            </div>

            {/* Dòng xe */}
            <div>
              <Label
                htmlFor="model"
                className="text-sm font-medium text-gray-900"
              >
                Dòng xe <span className="text-red-500">*</span>
              </Label>
              <Input
                id="model"
                name="model"
                placeholder="County, Universe, Sprinter..."
                value={form.model}
                onChange={handleChange}
                disabled={disabled}
                required
                className={`bg-white mt-1 ${errors.model ? 'border-red-500 focus:border-red-500' : ''}`}
              />
              {errors.model && (
                <p className="text-sm text-red-600 mt-1">{errors.model}</p>
              )}
            </div>

            {/* Loại xe - Đổi thành Select */}
            <div className="w-full">
              <Label
                htmlFor="bus_type"
                className="text-sm font-medium text-gray-900"
              >
                Loại xe <span className="text-red-500">*</span>
              </Label>
              <Select
                key={`bus-type-${bus?.id || 'new'}`}
                value={
                  form.bus_type ||
                  (bus?.bus_type &&
                  BUS_TYPES.find((type) => type.value === bus.bus_type)
                    ? bus.bus_type
                    : '')
                }
                onValueChange={(value) => handleSelectChange('bus_type', value)}
                disabled={disabled}
                required
              >
                <SelectTrigger
                  className={`w-full bg-white mt-1 ${errors.bus_type ? 'border-red-500 focus:border-red-500' : ''}`}
                >
                  <SelectValue placeholder="Chọn loại xe" />
                </SelectTrigger>
                <SelectContent>
                  {BUS_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.bus_type && (
                <p className="text-sm text-red-600 mt-1">{errors.bus_type}</p>
              )}
            </div>

            {/* Số ghế */}
            <div>
              <Label
                htmlFor="seats"
                className="text-sm font-medium text-gray-900"
              >
                Số ghế <span className="text-red-500">*</span>
              </Label>
              <Input
                id="seats"
                name="seats"
                type="number"
                placeholder="16"
                value={form.seats === 0 ? '' : form.seats}
                onChange={handleChange}
                disabled={disabled}
                min="1"
                required
                className={`bg-white mt-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${errors.seats ? 'border-red-500 focus:border-red-500' : ''}`}
              />
              {errors.seats && (
                <p className="text-sm text-red-600 mt-1">{errors.seats}</p>
              )}
            </div>

            {/* Trạng thái hoạt động */}
            <div className="flex items-center gap-3">
              <Label
                htmlFor="is_active"
                className="text-sm font-medium text-gray-900"
              >
                Trạng thái hoạt động <span className="text-red-500">*</span>
              </Label>
              <Switch
                id="is_active"
                checked={form.is_active}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, is_active: checked }))
                }
                disabled={disabled}
                className="data-[state=checked]:bg-blue-600"
              />
            </div>
          </div>

          {/* Mô tả */}
          <div>
            <Label
              htmlFor="description"
              className="text-sm font-medium text-gray-900"
            >
              Mô tả
            </Label>
            <div className="text-right text-xs text-gray-500 mb-1">
              {form.description.length}/200
            </div>
            <Textarea
              id="description"
              name="description"
              placeholder="Text"
              value={form.description}
              onChange={handleChange}
              disabled={disabled}
              rows={4}
              maxLength={200}
              className="resize-none bg-white mt-1"
            />
          </div>

          {/* Upload ảnh xe - với header riêng */}
          {!isViewMode && (
            <div>
              <div className="border-b border-gray-200 pb-2 mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Upload ảnh xe
                </h3>
              </div>
              <div className="mt-2">
                {/* All images and upload area in one grid */}
                <div className="grid grid-cols-4 gap-3">
                  {/* Existing images */}
                  {existingImages
                    .filter((image) => !imagesToDelete.includes(image.id))
                    .map((image, index) => (
                      <div
                        key={`existing-${index}`}
                        className="relative aspect-square"
                      >
                        <img
                          src={image.url}
                          alt={`Existing ${index + 1}`}
                          className="w-full h-full object-cover rounded-lg border"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-1 right-1 h-6 w-6 p-0 rounded-full"
                          onClick={() => markImageForDeletion(image.id)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}

                  {/* Selected images */}
                  {selectedImages.map((file, index) => (
                    <div
                      key={`selected-${index}`}
                      className="relative aspect-square"
                    >
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Selected ${index + 1}`}
                        className="w-full h-full object-cover rounded-lg border"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-1 right-1 h-5 w-5 p-0 rounded-full"
                        onClick={() => removeSelectedImage(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}

                  {/* Upload area - Chỉ hiển thị khi chưa đủ 4 ảnh */}
                  {existingImages.filter(
                    (image) => !imagesToDelete.includes(image.id),
                  ).length +
                    selectedImages.length <
                    4 && (
                    <div
                      className="aspect-square border-2 border-dashed border-blue-300 rounded-lg flex flex-col items-center justify-center hover:border-blue-400 transition-colors cursor-pointer bg-blue-50"
                      onClick={() =>
                        document.getElementById('images-input')?.click()
                      }
                    >
                      <Upload className="h-6 w-6 text-blue-400 mb-1" />
                      <p className="text-xs font-medium text-blue-600 text-center">
                        Chọn ảnh xe
                      </p>
                      <p className="text-xs text-gray-500 mt-1 text-center">
                        Max size: 25Mb.
                        <br />
                        Jpg, Png, Gif
                      </p>
                    </div>
                  )}
                </div>

                <input
                  id="images-input"
                  type="file"
                  accept="image/jpeg,image/png,image/gif"
                  multiple
                  onChange={handleImagesSelect}
                  className="hidden"
                />

                {/* Mô tả định dạng upload với thông tin giới hạn */}
                <div className="mt-2 space-y-1">
                  <p className="text-xs text-gray-500">
                    Định dạng được hỗ trợ: JPG, PNG, GIF. Kích thước tối đa:
                    25MB mỗi file.
                  </p>
                  <p className="text-xs text-orange-600 font-medium">
                    ⚠️ Tối đa 4 ảnh. Hiện tại:{' '}
                    {existingImages.filter(
                      (image) => !imagesToDelete.includes(image.id),
                    ).length + selectedImages.length}
                    /4 ảnh
                  </p>
                </div>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Fixed Buttons at bottom */}
      <div className="flex-shrink-0 bg-white border-t px-6 py-2">
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={handleCloseModal}>
            Bỏ qua
          </Button>
          {!isViewMode && (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? 'Đang lưu...' : 'Lưu'}
            </Button>
          )}
        </div>
      </div>
    </CustomModal>
  )
}
