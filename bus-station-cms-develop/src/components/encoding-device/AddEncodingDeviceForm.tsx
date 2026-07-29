import React, { useCallback, useState } from 'react'
import { ArrowLeft, Eye, EyeOff, Plus } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import CameraDisplayTable from './CameraDisplayTable'
import EncodingDeviceCameraModal from './EncodingDeviceCameraModal'
import type {
  CreateEncodingDeviceDto,
  UpdateEncodingDeviceDto,
} from '@/types/encoding-device.types'
import type { CameraDevice, CreateCameraDto } from '@/types/camera-device.types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { ACCESS_PROTOCOLS } from '@/types/encoding-device.types'
import {
  encodingDeviceKeys,
  useAssignCamerasToDevice,
  useCreateEncodingDevice,
  useEncodingDevice,
  useUpdateEncodingDevice,
} from '@/hooks/useEncodingDevices'
import { useAssignDevicesToArea, useDeviceAreas } from '@/hooks/useDeviceAreas'
import { useCameraDevices } from '@/hooks/useCameraDevices'
import AreaTreeSelectorV2 from '@/components/areas/AreaTreeSelectorV2'
import DeviceAreaModal from '@/components/areas/DeviceAreaModal'

interface AddEncodingDeviceFormProps {
  onSubmit?: (formData: any) => void // Legacy compatibility
  onCancel: () => void
  loading?: boolean
  deviceId?: string // ID của thiết bị cần chỉnh sửa (thay thế editDevice)
  isEditMode?: boolean // Chế độ chỉnh sửa
  viewMode?: 'edit' | 'config' // Chế độ hiển thị: 'edit' = chỉnh sửa cơ bản, 'config' = cấu hình nâng cao
}

const AddEncodingDeviceForm: React.FC<AddEncodingDeviceFormProps> = React.memo(
  ({
    onCancel,
    loading: legacyLoading = false,
    deviceId,
    isEditMode = false,
    viewMode = 'edit', // Mặc định là chế độ chỉnh sửa cơ bản
  }) => {
    const [showPassword, setShowPassword] = useState(false)

    // State cho cameras của thiết bị - hoàn toàn độc lập với khu vực
    // QUAN TRỌNG: Danh sách camera này không liên quan gì đến khu vực được chọn
    // - Camera chỉ được thêm vào khi user tự tạo thông qua UI
    // - Chọn khu vực khác KHÔNG thay đổi danh sách camera
    // - Camera mới được tạo KHÔNG thuộc bất kỳ khu vực nào
    const [deviceCameras, setDeviceCameras] = useState<Array<CameraDevice>>([])

    // State cho camera modal
    const [isCameraModalOpen, setIsCameraModalOpen] = useState(false)
    const [editingCamera, setEditingCamera] = useState<CameraDevice | null>(
      null,
    )

    // Thêm state cho modal tạo khu vực
    const [isAreaModalOpen, setIsAreaModalOpen] = useState(false)

    // Fetch encoding device data từ API
    const {
      data: editDevice,
      isLoading: isLoadingDevice,
      error: deviceError,
    } = useEncodingDevice(deviceId || '')

    // Hook để tạo camera
    const {
      createDeviceMutation: createCameraMutation,
      updateDeviceMutation: updateCameraMutation,
    } = useCameraDevices()

    // Query client để invalidate cache
    const queryClient = useQueryClient()

    // Sử dụng lazy initial state để tránh call function mỗi lần render
    const [formData, setFormData] = useState<CreateEncodingDeviceDto>(() => ({
      brand: 'hikvision',
      access_protocol: 'hikvision_private',
      device_address: '',
      encrypted_add: false,
      encryption_key: '',
      device_port: 8000,
      mapped_port: false,
      mapped_port_number: 8000,
      verify_stream_encryption_key: false,
      device_name: '',
      user_name: 'admin',
      password: '',
      create_area_with_device_name: false,
      is_active: true,
      device_area_id: '',
    }))

    // Sử dụng hooks
    const createDeviceMutation = useCreateEncodingDevice()
    const updateDeviceMutation = useUpdateEncodingDevice()
    const assignDevicesMutation = useAssignDevicesToArea()
    const assignCamerasMutation = useAssignCamerasToDevice()
    const { data: allAreas = [] } = useDeviceAreas()

    // Filter chỉ những areas đang active + include selected area (ngay cả khi inactive)
    const activeAreas = React.useMemo(() => {
      const filtered = allAreas.filter((area) => area.is_active)

      // Nếu selected area không có trong filtered (inactive) thì thêm vào
      if (isEditMode && formData.device_area_id) {
        const selectedArea = filtered.find(
          (area) => area.id === formData.device_area_id,
        )
        const areaInAll = allAreas.find(
          (area) => area.id === formData.device_area_id,
        )

        if (areaInAll && !selectedArea) {
          filtered.push(areaInAll)
        }
      }

      return filtered
    }, [allAreas, isEditMode, formData.device_area_id])

    // Load cameras của thiết bị khi ở edit mode - load từ API data
    React.useEffect(() => {
      if (isEditMode && editDevice) {
        // Edit mode: Load cameras từ response của API getDetail
        // Hiển thị danh sách cameras hiện có của thiết bị mã hóa
        if (editDevice.cameras && Array.isArray(editDevice.cameras)) {
          setDeviceCameras(editDevice.cameras)
        } else {
          // Nếu không có cameras trong response, bắt đầu với danh sách rỗng
          setDeviceCameras([])
        }
      } else {
        // Create mode: bắt đầu với danh sách rỗng
        setDeviceCameras([])
      }
    }, [isEditMode, editDevice?.id, editDevice?.cameras])

    // Validation logic - kiểm tra các trường bắt buộc
    const isFormValid = React.useMemo(() => {
      const basicFieldsValid =
        formData.device_address.trim() &&
        formData.device_name.trim() &&
        formData.user_name.trim()

      // Password chỉ bắt buộc khi tạo mới, optional khi edit
      const passwordValid = isEditMode
        ? true // Khi edit, password có thể để trống (không thay đổi)
        : formData.password.trim() // Khi tạo mới, password bắt buộc

      // Kiểm tra encryption key khi encrypted_add = true
      const encryptionValid = formData.encrypted_add
        ? formData.encryption_key?.trim()
        : true

      // Kiểm tra mapped port number khi mapped_port = true
      const mappedPortValid = formData.mapped_port
        ? formData.mapped_port_number &&
          formData.mapped_port_number > 0 &&
          formData.mapped_port_number <= 65535
        : true

      return (
        basicFieldsValid && passwordValid && encryptionValid && mappedPortValid
      )
    }, [formData, isEditMode])

    // Xử lý thay đổi input
    const handleInputChange = useCallback(
      (field: keyof CreateEncodingDeviceDto, value: any) => {
        setFormData((prev) => ({
          ...prev,
          [field]: value,
        }))
      },
      [],
    )

    // Camera modal handlers
    const handleAddCamera = useCallback(() => {
      setEditingCamera(null)
      setIsCameraModalOpen(true)
    }, [])

    const handleEditCamera = useCallback((camera: CameraDevice) => {
      setEditingCamera(camera)
      setIsCameraModalOpen(true)
    }, [])

    const handleCloseCameraModal = useCallback(() => {
      setIsCameraModalOpen(false)
      setEditingCamera(null)
    }, [])

    const handleSaveCamera = useCallback(
      async (cameraData: CreateCameraDto | CameraDevice) => {
        try {
          if ('id' in cameraData) {
            // Edit mode
            await updateCameraMutation.mutateAsync({
              id: cameraData.id,
              data: {
                name: cameraData.name,
                ip: cameraData.ip,
                port: cameraData.port,
                username: cameraData.username,
                password: cameraData.password,
                path: cameraData.path,
                brand: cameraData.brand,
                device_area_id: cameraData.device_area_id || undefined,
                model: cameraData.model || undefined,
                resolution: cameraData.resolution || undefined,
                frame_rate: cameraData.frame_rate || undefined,
              },
            })
            // Update local camera list
            setDeviceCameras((prev) =>
              prev.map((camera) =>
                camera.id === cameraData.id ? cameraData : camera,
              ),
            )
          } else {
            // Create mode - tạo camera mới và thêm vào danh sách thiết bị
            const newCamera = await createCameraMutation.mutateAsync(cameraData)
            // Thêm camera mới vào danh sách của thiết bị này
            setDeviceCameras((prev) => [...prev, newCamera])
          }
          setIsCameraModalOpen(false)
          setEditingCamera(null)

          // Invalidate relevant queries để fetch lại data
          queryClient.invalidateQueries({ queryKey: ['camera-devices'] })
          queryClient.invalidateQueries({
            queryKey: ['cameras-by-device-area'],
          })
        } catch (error) {
          console.error('Lỗi lưu camera:', error)
        }
      },
      [createCameraMutation, updateCameraMutation, queryClient],
    )

    // Xử lý submit form
    const handleSubmit = useCallback(async () => {
      if (!isFormValid) {
        return
      }

      try {
        if (isEditMode && editDevice) {
          // ========== EDIT MODE - 3 BƯỚC CẬP NHẬT ==========

          // Logic cập nhật thiết bị
          const updateData: UpdateEncodingDeviceDto = {
            brand: formData.brand,
            access_protocol: formData.access_protocol,
            device_address: formData.device_address,
            encrypted_add: formData.encrypted_add,
            device_port: formData.device_port,
            mapped_port: formData.mapped_port,
            verify_stream_encryption_key: formData.verify_stream_encryption_key,
            device_name: formData.device_name,
            user_name: formData.user_name,
            device_area_id: formData.device_area_id || undefined,
            create_area_with_device_name: formData.create_area_with_device_name,
            is_active: formData.is_active,
          }

          // Chỉ thêm password nếu người dùng đã nhập (thay đổi password)
          if (formData.password.trim()) {
            updateData.password = formData.password
          }

          // Bước 1: Cập nhật thiết bị encoding device
          await updateDeviceMutation.mutateAsync({
            id: editDevice.id,
            data: updateData,
          })

          // Bước 2 & 3: Re-assign cameras và device vào khu vực mới (nếu có)
          // Cần thiết vì user có thể đã thay đổi khu vực hoặc danh sách cameras
          if (deviceCameras.length > 0 && formData.device_area_id) {
            const cameraIds = deviceCameras.map((camera) => camera.id)

            // Bước 2: Assign devices và cameras vào khu vực thông qua API assign-devices
            await assignDevicesMutation.mutateAsync({
              areaId: formData.device_area_id,
              data: {
                encoding_device_ids: [editDevice.id],
                camera_ids: cameraIds,
              },
            })

            // Bước 3: Assign cameras cho encoding device thông qua API cameras/assign
            await assignCamerasMutation.mutateAsync({
              deviceId: editDevice.id,
              cameraIds: cameraIds,
            })
          }
        } else {
          // ========== CREATE MODE - 3 BƯỚC TẠO MỚI ==========

          // Logic tạo mới thiết bị
          const createData = { ...formData }

          // Bước 1: Tạo thiết bị encoding device
          const createdDevice =
            await createDeviceMutation.mutateAsync(createData)

          // Bước 2 & 3: Assign device và cameras vào khu vực (nếu có)
          // Chỉ thực hiện assign khi có cameras và khu vực được chọn
          if (
            deviceCameras.length > 0 &&
            createdDevice.id &&
            createdDevice.device_area_id
          ) {
            const cameraIds = deviceCameras.map((camera) => camera.id)

            // Bước 2: Assign devices và cameras vào khu vực thông qua API assign-devices
            await assignDevicesMutation.mutateAsync({
              areaId: createdDevice.device_area_id,
              data: {
                encoding_device_ids: [createdDevice.id],
                camera_ids: cameraIds,
              },
            })

            // Bước 3: Assign cameras cho encoding device thông qua API cameras/assign
            await assignCamerasMutation.mutateAsync({
              deviceId: createdDevice.id,
              cameraIds: cameraIds,
            })
          }
        }

        // Invalidate queries để refresh data sau khi hoàn thành
        queryClient.invalidateQueries({ queryKey: ['camera-devices'] })
        queryClient.invalidateQueries({ queryKey: ['cameras-by-device-area'] })
        queryClient.invalidateQueries({ queryKey: ['encoding-devices'] })

        // Invalidate detail của thiết bị cụ thể sau khi edit
        if (isEditMode && editDevice) {
          queryClient.invalidateQueries({
            queryKey: encodingDeviceKeys.detail(editDevice.id),
          })
        }

        // Thành công, quay về danh sách
        onCancel()
      } catch (error) {
        console.error(
          `Lỗi khi ${isEditMode ? 'cập nhật' : 'tạo'} thiết bị:`,
          error,
        )
        // Error handling sẽ được hiển thị thông qua mutation state
      }
    }, [
      isFormValid,
      formData,
      deviceCameras,
      isEditMode,
      editDevice,
      createDeviceMutation,
      updateDeviceMutation,
      assignDevicesMutation,
      assignCamerasMutation,
      queryClient,
      onCancel,
    ])

    const toggleShowPassword = useCallback(() => {
      setShowPassword((prev) => !prev)
    }, [])

    // Cập nhật loading state để bao gồm cả device loading và camera mutations
    const isLoading =
      createDeviceMutation.isPending ||
      updateDeviceMutation.isPending ||
      assignDevicesMutation.isPending ||
      assignCamerasMutation.isPending ||
      createCameraMutation.isPending ||
      updateCameraMutation.isPending ||
      isLoadingDevice ||
      legacyLoading

    // Cập nhật form data khi editDevice thay đổi từ API
    React.useEffect(() => {
      if (editDevice) {
        // Chỉ cập nhật khi có editDevice và đang ở edit mode
        setFormData({
          brand: editDevice.brand,
          access_protocol: editDevice.access_protocol,
          device_address: editDevice.device_address,
          encrypted_add: editDevice.encrypted_add || false,
          encryption_key: '',
          device_port: editDevice.device_port,
          mapped_port: editDevice.mapped_port || false,
          mapped_port_number: 8000,
          verify_stream_encryption_key:
            editDevice.verify_stream_encryption_key || false,
          device_name: editDevice.device_name,
          user_name: editDevice.user_name || 'admin',
          password: '',
          create_area_with_device_name: false,
          is_active: editDevice.is_active,
          device_area_id: editDevice.device_area_id || '',
        })
      }
    }, [editDevice, isEditMode])

    // Tự động thay đổi port khi thay đổi giao thức truy cập
    React.useEffect(() => {
      // Chỉ thay đổi port tự động khi tạo mới hoặc khi user thay đổi protocol (không phải từ editDevice)
      if (!isEditMode || !editDevice) {
        if (formData.access_protocol === 'rtsp') {
          setFormData((prev) => ({
            ...prev,
            device_port: 554, // RTSP sử dụng port 554
          }))
        } else {
          setFormData((prev) => ({
            ...prev,
            device_port: 8000, // Các giao thức khác sử dụng port 8000
          }))
        }
      }
    }, [formData.access_protocol, isEditMode, editDevice])

    // Thêm callback để xử lý khi modal đóng
    const handleAreaModalClose = useCallback(() => {
      setIsAreaModalOpen(false)
    }, [])

    // Hiển thị loading khi đang fetch device data
    if (isEditMode && isLoadingDevice) {
      return (
        <div className="flex flex-col">
          <div className="flex items-center gap-4 p-4 border-b">
            <Button
              variant="ghost"
              size="icon"
              onClick={onCancel}
              className="h-8 w-8 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-xl font-bold">Đang tải dữ liệu thiết bị...</h1>
          </div>
          <div className="p-4 flex justify-center items-center h-[calc(100vh-170px)]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Đang tải thông tin thiết bị...</p>
            </div>
          </div>
        </div>
      )
    }

    // Hiển thị lỗi khi không thể fetch device data
    if (isEditMode && deviceError) {
      return (
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-4 p-4 border-b">
            <Button
              variant="ghost"
              size="icon"
              onClick={onCancel}
              className="h-8 w-8 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-xl font-bold">Lỗi tải dữ liệu</h1>
          </div>
          <div className="p-4 flex justify-center items-center h-[calc(100vh-170px)]">
            <Card className="border-red-200 bg-red-50 max-w-md">
              <CardContent className="pt-6">
                <p className="text-red-600 text-sm text-center">
                  <strong>Không thể tải thông tin thiết bị:</strong>
                  <br />
                  {deviceError.message}
                </p>
                <div className="flex justify-center mt-4">
                  <Button onClick={onCancel} variant="outline">
                    Quay lại
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )
    }

    // Kiểm tra xem device có tồn tại khi ở edit mode
    if (isEditMode && !editDevice && !isLoadingDevice) {
      return (
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-4 p-4 border-b">
            <Button
              variant="ghost"
              size="icon"
              onClick={onCancel}
              className="h-8 w-8 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-xl font-bold">Thiết bị không tồn tại</h1>
          </div>
          <div className="p-4 flex justify-center items-center h-[calc(100vh-170px)]">
            <Card className="border-yellow-200 bg-yellow-50 max-w-md">
              <CardContent className="pt-6">
                <p className="text-yellow-600 text-sm text-center">
                  Không tìm thấy thiết bị với ID: {deviceId}
                </p>
                <div className="flex justify-center mt-4">
                  <Button onClick={onCancel} variant="outline">
                    Quay lại
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )
    }

    return (
      <div className="flex flex-col h-full">
        {/* Header với nút back - cố định */}
        <div className="flex items-center gap-4 p-4 border-b">
          <Button
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="h-8 w-8 cursor-pointer"
            disabled={isLoading}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-bold">
            {isEditMode
              ? viewMode === 'config'
                ? 'Cấu hình thiết bị'
                : 'Chỉnh sửa thiết bị'
              : 'Thêm thiết bị mới'}
          </h1>
        </div>

        {/* Form content */}
        <div className="p-4 flex justify-between flex-col h-full justify-between">
          <div className="gap-4 flex h-full">
            {/* Basic Information - hiện khi: tạo mới HOẶC editMode với viewMode='edit' */}
            {(!isEditMode || viewMode === 'edit') && (
              <div
                className={`space-y-4 ${!isEditMode ? 'w-1/2 pr-4 border-r' : 'w-full'}`}
              >
                <div className="flex gap-x-2">
                  {/* Access Protocol */}
                  <div className="space-y-2 w-full">
                    <Label className="text-sm font-semibold">
                      Giao thức truy cập <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.access_protocol}
                      onValueChange={(value) =>
                        handleInputChange('access_protocol', value)
                      }
                    >
                      <SelectTrigger className="w-full cursor-pointer">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ACCESS_PROTOCOLS.map((protocol) => (
                          <SelectItem
                            className="cursor-pointer"
                            key={protocol.value}
                            value={protocol.value}
                          >
                            {protocol.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formData.access_protocol === 'onvif' && (
                      <p className="text-xs text-amber-600">
                        Thiết bị truy cập platform qua ONVIF Protocol có thể
                        chưa được bật. Vào trang System Configuration để bật.
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-x-2">
                  {/* Device Name */}
                  <div className="space-y-2 w-full">
                    <Label
                      htmlFor="device_name"
                      className="text-sm font-semibold"
                    >
                      Tên thiết bị <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="device_name"
                      value={formData.device_name}
                      onChange={(e) =>
                        handleInputChange('device_name', e.target.value)
                      }
                      placeholder="Nhập tên thiết bị (ví dụ: Camera lối vào chính)"
                      required
                    />
                  </div>

                  {/* Device Address */}
                  <div className="space-y-2 w-full">
                    <Label
                      htmlFor="device_address"
                      className="text-sm font-semibold"
                    >
                      Địa chỉ IP <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="device_address"
                      value={formData.device_address}
                      onChange={(e) =>
                        handleInputChange('device_address', e.target.value)
                      }
                      placeholder="Nhập địa chỉ IP hoặc domain (ví dụ: 192.168.1.100)"
                      required
                    />
                  </div>
                </div>

                {/* Device Port */}
                <div className="space-y-2">
                  <Label
                    htmlFor="device_port"
                    className="text-sm font-semibold"
                  >
                    Cổng thiết bị
                  </Label>
                  <Input
                    id="device_port"
                    type="number"
                    value={formData.device_port}
                    onChange={(e) =>
                      handleInputChange(
                        'device_port',
                        parseInt(e.target.value) ||
                          (formData.access_protocol === 'rtsp' ? 554 : 8000),
                      )
                    }
                    min={1}
                    max={65535}
                  />
                  <p className="text-xs text-gray-500">
                    Mặc định:{' '}
                    {formData.access_protocol === 'rtsp' ? '554' : '8000'}
                  </p>
                </div>
                <div className="flex gap-x-2">
                  {/* User Name */}
                  <div className="space-y-2 w-full">
                    <Label
                      htmlFor="user_name"
                      className="text-sm font-semibold"
                    >
                      Tên người dùng <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="user_name"
                      value={formData.user_name}
                      onChange={(e) =>
                        handleInputChange('user_name', e.target.value)
                      }
                      placeholder="Tên đăng nhập thiết bị"
                      required
                    />
                  </div>

                  {/* Password */}
                  <div className="space-y-2 w-full">
                    <Label htmlFor="password" className="text-sm font-semibold">
                      Mật khẩu{' '}
                      {!isEditMode && <span className="text-red-500">*</span>}
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={(e) =>
                          handleInputChange('password', e.target.value)
                        }
                        placeholder={
                          isEditMode
                            ? 'Để trống nếu không muốn thay đổi'
                            : 'Nhập mật khẩu'
                        }
                        required={!isEditMode}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                        onClick={toggleShowPassword}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    {isEditMode && (
                      <p className="text-xs text-gray-500">
                        Để trống nếu không muốn thay đổi mật khẩu hiện tại
                      </p>
                    )}
                  </div>
                </div>

                {/* Is Active */}
                <div className="flex items-center justify-between w-1/2">
                  <div className="space-y-1 ">
                    <Label
                      htmlFor="is_active"
                      className="text-sm font-semibold"
                    >
                      Kích hoạt thiết bị
                    </Label>
                    <p className="text-xs text-gray-500">
                      Thiết bị sẽ hoạt động ngay sau khi thêm
                    </p>
                  </div>
                  <Switch
                    id="is_active"
                    checked={formData.is_active ?? true}
                    onCheckedChange={(checked) =>
                      handleInputChange('is_active', checked)
                    }
                  />
                </div>
              </div>
            )}

            {/* Advanced Settings - hiện khi: tạo mới HOẶC editMode với viewMode='config' */}
            {(!isEditMode || viewMode === 'config') && (
              <div
                className={`space-y-4 ${!isEditMode ? 'w-1/2' : 'w-full flex gap-x-4'}`}
              >
                {/* Area Configuration */}
                <div
                  className={`space-y-2 ${isEditMode && 'pr-4 border-r w-full'}`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-end">
                      <Button
                        type="button"
                        onClick={() => setIsAreaModalOpen(true)}
                        className="cursor-pointer font-semibold"
                        disabled={isLoading}
                      >
                        <Plus className="size-4" />
                        Thêm khu vực
                      </Button>
                    </div>

                    <AreaTreeSelectorV2
                      areas={activeAreas}
                      selectedAreaId={formData.device_area_id || null}
                      onSelectArea={(areaId) => {
                        handleInputChange('device_area_id', areaId)
                      }}
                      maxHeightContent="max-h-[400px]"
                    />
                  </div>
                </div>

                {/* Camera Management Section */}
                <div className="space-y-2 w-full">
                  <CameraDisplayTable
                    cameras={deviceCameras}
                    onAddCamera={handleAddCamera}
                    onEditCamera={handleEditCamera}
                    isLoading={isLoading}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons - Fixed at bottom */}
          <div className="border-t bg-white pt-4">
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isLoading}
                className="cursor-pointer"
              >
                Hủy
              </Button>
              <Button
                type="button"
                className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
                disabled={isLoading || !isFormValid}
                onClick={handleSubmit}
              >
                {isLoading
                  ? `Đang ${isEditMode ? 'cập nhật' : 'thêm'}...`
                  : `${isEditMode ? 'Cập nhật' : 'Thêm'} thiết bị`}
              </Button>
            </div>
          </div>
        </div>

        {/* Device Area Modal */}
        <DeviceAreaModal
          open={isAreaModalOpen}
          onOpenChange={handleAreaModalClose}
        />

        {/* Camera Modal */}
        <EncodingDeviceCameraModal
          isOpen={isCameraModalOpen}
          onClose={handleCloseCameraModal}
          onSave={handleSaveCamera}
          camera={editingCamera}
          isLoading={
            createCameraMutation.isPending || updateCameraMutation.isPending
          }
          deviceAreaId={formData.device_area_id}
        />
      </div>
    )
  },
)

AddEncodingDeviceForm.displayName = 'AddEncodingDeviceForm'

export default AddEncodingDeviceForm
