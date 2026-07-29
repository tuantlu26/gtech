import React, { useCallback, useMemo } from 'react'
import { Edit, Plus, Search } from 'lucide-react'
import type {
  CameraDevice,
  CameraStatus,
  CreateCameraDto,
} from '@/types/camera-device.types'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  useCameraCRUD,
  useCameraDevicesWithFilters,
} from '@/hooks/useCameraDevices'
import { Button } from '@/components/ui/button'
import CameraModal from '@/components/areas/CameraModal'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface CameraSelectionTableProps {
  selectedCameraIds: Array<string>
  onSelectionChange: (cameraIds: Array<string>) => void
}

// Định nghĩa các trạng thái camera
const STATUS_OPTIONS: Array<{ value: CameraStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'online', label: 'Hoạt động' },
  { value: 'offline', label: 'Offline' },
  { value: 'maintenance', label: 'Bảo trì' },
]

const CameraSelectionTable: React.FC<CameraSelectionTableProps> = React.memo(
  ({ selectedCameraIds, onSelectionChange }) => {
    const [localSearchTerm, setLocalSearchTerm] = React.useState('')
    const [localFilterStatus, setLocalFilterStatus] =
      React.useState<CameraStatus | null>(null)

    // State cho camera modal management
    const [cameraModalOpen, setCameraModalOpen] = React.useState(false)
    const [editingCamera, setEditingCamera] =
      React.useState<CameraDevice | null>(null)

    const {
      filteredDevices,
      totalCameras,
      isLoading,
      searchTerm,
      handleSearchChange,
      handleFilterStatusChange,
    } = useCameraDevicesWithFilters()

    const {
      createCamera,
      updateCamera,
      createCameraMutation,
      updateCameraMutation,
    } = useCameraCRUD()

    const handleCreateDevice = createCamera
    const handleUpdateDevice = async (deviceData: CameraDevice) => {
      // Chỉ gửi những field được phép lên API theo UpdateCameraDto specification
      const updateData = {
        name: deviceData.name,
        ip: deviceData.ip,
        port: deviceData.port,
        username: deviceData.username,
        password: deviceData.password,
        path: deviceData.path,
        brand: deviceData.brand,
        device_area_id: deviceData.device_area_id ?? undefined,
        model: deviceData.model ?? undefined,
        resolution: deviceData.resolution ?? undefined,
        frame_rate: deviceData.frame_rate ?? undefined,
      }

      return updateCamera({ id: deviceData.id, data: updateData })
    }

    // Sync local search với hook
    React.useEffect(() => {
      const timeoutId = setTimeout(() => {
        handleSearchChange(localSearchTerm)
      }, 300)
      return () => clearTimeout(timeoutId)
    }, [localSearchTerm, handleSearchChange])

    // Sync local filter với hook
    React.useEffect(() => {
      handleFilterStatusChange(localFilterStatus)
    }, [localFilterStatus, handleFilterStatusChange])

    // Handlers cho camera modal
    const handleAddCamera = useCallback(() => {
      setEditingCamera(null)
      setCameraModalOpen(true)
    }, [])

    const handleEditCamera = useCallback((camera: CameraDevice) => {
      setEditingCamera(camera)
      setCameraModalOpen(true)
    }, [])

    const handleCloseCameraModal = useCallback(() => {
      setCameraModalOpen(false)
      setEditingCamera(null)
    }, [])

    const handleSaveCamera = useCallback(
      async (cameraData: CreateCameraDto | CameraDevice) => {
        try {
          if ('id' in cameraData) {
            // Edit mode
            await handleUpdateDevice(cameraData)
          } else {
            // Create mode
            await handleCreateDevice(cameraData)
          }
          setCameraModalOpen(false)
          setEditingCamera(null)
        } catch (error) {
          console.error('Lỗi lưu camera:', error)
        }
      },
      [handleCreateDevice, handleUpdateDevice],
    )

    // Xử lý chọn tất cả camera
    const handleSelectAll = useCallback(
      (checked: boolean) => {
        if (checked) {
          const allCameraIds = filteredDevices.map((camera) => camera.id)
          onSelectionChange(allCameraIds)
        } else {
          onSelectionChange([])
        }
      },
      [filteredDevices, onSelectionChange],
    )

    // Xử lý chọn một camera
    const handleSelectCamera = useCallback(
      (cameraId: string, checked: boolean) => {
        if (checked) {
          onSelectionChange([...selectedCameraIds, cameraId])
        } else {
          onSelectionChange(selectedCameraIds.filter((id) => id !== cameraId))
        }
      },
      [selectedCameraIds, onSelectionChange],
    )

    // Tính toán trạng thái select all
    const isAllSelected = useMemo(() => {
      return (
        filteredDevices.length > 0 &&
        filteredDevices.every((camera) => selectedCameraIds.includes(camera.id))
      )
    }, [filteredDevices, selectedCameraIds])

    const isIndeterminate = useMemo(() => {
      const selectedCount = filteredDevices.filter((camera) =>
        selectedCameraIds.includes(camera.id),
      ).length
      return selectedCount > 0 && selectedCount < filteredDevices.length
    }, [filteredDevices, selectedCameraIds])

    // Hàm tính toán status display
    const getStatusDisplay = (camera: CameraDevice) => {
      const getStatus = (): 'online' | 'maintenance' | 'offline' => {
        if (camera.is_active && camera.is_streaming) return 'online'
        if (camera.is_active) return 'maintenance'
        return 'offline'
      }

      const status = getStatus()
      const statusConfig = {
        online: {
          label: 'Hoạt động',
          className: 'bg-green-100 text-green-800',
        },
        offline: { label: 'Offline', className: 'bg-red-100 text-red-800' },
        maintenance: {
          label: 'Bảo trì',
          className: 'bg-yellow-100 text-yellow-800',
        },
      }
      const config = statusConfig[status]
      return (
        <span className={`px-2 py-1 text-xs rounded-full ${config.className}`}>
          {config.label}
        </span>
      )
    }

    // Render table content dựa trên state
    const renderTableContent = () => {
      if (isLoading) {
        return (
          <TableRow>
            <TableCell colSpan={7} className="h-24 text-center">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="ml-2">Đang tải camera...</span>
              </div>
            </TableCell>
          </TableRow>
        )
      }

      if (filteredDevices.length === 0) {
        return (
          <TableRow>
            <TableCell colSpan={7} className="h-24 text-center text-gray-500">
              {searchTerm
                ? 'Không tìm thấy camera phù hợp'
                : 'Chưa có camera nào'}
            </TableCell>
          </TableRow>
        )
      }

      return filteredDevices.map((camera) => (
        <TableRow key={camera.id} className="border-b">
          <TableCell>
            <Checkbox
              checked={selectedCameraIds.includes(camera.id)}
              onCheckedChange={(checked) =>
                handleSelectCamera(camera.id, checked as boolean)
              }
            />
          </TableCell>
          <TableCell className="font-medium">{camera.name}</TableCell>
          <TableCell className="text-sm">
            {camera.ip}:{camera.port}
          </TableCell>
          <TableCell className="text-sm">
            {camera.device_area?.area_name || 'Chưa xác định'}
          </TableCell>
          <TableCell>{getStatusDisplay(camera)}</TableCell>
          <TableCell className="text-sm capitalize">{camera.brand}</TableCell>
          <TableCell>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 cursor-pointer"
                  onClick={() => handleEditCamera(camera)}
                  title="Chỉnh sửa camera"
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Chỉnh sửa camera</TooltipContent>
            </Tooltip>
          </TableCell>
        </TableRow>
      ))
    }

    return (
      <div className="p-4 border rounded-lg space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">
            Chọn Camera để gán cho thiết bị mã hóa
            <span className="ml-2 text-sm text-gray-500 font-normal">
              ({selectedCameraIds.length}/{totalCameras} đã chọn)
            </span>
          </p>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  onClick={handleAddCamera}
                  variant="outline"
                  className="h-8 w-8 cursor-pointer"
                  disabled={createCameraMutation.isPending}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Thêm camera mới</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Tìm kiếm camera..."
                value={localSearchTerm}
                onChange={(e) => setLocalSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Status Filter */}
            <Select
              value={localFilterStatus || 'all'}
              onValueChange={(value) =>
                setLocalFilterStatus(
                  value === 'all' ? null : (value as CameraStatus),
                )
              }
            >
              <SelectTrigger className="w-40 cursor-pointer">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((option) => (
                  <SelectItem
                    className="cursor-pointer"
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Camera Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={handleSelectAll}
                    className={
                      isIndeterminate
                        ? 'data-[state=indeterminate]:bg-primary'
                        : ''
                    }
                  />
                </TableHead>
                <TableHead>Tên</TableHead>
                <TableHead>Địa chỉ IP</TableHead>
                <TableHead>Vị trí</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Hãng</TableHead>
                <TableHead className="w-20"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>{renderTableContent()}</TableBody>
          </Table>
        </div>

        {/* Camera Modal */}
        <CameraModal
          isOpen={cameraModalOpen}
          onClose={handleCloseCameraModal}
          onSave={handleSaveCamera}
          camera={editingCamera}
          isLoading={
            createCameraMutation.isPending || updateCameraMutation.isPending
          }
        />
      </div>
    )
  },
)

CameraSelectionTable.displayName = 'CameraSelectionTable'

export default CameraSelectionTable
