import * as React from 'react'
import {
  Edit,
  FileSpreadsheet,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import IdentityClassificationFormDialog from './IdentityClassificationFormDialog'
import ConfirmDeleteDialog, { ConfirmLockDialog } from './ConfirmDeleteDialog'
import { useIdentityPageLogic } from './useIdentityPageLogic'
import { createIdentityPageColumns } from './IdentityPageColumns'
import { createFilterConfigs } from './IdentityPageFilters'
import type { IdentityClassification } from '@/hooks/useIdentityClassifications'
import { DataTable } from '@/components/table/DataTable'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { IdentityGroupMultiSelect } from '@/components/ui/identity-group-multi-select'
import {
  exportableIdentityClassificationService,
  useUniversalExport,
} from '@/hooks/useUniversalExport'

export default function IdentityPage() {
  const {
    // State
    openForm,
    editingItemId,
    openDelete,
    activeTab,
    filters,
    currentPage,
    pageSize,
    setPageSize,
    isLoading,

    // Data
    classifications,
    totalCount,
    groupOptions,
    identityGroups,

    // Handlers
    handleTabChange,
    handleFilterChange,
    handleFilterReset,
    handleRefresh,
    handleDelete,
    handleEdit,
    handleDeleteClick,
    handleCreateNew,
    handleFormClose,
    handleDeleteClose,
    handleToggleStatus,
    setCurrentPage,
    // setEditingItemId,

    // Mutations
    deleteMutation,
    toggleStatusMutation,
    checkVehiclesMutation,
  } = useIdentityPageLogic()

  // State cho confirm lock modal
  const [openLock, setOpenLock] = React.useState(false)
  const [lockingItem, setLockingItem] =
    React.useState<IdentityClassification | null>(null)

  // Handler để mở modal lock
  const handleLockClick = React.useCallback((item: IdentityClassification) => {
    setLockingItem(item)
    setOpenLock(true)
  }, [])

  // Handler để xác nhận lock/unlock
  const handleLockConfirm = React.useCallback(async () => {
    if (lockingItem) {
      await handleToggleStatus(lockingItem)
      setOpenLock(false)
      setLockingItem(null)
    }
  }, [lockingItem, handleToggleStatus])

  // Handler để đóng modal lock
  const handleLockClose = React.useCallback((open: boolean) => {
    setOpenLock(open)
    if (!open) {
      setLockingItem(null)
    }
  }, [])

  // Export hook
  const { exportIdentityClassificationData } = useUniversalExport()

  // Handler riêng cho identity group multi-select
  const handleIdentityGroupChange = React.useCallback(
    (values: Array<string>) => {
      handleFilterChange('collectionId', values.join(','))
    },
    [handleFilterChange],
  )

  // Options cho IdentityGroupMultiSelect
  const identityGroupOptions = React.useMemo(
    () =>
      identityGroups.map((group) => ({
        id: group.id,
        name: group.name,
        vehicleTypeLabel:
          group.vehicleType === 0
            ? 'Ô tô'
            : group.vehicleType === 1
              ? 'Xe máy'
              : 'Xe đạp',
        type: group.type || 'DAILY',
      })),
    [identityGroups],
  )

  // Đếm số lượng bộ lọc đang áp dụng
  const activeFiltersCount = React.useMemo(() => {
    let count = 0

    // Đếm search filter
    if (filters.search && filters.search.trim() !== '') {
      count++
    }

    // Đếm single-select filters
    const singleSelectKeys = ['status', 'type']
    singleSelectKeys.forEach((key) => {
      if (filters[key] && filters[key] !== '') {
        count++
      }
    })

    // Đếm multi-select filter (collectionId)
    if (
      filters.collectionId &&
      filters.collectionId.split(',').filter(Boolean).length > 0
    ) {
      count++
    }

    return count
  }, [filters])

  // Memoized configs
  const filterConfigs = createFilterConfigs(groupOptions)
  const columns = React.useMemo(
    () =>
      createIdentityPageColumns({
        currentPage,
        pageSize,
        onEdit: handleEdit,
        // onDelete: handleDeleteClick,
        // onToggleStatus: handleLockClick, // Thay đổi để mở modal thay vì gọi trực tiếp API
      }),
    [currentPage, pageSize, handleEdit, handleDeleteClick, handleLockClick],
  )

  // Export handler
  const handleExport = React.useCallback(async () => {
    try {
      const reportInfo = {
        title: 'Báo cáo định danh',
        exportedAt: new Date().toISOString(),
      }

      const result = await exportIdentityClassificationData({
        service: exportableIdentityClassificationService,
        columns,
        baseName: 'Danh sách định danh',
        filters: {
          tab: activeTab,
          ...filters,
        },
        reportInfo,
      })

      if (result.success) {
        toast.success(`Xuất thành công ${result.rowCount} bản ghi định danh`)
      } else {
        toast.error(`Lỗi khi xuất dữ liệu định danh`)
      }
    } catch (error) {
      console.error('Export error:', error)
      toast.error('❌ Có lỗi xảy ra khi xuất Excel')
    }
  }, [filters, activeTab, exportIdentityClassificationData, columns])

  const getRowActions = (item: any) => {
    return [
      {
        label: 'Xem chi tiết',
        icon: <Edit className="size-4" />,
        variant: 'ghost',
        size: 'icon',
        onClick: () => {
          handleEdit(item)
        },
      },
      {
        label: 'Xóa',
        icon: <Trash2 />,
        variant: 'ghost',
        size: 'icon',
        onClick: () => {
          handleDeleteClick(item.id)
        },
      },
      {
        label: 'Khóa',
        icon: <Lock />,
        variant: 'ghost',
        size: 'icon',
        onClick: () => {
          handleLockClick(item)
        },
      },
    ]
  }

  return (
    <div className="p-4 space-y-4">
      {/* Tabs */}
      <div className="flex items-center justify-between">
        <Tabs
          value={activeTab}
          onValueChange={(value) => handleTabChange(value as typeof activeTab)}
        >
          <TabsList className="grid grid-cols-3">
            <TabsTrigger value="all" className="cursor-pointer rounded-md">
              Tất cả
            </TabsTrigger>
            <TabsTrigger value="assigned" className="cursor-pointer rounded-md">
              Đã gán phương tiện
            </TabsTrigger>
            <TabsTrigger
              value="unassigned"
              className="cursor-pointer rounded-md"
            >
              Chưa gán phương tiện
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex gap-x-3">
          <div className="border-r flex pr-6 gap-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleFilterReset}
              className="cursor-pointer relative font-bold text-sm"
            >
              <Trash2 className="size-4" />
              Xóa bỏ lọc
              {/* Badge hiển thị số lượng bộ lọc đang áp dụng */}
              {activeFiltersCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#53c41a] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                  {activeFiltersCount}
                </span>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="cursor-pointer font-bold text-sm"
            >
              <RefreshCw className="size-4" />
              Tải lại
            </Button>
            <Button
              onClick={handleExport}
              variant="outline"
              size="sm"
              className="cursor-pointer font-bold text-sm"
            >
              <FileSpreadsheet className="size-4" />
              Xuất Excel
            </Button>
          </div>
          <Button
            onClick={handleCreateNew}
            size="sm"
            className="cursor-pointer font-bold text-sm"
          >
            <Plus className="size-4" />
            Thêm mới
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {/* Search Input */}
        <div className="w-1/4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Mã | Tên | Ghi chú"
              value={filters.search || ''}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                handleFilterChange('search', e.target.value)
              }
              className="pl-10"
            />
          </div>
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-3 w-3/4">
          {filterConfigs
            .filter((f) => f.key !== 'search' && f.key !== 'collectionId')
            .map((filter) => (
              <div key={filter.key} className="w-full">
                <Select
                  value={
                    filters[filter.key] === '' ? undefined : filters[filter.key]
                  }
                  onValueChange={(value) =>
                    handleFilterChange(filter.key, value)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={filter.placeholder} />
                  </SelectTrigger>
                  <SelectContent>
                    {filter.options
                      ?.filter((opt) => opt.value !== '') // Lọc ra những option có value rỗng
                      .map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            ))}

          {/* Identity Group Multi-Select */}
          <div className="w-full">
            <IdentityGroupMultiSelect
              options={identityGroupOptions}
              selectedValues={
                filters.collectionId
                  ? filters.collectionId.split(',').filter(Boolean)
                  : []
              }
              onSelectionChange={handleIdentityGroupChange}
              placeholder="Chọn nhóm định danh..."
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Count display */}
      {/* <div className="flex w-fit items-center px-3 py-1 rounded-md bg-blue-50 text-blue-700 gap-x-2">
        <p className="text-sm font-semibold">Tổng số định danh tìm thấy </p>
        <p className="font-semibold text-xl">{totalCount}</p>
      </div> */}

      {/* Data Table */}
      <DataTable
        data={classifications as unknown as Array<Record<string, unknown>>}
        columns={columns as unknown as Array<any>}
        isLoading={isLoading}
        emptyMessage="Không có định danh nào"
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: totalCount,
          onPageChange: setCurrentPage,
          showSizeChanger: true,
          pageSizeOptions: [10, 20, 50, 100],
          onPageSizeChange: (size: number) => setPageSize(size),
        }}
        heightTable="h-[calc(100vh-220px)]"
        rowActions={getRowActions as any}
      />

      {/* Form Dialog */}
      {openForm && (
        <IdentityClassificationFormDialog
          open={openForm}
          onOpenChange={handleFormClose}
          editingId={editingItemId}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDeleteDialog
        open={openDelete}
        onOpenChange={handleDeleteClose}
        onConfirm={handleDelete}
        loading={deleteMutation.isPending || checkVehiclesMutation.isPending}
      />

      {/* Lock Confirmation Dialog */}
      <ConfirmLockDialog
        open={openLock}
        onOpenChange={handleLockClose}
        onConfirm={handleLockConfirm}
        loading={toggleStatusMutation.isPending}
        isLocking={lockingItem?.status === 1}
        identityName={lockingItem?.name || ''}
      />
    </div>
  )
}
