import React, { useCallback, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { toast } from 'sonner'
import {
  // ChevronDown,
  // ChevronUp,
  Plus,
  RefreshCw,
  Search,
  // Settings2,
  Trash2,
} from 'lucide-react'
import type {
  EncodingDevice,
  GetEncodingDevicesParams,
  // OnlineDevice,
} from '@/types/encoding-device.types'
import { requireAuth } from '@/lib/auth-guards'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import EncodingDevicesTable from '@/components/encoding-device/EncodingDevicesTable'
// import OnlineDevicesTable from '@/components/encoding-device/OnlineDevicesTable'
import { cn } from '@/lib/utils'
import {
  useAddFromOnlineDevice,
  useDeleteEncodingDevice,
  useDeleteEncodingDevices,
  useEncodingDevices,
  useTestDeviceConnection,
  // useOnlineDevices,
  // useRefreshOnlineDevices,
} from '@/hooks/useEncodingDevices'
import { DEVICE_BRANDS } from '@/types/encoding-device.types'

// Sử dụng dynamic import cho AddEncodingDeviceForm để tránh lỗi type-only import
const AddEncodingDeviceForm = React.lazy(
  () => import('@/components/encoding-device/AddEncodingDeviceForm'),
)

export const Route = createFileRoute('/device-management/encoding-device')({
  beforeLoad: requireAuth,
  component: EncodingDevicePage,
})

type ViewMode = 'list' | 'add' | 'edit'
type ViewModeEdit = 'edit' | 'config' // Thêm type để phân biệt chế độ edit

export default function EncodingDevicePage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [viewModeEdit, setViewModeEdit] = useState<ViewModeEdit>('edit') // State để phân biệt edit vs config
  const [editingDevice, setEditingDevice] = useState<EncodingDevice | null>(
    null,
  )
  const [filterType, setFilterType] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState<string>('')
  // Thêm state cho pagination
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(10)
  // Thêm state cho việc chọn nhiều thiết bị
  const [selectedDeviceIds, setSelectedDeviceIds] = useState<Array<string>>([])
  // const [isOnlineTableCollapsed, setIsOnlineTableCollapsed] = useState(false)

  // Tạo query params cho API - sử dụng giá trị động cho page và limit
  const queryParams: GetEncodingDevicesParams = {
    search: searchTerm || undefined,
    brand: filterType !== 'all' ? (filterType as any) : undefined,
    page: currentPage,
    limit: pageSize,
  }

  // React Query hooks
  const {
    data: encodingDevicesResponse,
    isLoading: devicesLoading,
    refetch: refetchDevices,
  } = useEncodingDevices(queryParams)

  // Destructure data và meta từ response
  const encodingDevices = encodingDevicesResponse?.data || []
  const totalRecords = encodingDevicesResponse?.meta.total || 0

  // const { isLoading: onlineLoading } = useOnlineDevices()

  // Mutations - chỉ giữ lại những cái cần thiết
  const deleteDeviceMutation = useDeleteEncodingDevice()
  const deleteDevicesMutation = useDeleteEncodingDevices()
  // const refreshOnlineDevicesMutation = useRefreshOnlineDevices()
  const addFromOnlineDeviceMutation = useAddFromOnlineDevice()
  const testDeviceConnectionMutation = useTestDeviceConnection()

  // Xử lý chuyển đến form thêm thiết bị
  const handleAddDevice = useCallback(() => {
    setViewMode('add')
  }, [])

  // Xử lý chỉnh sửa thiết bị
  const handleEditDevice = useCallback((device: EncodingDevice) => {
    setEditingDevice(device)
    setViewModeEdit('edit') // Set chế độ chỉnh sửa thông tin cơ bản
    setViewMode('edit')
  }, [])

  // Xử lý cấu hình thiết bị (khu vực và camera)
  const handleConfigDevice = useCallback((device: EncodingDevice) => {
    setEditingDevice(device)
    setViewModeEdit('config') // Set chế độ cấu hình nâng cao
    setViewMode('edit')
  }, [])

  // Xử lý quay lại danh sách
  const handleBackToList = useCallback(() => {
    setViewMode('list')
    setEditingDevice(null)
    setViewModeEdit('edit') // Reset về chế độ edit mặc định
  }, [])

  // Xử lý xóa thiết bị
  const handleDeleteDevice = useCallback(
    async (deviceId: string) => {
      try {
        await deleteDeviceMutation.mutateAsync(deviceId)
        // Reset selection nếu thiết bị đang được chọn
        setSelectedDeviceIds((prev) => prev.filter((id) => id !== deviceId))
        toast.success('Xóa thiết bị thành công')
      } catch (error) {
        console.error('Lỗi khi xóa thiết bị:', error)
        toast.error('Có lỗi xảy ra khi xóa thiết bị')
      }
    },
    [deleteDeviceMutation],
  )

  // Xử lý xóa nhiều thiết bị
  const handleDeleteSelectedDevices = useCallback(async () => {
    if (selectedDeviceIds.length === 0) {
      toast.warning('Vui lòng chọn ít nhất một thiết bị để xóa')
      return
    }

    try {
      const result = await deleteDevicesMutation.mutateAsync(selectedDeviceIds)

      if (result.success) {
        toast.success(`Đã xóa thành công ${result.deletedCount} thiết bị`)
        setSelectedDeviceIds([]) // Reset selection sau khi xóa thành công

        // Hiển thị thông báo nếu có thiết bị không xóa được
        if (result.failedDevices && result.failedDevices.length > 0) {
          toast.warning(`Không thể xóa ${result.failedDevices.length} thiết bị`)
        }
      }
    } catch (error: any) {
      console.error('Lỗi khi xóa nhiều thiết bị:', error)
      toast.error(error?.message || 'Có lỗi xảy ra khi xóa thiết bị')
    }
  }, [selectedDeviceIds, deleteDevicesMutation])

  // Xử lý thay đổi selection từ table
  const handleSelectionChange = useCallback((selectedIds: Array<string>) => {
    setSelectedDeviceIds(selectedIds)
  }, [])

  // Xử lý test kết nối thiết bị
  const handleTestConnection = useCallback(
    async (deviceId: string) => {
      try {
        const result = await testDeviceConnectionMutation.mutateAsync(deviceId)

        if (result.connected) {
          toast.success(`Kết nối thành công: ${result.message}`)
        } else {
          toast.error(`Kết nối thất bại: ${result.message}`)
        }
      } catch (error: any) {
        console.error('Lỗi khi test kết nối:', error)
        toast.error(error?.message || 'Có lỗi xảy ra khi test kết nối')
      }
    },
    [testDeviceConnectionMutation],
  )

  // Xử lý refresh danh sách thiết bị
  const handleRefreshDevices = useCallback(async () => {
    try {
      await refetchDevices()
      toast.success('Tải lại thành công')
    } catch (error: any) {
      toast.error(error?.message || 'Có lỗi xảy ra khi tải lại dữ liệu')
    }
  }, [refetchDevices])

  // Xử lý refresh online devices
  // const handleRefreshOnlineDevices = useCallback(async () => {
  //   try {
  //     await refreshOnlineDevicesMutation.mutateAsync()
  //   } catch (error) {
  //     console.error('Lỗi khi refresh online devices:', error)
  //   }
  // }, [refreshOnlineDevicesMutation])

  // Xử lý thêm thiết bị từ online devices
  // const handleAddFromOnlineDevice = useCallback(
  //   async (device: OnlineDevice, deviceName: string) => {
  //     try {
  //       await addFromOnlineDeviceMutation.mutateAsync({
  //         onlineDevice: device,
  //         deviceName,
  //       })
  //     } catch (error) {
  //       console.error('Lỗi khi thêm thiết bị từ online devices:', error)
  //     }
  //   },
  //   [addFromOnlineDeviceMutation],
  // )

  // Xử lý toggle collapse Online Table
  // const handleToggleOnlineTable = useCallback(() => {
  //   setIsOnlineTableCollapsed(!isOnlineTableCollapsed)
  // }, [isOnlineTableCollapsed])

  // Xử lý thay đổi filter
  const handleFilterChange = useCallback((value: string) => {
    setFilterType(value)
    // Reset về trang đầu khi thay đổi filter
    setCurrentPage(1)
  }, [])

  // Xử lý thay đổi search term
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchTerm(e.target.value)
      // Reset về trang đầu khi search
      setCurrentPage(1)
    },
    [],
  )

  // Xử lý thay đổi trang
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page)
  }, [])

  // Xử lý thay đổi kích thước trang
  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size)
    setCurrentPage(1) // Reset về trang đầu khi thay đổi page size
  }, [])

  // Nếu đang ở chế độ thêm hoặc chỉnh sửa thiết bị
  if (viewMode === 'add' || viewMode === 'edit') {
    return (
      <div className="flex flex-col h-full">
        <AddEncodingDeviceForm
          onCancel={handleBackToList}
          deviceId={editingDevice?.id}
          isEditMode={viewMode === 'edit'}
          viewMode={viewMode === 'edit' ? viewModeEdit : undefined} // Truyền viewMode khi ở chế độ edit
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-2 border-b bg-white">
        <div className="flex items-center gap-2">
          {/* Filter Dropdown */}
          <Select value={filterType} onValueChange={handleFilterChange}>
            <SelectTrigger className="w-40 cursor-pointer">
              <SelectValue placeholder="Tất cả" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="cursor-pointer">
                Tất cả
              </SelectItem>
              {DEVICE_BRANDS.map((brand) => (
                <SelectItem
                  key={brand.value}
                  value={brand.value}
                  className="cursor-pointer"
                >
                  {brand.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Separator */}
          <div className="w-px h-6 bg-gray-300 mx-2" />

          {/* Action Buttons */}
          <div className="flex items-center gap-1">
            {/* Button Thêm thiết bị với tooltip */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleAddDevice}
                  className="h-8 w-8 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="font-medium">Thêm thiết bị</p>
              </TooltipContent>
            </Tooltip>

            {/* Button Xóa thiết bị với tooltip */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 cursor-pointer"
                  onClick={handleDeleteSelectedDevices}
                  disabled={
                    selectedDeviceIds.length === 0 ||
                    deleteDevicesMutation.isPending
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="font-medium">
                  {selectedDeviceIds.length > 0
                    ? `Xóa ${selectedDeviceIds.length} thiết bị được chọn`
                    : 'Chọn thiết bị để xóa'}
                </p>
              </TooltipContent>
            </Tooltip>

            {/* Button Làm mới với tooltip */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleRefreshDevices}
                  className="h-8 w-8 cursor-pointer"
                  disabled={devicesLoading}
                >
                  <RefreshCw
                    className={cn('h-4 w-4', devicesLoading && 'animate-spin')}
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="font-medium">Làm mới</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Search Box */}
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Tìm kiếm thiết bị..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="pl-10"
          />
        </div>
      </div>

      {/* Tables Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Encoding Devices Table - chiếm phần còn lại khi Online table collapsed, hoặc 50% */}
        <div className="flex flex-col px-5 min-h-0 flex-1">
          <EncodingDevicesTable
            devices={encodingDevices}
            loading={devicesLoading}
            onDelete={handleDeleteDevice}
            onEdit={handleEditDevice}
            onConfig={handleConfigDevice} // Thêm handler cho cấu hình
            onTestConnection={handleTestConnection}
            onRefresh={handleRefreshDevices}
            // Truyền pagination props
            currentPage={currentPage}
            pageSize={pageSize}
            totalRecords={totalRecords}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            onSelectionChange={handleSelectionChange}
            selectedDeviceIds={selectedDeviceIds}
          />
        </div>

        {/* Collapse Button - nằm giữa hai table */}
        {/* <div className="relative flex-shrink-0">
          <div className="border-t border-2 border-gray-300 relative">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
              <Button
                variant="ghost"
                onClick={handleToggleOnlineTable}
                className="bg-white border border-gray-300 rounded-full hover:bg-gray-50"
                style={{
                  width: '32px',
                  height: '32px',
                  minWidth: 'unset',
                }}
              >
                {isOnlineTableCollapsed ? (
                  <ChevronUp
                    className="text-gray-600"
                    style={{ width: '20px', height: '20px' }}
                  />
                ) : (
                  <ChevronDown
                    className="text-gray-600"
                    style={{ width: '20px', height: '20px' }}
                  />
                )}
              </Button>
            </div>
          </div>
        </div> */}

        {/* Online Devices Table - chiếm 50% khi expanded, ẩn khi collapsed */}
        {/* <div
          className={cn(
            'flex flex-col transition-all duration-300 px-5 min-h-0 overflow-hidden',
            isOnlineTableCollapsed ? 'h-auto' : 'flex-1',
          )}
        >
          <OnlineDevicesTable
            devices={[] as any} // Online devices không còn được API hỗ trợ
            loading={onlineLoading}
            refreshing={refreshOnlineDevicesMutation.isPending}
            onRefresh={handleRefreshOnlineDevices}
            onAddDevice={handleAddFromOnlineDevice}
            isCollapsed={isOnlineTableCollapsed}
          />
        </div> */}
      </div>

      {/* Loading overlay khi đang xử lý mutations */}
      {(deleteDeviceMutation.isPending ||
        deleteDevicesMutation.isPending ||
        addFromOnlineDeviceMutation.isPending ||
        testDeviceConnectionMutation.isPending) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center gap-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span>
              {deleteDeviceMutation.isPending && 'Đang xóa thiết bị...'}
              {deleteDevicesMutation.isPending &&
                'Đang xóa các thiết bị được chọn...'}
              {addFromOnlineDeviceMutation.isPending &&
                'Đang thêm thiết bị từ danh sách online...'}
              {testDeviceConnectionMutation.isPending &&
                'Đang test kết nối thiết bị...'}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
