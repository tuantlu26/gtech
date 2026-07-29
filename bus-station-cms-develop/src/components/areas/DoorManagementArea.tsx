import React from 'react'
import { Edit, Plus, Trash2Icon } from 'lucide-react'
import useDoorManagementAreaLogic from './DoorManagementAreaLogic'
import type { FilterConfig } from '@/components/table/types'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { DataTable, TableFilters } from '@/components/table'
import { cn } from '@/lib/utils'

const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'active', label: 'Hoạt động' },
  { value: 'maintenance', label: 'Bảo trì' },
  { value: 'inactive', label: 'Ngừng hoạt động' },
]

interface DoorManagementAreaProps {
  selectedAreaId: string | null
  searchTerm: string
  setSearchTerm: (term: string) => void
}

const DoorManagementArea: React.FC<DoorManagementAreaProps> = ({
  selectedAreaId,
  searchTerm,
  setSearchTerm,
}) => {
  // Sử dụng custom hook để lấy logic đã tách
  const {
    selectedItems,
    filterStatus,
    devicesLoading,
    devicesError,
    createDeviceMutation,
    updateDeviceMutation,
    deleteDevicesMutation,
    filteredData,
    handleAddDoor,
    handleEditDevice,
    handleDeleteDevices,
    columns,
    handleSelectionChange,
    handleFilterStatusChange,
  } = useDoorManagementAreaLogic({ selectedAreaId, searchTerm })

  // Định nghĩa filterConfigs cho TableFilters (search + status)
  const filterConfigs: Array<FilterConfig> = [
    {
      key: 'search',
      label: 'Tìm kiếm',
      type: 'search',
      placeholder: 'Tìm kiếm cửa ra vào...',
    },
    {
      key: 'status',
      label: 'Trạng thái',
      type: 'select',
      options: STATUS_OPTIONS,
      placeholder: 'Tất cả trạng thái',
    },
  ]

  if (devicesError) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-red-500">
        <p>Lỗi khi tải dữ liệu thiết bị</p>
        <p className="text-sm text-gray-500">{devicesError.message}</p>
      </div>
    )
  }

  // Xử lý thay đổi filter từ TableFilters
  const handleTableFiltersChange = (key: string, value: unknown) => {
    if (key === 'search') {
      setSearchTerm((value as string) || '')
    } else if (key === 'status') {
      handleFilterStatusChange(
        (value as import('@/mock-store').DeviceStatus) || null,
      )
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          Danh sách Cửa ra vào
          <span className="ml-2 text-sm text-gray-500">
            ({filteredData.length} thiết bị)
          </span>
        </h2>
      </div>

      <div className="">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Sử dụng TableFilters thay cho Input tìm kiếm và StatusFilter */}
            <TableFilters
              filters={filterConfigs}
              values={{ search: searchTerm, status: filterStatus || '' }}
              onChange={handleTableFiltersChange}
              onReset={() => {
                setSearchTerm('')
                handleFilterStatusChange(null)
              }}
              onApply={(localValues) => {
                setSearchTerm((localValues.search as string) || '')
                handleFilterStatusChange(
                  // (localValues.status as import('@/mock-store').DeviceStatus) ||
                  null,
                )
              }}
            />
          </div>

          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 w-8 p-[6px] bg-[#ecf0ff] hover:bg-[#dae4ff] rounded-lg"
                    onClick={handleAddDoor}
                    disabled={createDeviceMutation.isPending}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Thêm cửa ra vào</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleEditDevice}
                    disabled={
                      selectedItems.length !== 1 ||
                      updateDeviceMutation.isPending
                    }
                    className={cn(
                      selectedItems.length !== 1
                        ? 'cursor-not-allowed'
                        : 'cursor-pointer',
                      'bg-[#ECF0FF] border-none h-8 w-8 p-[6px]',
                    )}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Sửa cửa ra vào</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleDeleteDevices}
                    disabled={
                      selectedItems.length === 0 ||
                      deleteDevicesMutation.isPending
                    }
                    className={cn(
                      selectedItems.length === 0
                        ? 'cursor-not-allowed'
                        : 'cursor-pointer',
                      'bg-[#ECF0FF] border-none h-8 w-8 p-[6px]',
                    )}
                  >
                    <Trash2Icon className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Xoá cửa ra vào</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </div>

      <DataTable
        data={filteredData as Array<any>}
        columns={columns}
        isLoading={devicesLoading}
        emptyMessage={
          searchTerm
            ? 'Không tìm thấy kết quả phù hợp'
            : 'Chưa có cửa ra vào nào'
        }
        enableSelection={true}
        onSelectionChange={handleSelectionChange}
        getRowId={(item) => item.id}
        heightContent="flex-1 min-h-0 pb-14 bg-white overflow-auto"
        heightTable="h-[calc(100vh-350px)]"
      />

      {/* TODO: Tạm thời ẩn modal DoorManagement */}
      {/* <DeviceAreaTransferModal
        isOpen={transferModalOpen}
        onClose={handleCloseTransferModal}
        device={deviceToTransfer}
        onTransferSuccess={handleTransferSuccess}
      />

      <DeviceModal
        isOpen={deviceModalOpen}
        onClose={handleCloseDeviceModal}
        onSave={handleSaveDevice}
        editingDevice={editingDevice}
        categoryType="door"
      />

      <AddDoorModal
        isOpen={addDoorModalOpen}
        onClose={handleCloseAddDoorModal}
        onSave={handleSaveDoor}
        isLoading={createDeviceMutation.isPending}
      />

      <EditDeviceModal
        isOpen={editDeviceModalOpen}
        onClose={handleCloseEditDeviceModal}
        onSave={handleSaveEditDevice}
        device={deviceToEdit}
        isLoading={updateDeviceMutation.isPending}
      />

      <DeleteDeviceModal
        isOpen={deleteDeviceModalOpen}
        onClose={handleCloseDeleteDeviceModal}
        onConfirm={handleConfirmDeleteDevices}
        devices={devicesToDelete}
        isLoading={deleteDevicesMutation.isPending}
      /> */}
    </div>
  )
}

export default React.memo(DoorManagementArea)
