import React, { useMemo } from 'react'
import { Edit, Plus, Search } from 'lucide-react'
import type { CameraDevice, CameraStatus } from '@/types/camera-device.types'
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
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface CameraDisplayTableProps {
  cameras: Array<CameraDevice>
  onAddCamera: () => void
  onEditCamera: (camera: CameraDevice) => void
  isLoading?: boolean
}

// Định nghĩa các trạng thái camera
const STATUS_OPTIONS: Array<{ value: CameraStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'online', label: 'Hoạt động' },
  { value: 'offline', label: 'Offline' },
  { value: 'maintenance', label: 'Bảo trì' },
]

const CameraDisplayTable: React.FC<CameraDisplayTableProps> = React.memo(
  ({ cameras, onAddCamera, onEditCamera, isLoading = false }) => {
    const [searchTerm, setSearchTerm] = React.useState('')
    const [filterStatus, setFilterStatus] = React.useState<
      CameraStatus | 'all'
    >('all')

    // Filter cameras based on search and status
    const filteredCameras = useMemo(() => {
      return cameras.filter((camera) => {
        const matchesSearch =
          camera.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          camera.ip.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesStatus =
          filterStatus === 'all' ||
          (() => {
            if (camera.is_active && camera.is_streaming)
              return filterStatus === 'online'
            if (camera.is_active) return filterStatus === 'maintenance'
            return filterStatus === 'offline'
          })()

        return matchesSearch && matchesStatus
      })
    }, [cameras, searchTerm, filterStatus])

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
            <TableCell colSpan={6} className="h-24 text-center">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="ml-2">Đang tải camera...</span>
              </div>
            </TableCell>
          </TableRow>
        )
      }

      if (filteredCameras.length === 0) {
        return (
          <TableRow>
            <TableCell colSpan={6} className="h-24 text-center text-gray-500">
              {searchTerm
                ? 'Không tìm thấy camera phù hợp'
                : 'Chưa có camera nào'}
            </TableCell>
          </TableRow>
        )
      }

      return filteredCameras.map((camera) => (
        <TableRow key={camera.id} className="border-b">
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
                  onClick={() => onEditCamera(camera)}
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
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">
              Danh sách Camera
              <span className="ml-2 text-sm text-gray-500 font-normal">
                ({cameras.length} camera)
              </span>
            </p>
            {cameras.length > 0 && (
              <p className="text-xs text-gray-600 mt-1">
                📋 Cameras được gán cho thiết bị mã hóa này
              </p>
            )}
          </div>
          <Button
            onClick={onAddCamera}
            className="cursor-pointer font-semibold"
          >
            <Plus className="h-4 w-4" />
            Thêm camera
          </Button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Tìm kiếm camera..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Status Filter */}
          <Select
            value={filterStatus}
            onValueChange={(value) =>
              setFilterStatus(value as CameraStatus | 'all')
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
    )
  },
)

CameraDisplayTable.displayName = 'CameraDisplayTable'

export default CameraDisplayTable
