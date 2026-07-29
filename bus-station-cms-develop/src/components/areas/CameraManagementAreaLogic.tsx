import { useCallback, useMemo, useState } from 'react'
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
// Status badge styling
const getStatusBadge = (status: DeviceStatus) => {
  const styles = {
    active: 'default',
    inactive: 'outline',
    maintenance: 'secondary',
  } as const

  const labels = {
    active: 'Hoạt động',
    inactive: 'Ngừng hoạt động',
    maintenance: 'Bảo trì',
  }

  return <Badge variant={styles[status]}>{labels[status]}</Badge>
}

export interface CameraManagementAreaProps {
  selectedAreaId: string | null
  searchTerm: string
}

export type DeviceItemRecord = DeviceItem & Record<string, unknown>

export function useCameraManagementAreaLogic({
  selectedAreaId,
  searchTerm,
}: CameraManagementAreaProps) {
  const [selectedItems, setSelectedItems] = useState<Array<string>>([])
  const [transferModalOpen, setTransferModalOpen] = useState(false)
  const [deviceToTransfer, setDeviceToTransfer] = useState<DeviceItem | null>(
    null,
  )
  const [deviceModalOpen, setDeviceModalOpen] = useState(false)
  const [editingDevice, setEditingDevice] = useState<DeviceItem | null>(null)
  const [addCameraModalOpen, setAddCameraModalOpen] = useState(false)
  const [editDeviceModalOpen, setEditDeviceModalOpen] = useState(false)
  const [deviceToEdit, setDeviceToEdit] = useState<DeviceItem | null>(null)
  const [deleteDeviceModalOpen, setDeleteDeviceModalOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState<DeviceStatus | null>(null)

  const {
    data: devices = [],
    isLoading: devicesLoading,
    error: devicesError,
  } = useDevices()
  const { data: areas = [] } = useDeviceAreas()
  const createDeviceMutation = useCreateDevice()
  const updateDeviceMutation = useUpdateDevice()
  const deleteDevicesMutation = useDeleteDevices()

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

  const filteredData = useMemo(() => {
    let data = devices.filter((device) => device.categoryType === 'camera')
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
        console.error('Lỗi khi lưu thiết bị:', error)
      }
    },
    [editingDevice, createDeviceMutation, updateDeviceMutation],
  )

  const handleCloseDeviceModal = useCallback(() => {
    setDeviceModalOpen(false)
    setEditingDevice(null)
  }, [])

  const handleAddCamera = useCallback(() => {
    setAddCameraModalOpen(true)
  }, [])

  const handleCloseAddCameraModal = useCallback(() => {
    setAddCameraModalOpen(false)
  }, [])

  const handleSaveCamera = useCallback(
    async (deviceData: Partial<DeviceItem>) => {
      try {
        await createDeviceMutation.mutateAsync({
          name: deviceData.name!,
          areaId: deviceData.areaId!,
          categoryType: 'camera',
          status: deviceData.status!,
          location: deviceData.location!,
          lastUpdate: new Date().toISOString().split('T')[0],
        })
        setAddCameraModalOpen(false)
      } catch (error) {
        console.error('Lỗi khi thêm camera:', error)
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
        console.error('Lỗi khi cập nhật thiết bị:', error)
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
      console.error('Lỗi khi xóa thiết bị:', error)
    }
  }, [selectedItems, deleteDevicesMutation])

  // Thay vì chỉ dùng useMemo, chuyển devicesToDelete thành state để có thể cập nhật từ ngoài
  const [devicesToDelete, setDevicesToDelete] = useState<Array<DeviceItem>>([])

  const columns = useMemo<Array<ColumnDef<DeviceItemRecord>>>(() => {
    return [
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
        cell: ({ row }) => (
          <p className="text-sm">
            {getStatusBadge((row.original as DeviceItem).status)}
          </p>
        ),
      },
      {
        accessorKey: 'lastUpdate',
        header: 'Cập nhật cuối',
        cell: ({ row }) => (
          <p className="text-sm">{(row.original as DeviceItem).lastUpdate}</p>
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
    devicesError,
    searchTerm,
    filterStatus,
    handleFilterStatusChange,
    filteredData,
    selectedItems,
    handleSelectionChange,
    columns,
    devicesLoading,
    createDeviceMutation,
    updateDeviceMutation,
    deleteDevicesMutation,
    handleAddCamera,
    handleEditDevice,
    handleDeleteDevices,
    transferModalOpen,
    handleCloseTransferModal,
    deviceToTransfer,
    handleTransferSuccess,
    deviceModalOpen,
    handleCloseDeviceModal,
    handleSaveDevice,
    editingDevice,
    addCameraModalOpen,
    handleCloseAddCameraModal,
    handleSaveCamera,
    editDeviceModalOpen,
    handleCloseEditDeviceModal,
    handleSaveEditDevice,
    deviceToEdit,
    deleteDeviceModalOpen,
    handleCloseDeleteDeviceModal,
    handleConfirmDeleteDevices,
    devicesToDelete,
    setDeviceToEdit,
    setEditDeviceModalOpen,
    setDeleteDeviceModalOpen,
    setDevicesToDelete,
  }
}
