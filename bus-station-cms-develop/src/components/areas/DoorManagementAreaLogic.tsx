import { useCallback, useMemo, useState } from 'react'
import { MoveRight } from 'lucide-react'
import type { DeviceItem, DeviceStatus } from '@/mock-store'
import type { ColumnDef } from '@tanstack/react-table'
import {
  useCreateDevice,
  useDeleteDevices,
  useDevices,
  useUpdateDevice,
} from '@/hooks/useDevices'
import { useDeviceAreas } from '@/hooks/useDeviceAreas'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

// Status badge styling
const getStatusBadge = (status: DeviceStatus) => {
  const styles = {
    active: 'default',
    maintenance: 'secondary',
    inactive: 'outline',
  } as const

  const labels = {
    active: 'Hoạt động',
    maintenance: 'Bảo trì',
    inactive: 'Ngừng hoạt động',
  }
  return <Badge variant={styles[status]}>{labels[status]}</Badge>
}

// Tạo wrapper type để tương thích với DataTable
type DeviceItemRecord = DeviceItem & Record<string, unknown>

export interface DoorManagementAreaLogicProps {
  selectedAreaId: string | null
  searchTerm: string
}

function useDoorManagementAreaLogic({
  selectedAreaId,
  searchTerm,
}: DoorManagementAreaLogicProps) {
  // State
  const [selectedItems, setSelectedItems] = useState<Array<string>>([])
  const [filterStatus, setFilterStatus] = useState<DeviceStatus | null>(null)
  const [transferModalOpen, setTransferModalOpen] = useState(false)
  const [deviceToTransfer, setDeviceToTransfer] = useState<DeviceItem | null>(
    null,
  )
  const [deviceModalOpen, setDeviceModalOpen] = useState(false)
  const [editingDevice, setEditingDevice] = useState<DeviceItem | null>(null)
  const [addDoorModalOpen, setAddDoorModalOpen] = useState(false)
  const [editDeviceModalOpen, setEditDeviceModalOpen] = useState(false)
  const [deviceToEdit, setDeviceToEdit] = useState<DeviceItem | null>(null)
  const [deleteDeviceModalOpen, setDeleteDeviceModalOpen] = useState(false)

  // React Query hooks
  const {
    data: devices = [],
    isLoading: devicesLoading,
    error: devicesError,
  } = useDevices()
  const { data: areas = [] } = useDeviceAreas()
  const createDeviceMutation = useCreateDevice()
  const updateDeviceMutation = useUpdateDevice()
  const deleteDevicesMutation = useDeleteDevices()

  // Helper function để lấy tất cả child area IDs
  const getChildAreaIds = useCallback(
    (areaId: string): Array<string> => {
      if (!areas.length) return []
      const result = [areaId]
      const findChildren = (id: string) => {
        areas.forEach((area) => {
          if (area.parent_area_id === id) {
            result.push(area.id)
            findChildren(area.id)
          }
        })
      }
      findChildren(areaId)
      return result
    },
    [areas],
  )

  // Lọc data theo category door, area và từ khóa tìm kiếm
  const filteredData = useMemo(() => {
    let data = devices.filter((device) => device.categoryType === 'door')
    if (selectedAreaId) {
      const childAreaIds = getChildAreaIds(selectedAreaId)
      data = data.filter((device) => childAreaIds.includes(device.areaId))
    }
    if (filterStatus) {
      data = data.filter((device) => device.status === filterStatus)
    }
    if (searchTerm) {
      data = data.filter(
        (device) =>
          device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          device.location.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }
    return data
  }, [selectedAreaId, getChildAreaIds, searchTerm, devices, filterStatus])

  // Lấy tên khu vực từ areas data
  const getAreaName = useCallback(
    (areaId: string) => {
      if (!areas.length) return 'Đang tải...'
      const area = areas.find((area) => area.id === areaId)
      return area?.area_name || 'Không xác định'
    },
    [areas],
  )

  const handleTransferDevice = useCallback((device: DeviceItem) => {
    setDeviceToTransfer(device)
    setTransferModalOpen(true)
  }, [])

  const handleTransferSuccess = useCallback(() => {
    setSelectedItems([])
  }, [])

  const handleCloseTransferModal = useCallback(() => {
    setTransferModalOpen(false)
    setDeviceToTransfer(null)
  }, [])

  const handleSaveDevice = useCallback(
    async (deviceData: Partial<DeviceItem>) => {
      try {
        if (editingDevice) {
          await updateDeviceMutation.mutateAsync({
            id: editingDevice.id,
            updates: deviceData,
          })
          setSelectedItems([])
        } else {
          await createDeviceMutation.mutateAsync({
            name: deviceData.name!,
            areaId: deviceData.areaId!,
            categoryType: deviceData.categoryType!,
            status: deviceData.status!,
            location: deviceData.location!,
            lastUpdate: new Date().toISOString().split('T')[0],
          })
        }
        setDeviceModalOpen(false)
        setEditingDevice(null)
      } catch (error) {
        // Có thể handle error ở UI nếu muốn
      }
    },
    [editingDevice, createDeviceMutation, updateDeviceMutation],
  )

  const handleCloseDeviceModal = useCallback(() => {
    setDeviceModalOpen(false)
    setEditingDevice(null)
  }, [])

  const handleAddDoor = useCallback(() => {
    setAddDoorModalOpen(true)
  }, [])

  const handleCloseAddDoorModal = useCallback(() => {
    setAddDoorModalOpen(false)
  }, [])

  const handleSaveDoor = useCallback(
    async (deviceData: Partial<DeviceItem>) => {
      try {
        await createDeviceMutation.mutateAsync({
          name: deviceData.name!,
          areaId: deviceData.areaId!,
          categoryType: 'door',
          status: deviceData.status!,
          location: deviceData.location!,
          lastUpdate: new Date().toISOString().split('T')[0],
        })
        setAddDoorModalOpen(false)
      } catch (error) {
        // Có thể handle error ở UI nếu muốn
      }
    },
    [createDeviceMutation],
  )

  const handleEditDevice = useCallback(() => {
    if (selectedItems.length === 1) {
      const device = filteredData.find((item) => item.id === selectedItems[0])
      if (device) {
        setDeviceToEdit(device)
        setEditDeviceModalOpen(true)
      }
    }
  }, [selectedItems, filteredData])

  const handleCloseEditDeviceModal = useCallback(() => {
    setEditDeviceModalOpen(false)
    setDeviceToEdit(null)
  }, [])

  const handleSaveEditDevice = useCallback(
    async (deviceData: Partial<DeviceItem>) => {
      try {
        if (deviceToEdit) {
          await updateDeviceMutation.mutateAsync({
            id: deviceToEdit.id,
            updates: deviceData,
          })
          setSelectedItems([])
          setEditDeviceModalOpen(false)
          setDeviceToEdit(null)
        }
      } catch (error) {
        // Có thể handle error ở UI nếu muốn
      }
    },
    [deviceToEdit, updateDeviceMutation],
  )

  const handleDeleteDevices = useCallback(() => {
    if (selectedItems.length > 0) {
      setDeleteDeviceModalOpen(true)
    }
  }, [selectedItems])

  const handleCloseDeleteDeviceModal = useCallback(() => {
    setDeleteDeviceModalOpen(false)
  }, [])

  const handleConfirmDeleteDevices = useCallback(async () => {
    try {
      await deleteDevicesMutation.mutateAsync(selectedItems)
      setSelectedItems([])
      setDeleteDeviceModalOpen(false)
    } catch (error) {
      // Có thể handle error ở UI nếu muốn
    }
  }, [selectedItems, deleteDevicesMutation])

  const devicesToDelete = useMemo(() => {
    return filteredData.filter((device) => selectedItems.includes(device.id))
  }, [filteredData, selectedItems])

  const columns = useMemo<Array<ColumnDef<DeviceItemRecord>>>(() => {
    return [
      {
        id: 'actions',
        header: 'Thao tác',
        cell: ({ row }) => (
          <div className="flex gap-2 pl-4">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      handleTransferDevice(row.original as DeviceItem)
                    }
                  >
                    <MoveRight className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Chuyển khu vực</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'id',
        header: 'Mã thiết bị',
        cell: ({ row }) => (
          <span className="font-medium text-sm">
            {(row.original as DeviceItem).id}
          </span>
        ),
      },
      {
        accessorKey: 'name',
        header: 'Tên thiết bị',
        cell: ({ row }) => (
          <p className="text-sm">{(row.original as DeviceItem).name}</p>
        ),
      },
      {
        accessorKey: 'areaId',
        header: 'Khu vực',
        cell: ({ row }) => (
          <p className="text-sm">
            {getAreaName((row.original as DeviceItem).areaId)}
          </p>
        ),
      },
      {
        accessorKey: 'location',
        header: 'Vị trí',
        cell: ({ row }) => (
          <p className="text-sm">{(row.original as DeviceItem).location}</p>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Trạng thái',
        cell: ({ row }) => getStatusBadge((row.original as DeviceItem).status),
      },
      {
        accessorKey: 'lastUpdate',
        header: 'Cập nhật cuối',
        cell: ({ row }) => (
          <p className="text-sm"> {(row.original as DeviceItem).lastUpdate}</p>
        ),
      },
    ]
  }, [getAreaName, handleTransferDevice])

  const handleSelectionChange = useCallback(
    (items: Array<DeviceItemRecord>) => {
      setSelectedItems(items.map((item) => (item as DeviceItem).id))
    },
    [],
  )

  const handleFilterStatusChange = useCallback(
    (status: DeviceStatus | null) => {
      setFilterStatus(status)
    },
    [],
  )

  return {
    selectedItems,
    setSelectedItems,
    filterStatus,
    setFilterStatus,
    transferModalOpen,
    setTransferModalOpen,
    deviceToTransfer,
    setDeviceToTransfer,
    deviceModalOpen,
    setDeviceModalOpen,
    editingDevice,
    setEditingDevice,
    addDoorModalOpen,
    setAddDoorModalOpen,
    editDeviceModalOpen,
    setEditDeviceModalOpen,
    deviceToEdit,
    setDeviceToEdit,
    deleteDeviceModalOpen,
    setDeleteDeviceModalOpen,
    devices,
    devicesLoading,
    devicesError,
    areas,
    createDeviceMutation,
    updateDeviceMutation,
    deleteDevicesMutation,
    getChildAreaIds,
    filteredData,
    getAreaName,
    handleTransferDevice,
    handleTransferSuccess,
    handleCloseTransferModal,
    handleSaveDevice,
    handleCloseDeviceModal,
    handleAddDoor,
    handleCloseAddDoorModal,
    handleSaveDoor,
    handleEditDevice,
    handleCloseEditDeviceModal,
    handleSaveEditDevice,
    handleDeleteDevices,
    handleCloseDeleteDeviceModal,
    handleConfirmDeleteDevices,
    devicesToDelete,
    columns,
    handleSelectionChange,
    handleFilterStatusChange,
  }
}

export default useDoorManagementAreaLogic
