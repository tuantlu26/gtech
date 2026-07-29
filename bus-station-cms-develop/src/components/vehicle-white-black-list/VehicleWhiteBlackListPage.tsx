import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Edit, Plus, RefreshCcw, Trash2 } from 'lucide-react'
import CreateBlacklistedVehicleModal from './CreateBlacklistedVehicleModal'
import DeleteConfirmationDialog from './DeleteConfirmationDialog'
import UpdateBlacklistedVehicleModal from './UpdateBlacklistedVehicleModal'
import type { ColumnDef } from '@tanstack/react-table'
import type { BlacklistedVehicle } from '@/types/blacklisted-vehicle.types'
import type { FilterConfig } from '@/components/table/types'
import { blacklistedVehicleService } from '@/lib/blacklisted-vehicle-service'
import { DataTable } from '@/components/table'
import { TableFilters } from '@/components/table/TableFilters'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useBlacklistedVehicles } from '@/hooks/useBlacklistedVehicles'
import { formatDateTime } from '@/utils/dateFormatter'

// Định nghĩa type cho item hiển thị trong table
interface VehicleWhiteBlackListItem {
  id: string
  plate: string
  note: string
  createdUtc: string
  updatedUtc: string
  originalVehicle: BlacklistedVehicle // Thêm reference đến vehicle gốc
  [key: string]: string | number | BlacklistedVehicle // Thêm index signature để thỏa mãn Record<string, unknown>
}

const filterConfigs: Array<FilterConfig> = [
  {
    key: 'search',
    label: 'Tìm kiếm',
    type: 'search',
    placeholder: 'Từ khoá ...',
  },
]

const VehicleWhiteBlackListPage: React.FC = React.memo(() => {
  const queryClient = useQueryClient()

  const [localFilters, setLocalFilters] = useState<{
    search: string
  }>({ search: '' })

  // State cho update modal
  const [updateModalOpen, setUpdateModalOpen] = useState(false)
  const [selectedVehicle, setSelectedVehicle] =
    useState<BlacklistedVehicle | null>(null)

  // State cho create modal
  const [createModalOpen, setCreateModalOpen] = useState(false)

  // State cho delete dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [vehicleToDelete, setVehicleToDelete] =
    useState<BlacklistedVehicle | null>(null)

  // Sử dụng hook để lấy data từ API
  const {
    blacklistedVehicles,
    totalCount,
    currentPage,
    pageSize,
    isLoading,
    error,
    setSearchTerm,
    goToPage,
    setPageSize,
  } = useBlacklistedVehicles()

  // Debounce search term để tránh gọi API quá nhiều lần
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearchTerm(localFilters.search)
    }, 500) // Đợi 500ms sau khi user ngừng typing

    return () => clearTimeout(timeoutId)
  }, [localFilters.search, setSearchTerm]) // ✅ Removed goToPage from dependencies

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return blacklistedVehicleService.deleteBlacklistedVehicle(id)
    },
    onSuccess: () => {
      // Refresh data sau khi delete thành công
      queryClient.invalidateQueries({ queryKey: ['blacklisted-vehicles'] })

      toast.success('Xóa thành công! Đã xóa phương tiện khỏi danh sách cấm')

      // Đóng dialog
      setDeleteDialogOpen(false)
      setVehicleToDelete(null)
    },
    onError: (error) => {
      toast.error(error.message || 'Có lỗi xảy ra khi xóa phương tiện')
    },
  })

  // Chuyển đổi data từ API sang format cho table
  const tableData: Array<VehicleWhiteBlackListItem> = useMemo(() => {
    return blacklistedVehicles.map((vehicle: BlacklistedVehicle) => ({
      id: vehicle.id,
      plate: vehicle.code,
      note: vehicle.note || '-',
      createdUtc: vehicle.createdUtc,
      updatedUtc: vehicle.updatedUtc,
      originalVehicle: vehicle,
    }))
  }, [blacklistedVehicles])

  // Handle edit vehicle
  const handleEditVehicle = useCallback((vehicle: BlacklistedVehicle) => {
    setSelectedVehicle(vehicle)
    setUpdateModalOpen(true)
  }, [])

  // Handle close update modal
  const handleCloseUpdateModal = useCallback(() => {
    setUpdateModalOpen(false)
    setSelectedVehicle(null)
  }, [])

  // Handle open create modal
  const handleOpenCreateModal = useCallback(() => {
    setCreateModalOpen(true)
  }, [])

  // Handle close create modal
  const handleCloseCreateModal = useCallback(() => {
    setCreateModalOpen(false)
  }, [])

  // Handle delete vehicle
  const handleDeleteVehicle = useCallback((vehicle: BlacklistedVehicle) => {
    setVehicleToDelete(vehicle)
    setDeleteDialogOpen(true)
  }, [])

  // Handle close delete dialog
  const handleCloseDeleteDialog = useCallback(() => {
    if (!deleteMutation.isPending) {
      setDeleteDialogOpen(false)
      setVehicleToDelete(null)
    }
  }, [deleteMutation.isPending])

  // Handle confirm delete
  const handleConfirmDelete = useCallback(() => {
    if (vehicleToDelete) {
      deleteMutation.mutate(vehicleToDelete.id)
    }
  }, [vehicleToDelete, deleteMutation])

  // Cấu hình cột cho table
  const columns: Array<ColumnDef<VehicleWhiteBlackListItem>> = useMemo(
    () => [
      {
        id: 'select',
        header: '#',
        cell: ({ row }) => {
          // Tính số thứ tự dựa trên pagination
          const index = (currentPage - 1) * pageSize + row.index + 1
          return (
            <span className="font-semibold text-sm text-gray-600">{index}</span>
          )
        },
        enableSorting: false,
      },
      {
        accessorKey: 'plate',
        header: () => (
          <Tooltip>
            <TooltipTrigger asChild>
              <p>Biển số</p>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm font-medium">Biển số</p>
            </TooltipContent>
          </Tooltip>
        ),
        cell: ({ getValue }) => (
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="font-semibold text-sm text-gray-700">
                {getValue() as string}
              </p>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm font-medium">{getValue() as string}</p>
            </TooltipContent>
          </Tooltip>
        ),
        enableSorting: false,
      },
      {
        accessorKey: 'note',
        header: () => (
          <Tooltip>
            <TooltipTrigger asChild>
              <p>Ghi chú</p>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm font-medium">Ghi chú</p>
            </TooltipContent>
          </Tooltip>
        ),
        cell: ({ getValue }) => (
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="text-sm font-semibold text-gray-700">
                {getValue() as string}
              </p>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm font-medium">{getValue() as string}</p>
            </TooltipContent>
          </Tooltip>
        ),
        enableSorting: false,
      },
      {
        accessorKey: 'createdUtc',
        header: () => (
          <Tooltip>
            <TooltipTrigger asChild>
              <p>Ngày tạo</p>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm font-medium">Ngày tạo</p>
            </TooltipContent>
          </Tooltip>
        ),
        cell: ({ row }) => {
          const date = row.original.createdUtc
          return date ? (
            <div className="text-sm font-semibold text-gray-700">
              <Tooltip>
                <TooltipTrigger asChild>
                  <p className="truncate">{formatDateTime(date)}</p>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-sm font-medium">{formatDateTime(date)}</p>
                </TooltipContent>
              </Tooltip>
            </div>
          ) : (
            '-'
          )
        },
        enableSorting: false,
      },
      {
        accessorKey: 'updatedUtc',
        header: () => (
          <Tooltip>
            <TooltipTrigger asChild>
              <p>Cập nhật lần cuối</p>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm font-medium">Cập nhật lần cuối</p>
            </TooltipContent>
          </Tooltip>
        ),
        cell: ({ row }) => {
          const date = row.original.updatedUtc
          return date ? (
            <div className="text-sm font-semibold text-gray-700">
              <Tooltip>
                <TooltipTrigger asChild>
                  <p className="truncate">{formatDateTime(date)}</p>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-sm font-medium">{formatDateTime(date)}</p>
                </TooltipContent>
              </Tooltip>
            </div>
          ) : (
            '-'
          )
        },
        enableSorting: false,
      },
      {
        id: 'actions',
        cell: ({ row }) => {
          // Lấy vehicle gốc từ row data
          const vehicle = row.original.originalVehicle

          return (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleEditVehicle(vehicle)}
                title="Chỉnh sửa"
                className="cursor-pointer"
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDeleteVehicle(vehicle)}
                title="Xóa"
                className="cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )
        },
        enableSorting: false,
      },
    ],
    [handleEditVehicle, handleDeleteVehicle, currentPage, pageSize],
  )

  // Handle search với debounce
  const handleSearch = useCallback((value: string) => {
    setLocalFilters((prev) => ({ ...prev, search: value }))
  }, [])

  // Handle filter reset
  const handleResetFilters = useCallback(() => {
    setLocalFilters({ search: '' })
  }, [])

  // Handle refresh data - Xử lý tải lại dữ liệu
  const handleRefresh = useCallback(() => {
    // Invalidate React Query cache để fetch lại data từ API
    queryClient.invalidateQueries({ queryKey: ['blacklisted-vehicles'] })

    // Reset các bộ lọc về trạng thái ban đầu
    setLocalFilters({ search: '' })

    // Hiển thị toast thông báo thành công
    toast.success('Đã tải lại dữ liệu thành công!')
  }, [queryClient])

  // Hiển thị loading state
  if (isLoading) {
    return (
      <div className="p-5 flex justify-center items-center h-64">
        <div className="text-center">
          <div className="mb-2">Đang tải dữ liệu...</div>
        </div>
      </div>
    )
  }

  // Hiển thị error state
  if (error) {
    return (
      <div className="p-5 flex justify-center items-center h-64">
        <div className="text-center text-red-500">
          <div className="mb-2">Có lỗi xảy ra khi tải dữ liệu</div>
          <div className="text-sm">{error.message}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex gap-x-4">
          <TableFilters
            filters={filterConfigs}
            values={localFilters}
            onChange={(key, value) => {
              if (key === 'search') {
                handleSearch(value as string)
              }
            }}
            onReset={handleResetFilters}
          />
          {/* Hiển thị tổng số biển số đen được tìm thấy */}
          <div className="bg-[#0c68e921] rounded-md px-3 py-1 text-[#0c68e9] text-sm font-bold">
            <p>
              Tổng số biển số đen tìm thấy{' '}
              <span className="text-lg text-[#063ba7]">{totalCount}</span>
            </p>
          </div>
        </div>
        <div className="flex gap-x-2">
          <div className="pr-6 border-r">
            <Button
              variant="outline"
              className="cursor-pointer font-bold text-sm"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <RefreshCcw className="size-4" />
              Tải lại
            </Button>
          </div>
          <Button
            onClick={handleOpenCreateModal}
            className="cursor-pointer font-bold text-sm"
          >
            <Plus className="size-4" />
            Thêm mới
          </Button>
        </div>
      </div>

      <DataTable<VehicleWhiteBlackListItem>
        data={tableData}
        columns={columns}
        emptyMessage="Không có dữ liệu phương tiện bị cấm"
        enableSelection={false}
        heightContent="h-[calc(100vh-140px)]"
        // Pagination props
        pagination={{
          current: currentPage,
          total: totalCount,
          pageSize,
          onPageChange: goToPage,
          onPageSizeChange: setPageSize,
          showSizeChanger: true, // Hiển thị dropdown chọn số lượng item trên mỗi trang
        }}
      />

      {/* Create Modal */}
      <CreateBlacklistedVehicleModal
        isOpen={createModalOpen}
        onClose={handleCloseCreateModal}
      />

      {/* Update Modal */}
      <UpdateBlacklistedVehicleModal
        vehicle={selectedVehicle}
        isOpen={updateModalOpen}
        onClose={handleCloseUpdateModal}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        vehicle={vehicleToDelete}
        isOpen={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  )
})

export default VehicleWhiteBlackListPage
