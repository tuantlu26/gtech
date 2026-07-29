import React, { useCallback, useMemo, useState } from 'react'
import { Edit, MapPin, Trash2Icon, Zap } from 'lucide-react'
import { toast } from 'sonner'
import BulkAssignAreaModal from '../BulkAssignAreaModal'
import CameraModal from '../CameraModal'
import CameraFilters from './CameraFilters'
import type { CameraDevice, CameraStatus } from '@/types/camera-device.types'
import type { CameraTableProps } from './types'
import {
  useCameraCRUD,
  useCameraDevicesWithFilters,
} from '@/hooks/useCameraDevices'
import { DataTable } from '@/components/table'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useAssignDevicesToArea } from '@/hooks/useDeviceAreas'
import StatusBadge from '@/components/ui/StatusBadge'

// Helper function để tính toán status từ camera
const getCameraStatus = (camera: CameraDevice): CameraStatus => {
  if (camera.is_active && camera.is_streaming) {
    return 'online'
  } else if (camera.is_active) {
    return 'maintenance'
  } else {
    return 'offline'
  }
}

const CameraTable: React.FC<CameraTableProps> = ({
  selectedAreaId,
  setSearchTerm,
  cameraType,
  onTotalChange,
}) => {
  const {
    cameraDevices,
    totalCameras,
    isLoading,
    error,
    searchTerm,
    filterStatus,
    page,
    limit,
    handleFilterStatusChange,
    handleSearchChange,
    handlePageChange,
    handleLimitChange,
  } = useCameraDevicesWithFilters({ selectedAreaId, cameraType })

  // Call onTotalChange when totalCameras changes
  React.useEffect(() => {
    // Only call onTotalChange if totalCameras has actually changed and is not undefined
    if (typeof totalCameras === 'number') {
      onTotalChange?.(totalCameras)
    }
  }, [totalCameras, onTotalChange])

  const {
    createCamera,
    updateCamera,
    deleteCamera,
    createCameraMutation,
    updateCameraMutation,
  } = useCameraCRUD()

  // Local state
  const [selectedItems, setSelectedItems] = useState<Array<string>>([])
  const [cameraModalOpen, setCameraModalOpen] = useState(false)
  const [editingCamera, setEditingCamera] = useState<CameraDevice | null>(null)
  const [bulkAssignAreaModalOpen, setBulkAssignAreaModalOpen] = useState(false)
  const { mutateAsync: assignDevicesToArea } = useAssignDevicesToArea()
  // const [
  //   bulkAssignEncodingDeviceModalOpen,
  //   setBulkAssignEncodingDeviceModalOpen,
  // ] = useState(false)
  const [isAssigning, setIsAssigning] = useState(false)

  // Handlers
  const handleEditCamera = useCallback((camera: CameraDevice) => {
    setEditingCamera(camera)
    setCameraModalOpen(true)
  }, [])

  const handleSelectionChange = useCallback(
    (selectedRows: Array<CameraDevice>) => {
      setSelectedItems(selectedRows.map((row) => row.id))
    },
    [],
  )

  const handleBulkAssignArea = useCallback(
    async (areaId: string) => {
      if (!selectedItems.length) return
      try {
        setIsAssigning(true)
        await assignDevicesToArea({
          areaId,
          data: {
            camera_ids: selectedItems,
            encoding_device_ids: [],
          },
        })
        setBulkAssignAreaModalOpen(false)
        setSelectedItems([])
        toast.success('Gán khu vực thành công')
      } catch (error) {
        console.error('Lỗi khi gán khu vực:', error)
        toast.error('Lỗi khi gán khu vực')
      } finally {
        setIsAssigning(false)
      }
    },
    [selectedItems],
  )

  // const handleBulkAssignEncodingDevice = useCallback(
  //   async (encodingDeviceId: string) => {
  //     if (!selectedItems.length) return
  //     try {
  //       setIsAssigning(true)
  //       // TODO: Implement bulk assign encoding device
  //       setBulkAssignEncodingDeviceModalOpen(false)
  //       setSelectedItems([])
  //       toast.success('Gán thiết bị mã hoá thành công')
  //     } catch (error) {
  //       console.error('Lỗi khi gán thiết bị mã hoá:', error)
  //       toast.error('Lỗi khi gán thiết bị mã hoá')
  //     } finally {
  //       setIsAssigning(false)
  //     }
  //   },
  //   [selectedItems],
  // )

  const handleBulkDeleteToolbar = useCallback(() => {
    toast.info('Chức năng xóa hàng loạt sẽ được triển khai')
  }, [])

  // Table columns
  const columns = useMemo(
    () => [
      {
        id: 'name',
        header: 'Tên Camera',
        accessorKey: 'name',
        cell: ({ row }: { row: { original: CameraDevice } }) => (
          <div className="font-medium">{row.original.name}</div>
        ),
        meta: {
          size: 250,
        },
        enableSorting: false,
      },
      {
        id: 'ip',
        header: 'Địa chỉ IP',
        accessorKey: 'ip',
        cell: ({ row }: { row: { original: CameraDevice } }) => (
          <div className="text-sm whitespace-pre-line">{row.original.ip}</div>
        ),
        enableSorting: false,
      },
      {
        id: 'location',
        header: 'Vị trí',
        accessorKey: 'location',
        cell: ({ row }: { row: { original: CameraDevice } }) => (
          <div className="text-sm">
            {row.original.device_area?.area_name || 'Chưa xác định'}
          </div>
        ),
        enableSorting: false,
      },
      {
        id: 'encoding_device',
        header: 'Device mã hóa',
        accessorKey: 'encoding_device',
        cell: ({ row }: { row: { original: CameraDevice } }) => (
          <div className="text-sm">
            {row.original.encoding_device?.device_name || 'Chưa xác định'}
          </div>
        ),
        enableSorting: false,
      },
      {
        id: 'status',
        header: 'Trạng thái',
        accessorKey: 'status',
        cell: ({ row }: { row: { original: CameraDevice } }) => {
          const status = getCameraStatus(row.original)
          const statusConfig = {
            online: {
              label: 'Hoạt động',
              color: '#4264DF',
            },
            offline: { label: 'Tạm dừng', color: '#F37B38' },
            maintenance: {
              label: 'Bảo trì',
              color: 'text-gray-500',
            },
          }
          const config = statusConfig[status]

          return <StatusBadge text={config.label} color={config.color} />
        },
        enableSorting: false,
      },
      {
        id: 'brand',
        header: 'Hãng',
        accessorKey: 'brand',
        cell: ({ row }: { row: { original: CameraDevice } }) => (
          <div className="text-sm capitalize">{row.original.brand}</div>
        ),
        enableSorting: false,
      },
    ],
    [handleEditCamera],
  )

  // Row actions
  const getRowActions = useCallback(
    (camera: CameraDevice) => [
      {
        label: 'Sửa',
        icon: <Edit className="h-4 w-4" />,
        variant: 'outline' as const,
        size: 'icon' as const,
        onClick: (_camera: CameraDevice) => {
          handleEditCamera(_camera)
        },
      },
      {
        label: 'Xoá',
        icon: <Trash2Icon className="h-4 w-4" />,
        variant: 'destructive' as const,
        size: 'icon' as const,
        confirmation: {
          title: 'Xác nhận xoá',
          description: `Bạn có chắc chắn muốn xoá camera "${camera.name}"? Hành động này không thể hoàn tác.`,
          confirmText: 'Xoá',
          cancelText: 'Huỷ',
        },
        onClick: async () => {
          await deleteCamera(camera.id)
        },
      },
      {
        label: 'Test kết nối',
        icon: <Zap className="h-4 w-4" />,
        variant: 'ghost' as const,
        size: 'icon' as const,
        onClick: () => {
          toast.success('Kết nối thành công!')
        },
      },
    ],
    [handleEditCamera, deleteCamera],
  )

  // Bulk Actions Toolbar
  const BulkActionsToolbar = ({ selectedCount }: { selectedCount: number }) => (
    <div className="flex items-center gap-2">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setBulkAssignAreaModalOpen(true)}
              disabled={selectedCount === 0}
              className="cursor-pointer"
            >
              <MapPin className="size-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Gán khu vực hàng loạt</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={handleBulkDeleteToolbar}
              disabled={selectedCount === 0}
              className="cursor-pointer"
            >
              <Trash2Icon className="size-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Xóa hàng loạt</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  )

  // Sync search term with parent
  React.useEffect(() => {
    setSearchTerm(searchTerm)
  }, [searchTerm, setSearchTerm])

  // Error handling
  if (error) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-red-500">
        <p>Lỗi khi tải dữ liệu thiết bị</p>
        <p className="text-sm text-gray-500">{error.message}</p>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center justify-between w-full">
          <CameraFilters
            searchTerm={searchTerm}
            filterStatus={filterStatus}
            onSearchChange={handleSearchChange}
            onStatusChange={handleFilterStatusChange}
          />
          <BulkActionsToolbar selectedCount={selectedItems.length} />
        </div>
      </div>

      <DataTable
        data={cameraDevices}
        columns={columns}
        isLoading={isLoading}
        emptyMessage={
          searchTerm ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có camera nào'
        }
        enableSelection={true}
        onSelectionChange={handleSelectionChange}
        getRowId={(item) => item.id}
        heightContent="flex-1 min-h-0 bg-white overflow-auto"
        heightTable="h-[calc(100vh-320px)]"
        pagination={{
          current: page,
          total: totalCameras,
          pageSize: limit,
          onPageChange: handlePageChange,
          showTotal: true,
          showSizeChanger: true,
          pageSizeOptions: [10, 20, 50, 100],
          onPageSizeChange: handleLimitChange,
        }}
        rowActions={getRowActions}
        bulkActions={[]}
      />

      {/* Modals */}
      <CameraModal
        isOpen={cameraModalOpen}
        onClose={() => setCameraModalOpen(false)}
        onSave={async (cameraData) => {
          try {
            if ('id' in cameraData) {
              const updateData = {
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
              }
              await updateCamera({ id: cameraData.id, data: updateData })
            } else {
              await createCamera(cameraData)
            }
            setCameraModalOpen(false)
            setEditingCamera(null)
          } catch (error) {
            console.error('Lỗi lưu camera:', error)
          }
        }}
        camera={editingCamera}
        isLoading={
          createCameraMutation.isPending || updateCameraMutation.isPending
        }
      />

      <BulkAssignAreaModal
        isOpen={bulkAssignAreaModalOpen}
        onClose={() => setBulkAssignAreaModalOpen(false)}
        onAssign={handleBulkAssignArea}
        isLoading={isAssigning}
      />

      {/* {cameraType === 'ip_camera_with_recorder' && (
        <BulkAssignEncodingDeviceModal
          isOpen={bulkAssignEncodingDeviceModalOpen}
          onClose={() => setBulkAssignEncodingDeviceModalOpen(false)}
          onAssign={handleBulkAssignEncodingDevice}
          isLoading={isAssigning}
        />
      )} */}
    </div>
  )
}

export default React.memo(CameraTable)
