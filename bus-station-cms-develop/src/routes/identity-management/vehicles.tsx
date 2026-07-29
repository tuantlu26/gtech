import { createFileRoute } from '@tanstack/react-router'
import {
  CalendarPlus,
  CheckCircle,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react'
import * as React from 'react'
import { toast } from 'sonner'
import type {
  Vehicle,
  VehicleFilterForm,
  VehicleTableActions,
} from '@/lib/parking-service/types/vehicle.types'
import { VehicleStatus } from '@/lib/parking-service/types/vehicle.types'
import { DataTable } from '@/components/table'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  VehicleConfirmDeleteDialog,
  VehicleDashboard,
  VehicleFilterFormComponent,
  VehicleFormDialog,
  VehicleRenewalHistoryRow,
  VehicleRenewalModal,
  useVehicleTableColumns,
} from '@/components/vehicles'
import CustomerFormDialog from '@/components/customers/CustomerFormDialog'
import {
  useActivateVehicle,
  useDeactivateVehicle,
  useDeleteVehicle,
  useVehiclesWithFilters,
} from '@/hooks/useParkingVehicles'
import { useVehicleStats } from '@/hooks/useVehicleStats'
import { useDebounce } from '@/hooks/useDebounce'
import {
  exportableVehicleService,
  useUniversalExport,
} from '@/hooks/useUniversalExport'

// Interface cho search params
interface VehiclesSearch {
  customerGroupIds?: Array<string>
}

export const Route = createFileRoute('/identity-management/vehicles')({
  component: VehiclesPage,
  validateSearch: (search: Record<string, unknown>): VehiclesSearch => {
    return {
      customerGroupIds: Array.isArray(search.customerGroupIds)
        ? (search.customerGroupIds as Array<string>)
        : search.customerGroupIds
          ? [search.customerGroupIds as string]
          : undefined,
    }
  },
})

/**
 * Component chính quản lý phương tiện
 */
function VehiclesPage() {
  // Lấy search params từ URL
  const searchParams = Route.useSearch()

  // States
  const [activeTab, setActiveTab] = React.useState('all')
  const [filters, setFilters] = React.useState<VehicleFilterForm>(() => {
    // Khởi tạo filters với search params từ URL
    const initialFilters: VehicleFilterForm = {
      pageIndex: 0,
      pageSize: 10,
    }

    // Nếu có customerGroupIds từ URL, set vào filters
    if (
      searchParams.customerGroupIds &&
      searchParams.customerGroupIds.length > 0
    ) {
      initialFilters.customerGroupIds = searchParams.customerGroupIds
    }

    return initialFilters
  })
  const [openForm, setOpenForm] = React.useState(false)
  const [editingVehicleId, setEditingVehicleId] = React.useState<string>('')
  const [openDelete, setOpenDelete] = React.useState(false)
  const [deletingVehicle, setDeletingVehicle] = React.useState<Vehicle | null>(
    null,
  )
  const [openRenewal, setOpenRenewal] = React.useState(false)
  const [selectedVehicles, setSelectedVehicles] = React.useState<
    Array<Vehicle>
  >([])
  const [openCustomerForm, setOpenCustomerForm] = React.useState(false)
  const [editingCustomerId, setEditingCustomerId] = React.useState<string>('')

  // Debounce keyword filter để tránh gọi API quá nhiều lần
  const debouncedKeyword = useDebounce(filters.keyword, 500)

  // Tạo filters với debounced keyword - sử dụng useMemo để tránh tạo object mới liên tục
  const debouncedFilters = React.useMemo(() => {
    return {
      ...filters,
      keyword: debouncedKeyword,
    }
  }, [
    filters.pageIndex,
    filters.pageSize,
    filters.status,
    filters.vehicleType,
    filters.collectionId,
    filters.customerGroupIds,
    filters.activateFrom,
    filters.activateTo,
    filters.expiryFrom,
    filters.expiryTo,
    filters.updatedFrom,
    filters.updatedTo,
    debouncedKeyword,
  ])

  // Reset page khi keyword thay đổi
  React.useEffect(() => {
    if (debouncedKeyword !== filters.keyword) {
      setFilters((prev) => ({ ...prev, pageIndex: 0 }))
    }
  }, [debouncedKeyword, filters.keyword])

  // API call duy nhất dựa trên tab active - sử dụng useMemo để tránh tạo object mới liên tục
  const currentFilters = React.useMemo(() => {
    switch (activeTab) {
      case 'locked':
        return { ...debouncedFilters, status: VehicleStatus.LOCKED }
      case 'in-use':
        return { ...debouncedFilters, status: VehicleStatus.IN_USE }
      default:
        return debouncedFilters
    }
  }, [activeTab, debouncedFilters])

  const {
    data: currentVehiclesData,
    isLoading: isCurrentLoading,
    refetch,
  } = useVehiclesWithFilters(currentFilters)

  // Hook export Excel
  const { exportVehicleData } = useUniversalExport()

  // Mutations
  const deleteMutation = useDeleteVehicle()
  const activateMutation = useActivateVehicle()
  const deactivateMutation = useDeactivateVehicle()

  // Thêm API call cho vehicle stats
  const { data: vehicleStats } = useVehicleStats()

  // Lấy data theo tab hiện tại - sử dụng data từ hook duy nhất
  const currentData = React.useMemo(() => {
    return {
      data: currentVehiclesData?.data || [],
      totalCount: currentVehiclesData?.totalCount || 0,
    }
  }, [currentVehiclesData])

  // Loading state - sử dụng loading từ hook duy nhất
  const isLoading = isCurrentLoading

  // Table actions cho columns
  const tableActions: VehicleTableActions = React.useMemo(
    () => ({
      onEdit: (vehicle: Vehicle) => {
        setEditingVehicleId(vehicle.id)
        setOpenForm(true)
      },
      onDelete: (vehicle: Vehicle) => {
        setDeletingVehicle(vehicle)
        setOpenDelete(true)
      },
      onActivate: (vehicleId: string) => {
        activateMutation.mutate(vehicleId)
      },
      onDeactivate: (vehicleId: string) => {
        deactivateMutation.mutate(vehicleId)
      },
      onCustomerClick: (customerId: string) => {
        setEditingCustomerId(customerId)
        setOpenCustomerForm(true)
      },
      isActivating: activateMutation.isPending,
      isDeactivating: deactivateMutation.isPending,
    }),
    [activateMutation, deactivateMutation],
  )

  // Bulk actions
  const bulkActions = React.useMemo(() => {
    const actions: Array<{
      label: string
      icon: React.ReactNode
      variant?: 'default' | 'destructive' | 'outline' | 'secondary'
      onClick: (selectedItems: Array<Vehicle>) => void | Promise<void>
      disabled?: boolean
      loading?: boolean
      confirmation?: {
        title: string
        description: string
        confirmText?: string
        cancelText?: string
      }
    }> = []

    // Kiểm tra xem có vehicle nào có thể activate không (status = 0)
    const canActivate = selectedVehicles.some((vehicle) => vehicle.status === 0)
    // Kiểm tra xem có vehicle nào có thể deactivate không (status = 1)
    const canDeactivate = selectedVehicles.some(
      (vehicle) => vehicle.status === 1,
    )

    if (canActivate) {
      actions.push({
        label: 'Kích hoạt',
        icon: <CheckCircle className="h-4 w-4" />,
        variant: 'default',
        onClick: async (selectedItems: Array<Vehicle>) => {
          const vehiclesToActivate = selectedItems.filter((v) => v.status === 0)
          for (const vehicle of vehiclesToActivate) {
            await activateMutation.mutateAsync(vehicle.id)
          }
        },
        loading: activateMutation.isPending,
        confirmation: {
          title: 'Xác nhận kích hoạt',
          description: `Bạn có chắc chắn muốn kích hoạt ${selectedVehicles.filter((v) => v.status === 0).length} phương tiện đã chọn?`,
          confirmText: 'Kích hoạt',
          cancelText: 'Hủy',
        },
      })
    }

    if (canDeactivate) {
      actions.push({
        label: 'Vô hiệu hóa',
        icon: <XCircle className="h-4 w-4" />,
        variant: 'destructive',
        onClick: async (selectedItems: Array<Vehicle>) => {
          const vehiclesToDeactivate = selectedItems.filter(
            (v) => v.status === 1,
          )
          for (const vehicle of vehiclesToDeactivate) {
            await deactivateMutation.mutateAsync(vehicle.id)
          }
        },
        loading: deactivateMutation.isPending,
        confirmation: {
          title: 'Xác nhận vô hiệu hóa',
          description: `Bạn có chắc chắn muốn vô hiệu hóa ${selectedVehicles.filter((v) => v.status === 1).length} phương tiện đã chọn?`,
          confirmText: 'Vô hiệu hóa',
          cancelText: 'Hủy',
        },
      })
    }

    return actions
  }, [selectedVehicles, activateMutation, deactivateMutation])

  // Columns definition với actions
  const columns = useVehicleTableColumns(
    tableActions,
    (filters?.pageIndex || 0) + 1,
    filters?.pageSize || 10,
  )

  // Handler để clear filters (giữ nguyên logic cũ)
  const handleClearFilters = React.useCallback(() => {
    setFilters({
      pageIndex: 0,
      pageSize: 10, // Use fixed value instead of filters.pageSize
    })
  }, []) // Remove filters.pageSize dependency

  // Handler cho selection change
  const handleSelectionChange = React.useCallback(
    (selectedItems: Array<Vehicle>) => {
      setSelectedVehicles(selectedItems)
    },
    [],
  )

  // Handlers

  const handleDelete = React.useCallback(async () => {
    if (deletingVehicle) {
      await deleteMutation.mutateAsync(deletingVehicle.id)
      setOpenDelete(false)
      setDeletingVehicle(null)
    }
  }, [deletingVehicle, deleteMutation])

  // Handler tải lại dữ liệu với toast notification
  const handleRefresh = React.useCallback(async () => {
    try {
      await refetch()
      toast.success('Tải lại dữ liệu thành công!', {
        duration: 2000,
      })
    } catch (error) {
      toast.error('Có lỗi xảy ra khi tải lại dữ liệu!', {
        duration: 2000,
      })
    }
  }, [refetch])

  const handleTabChange = React.useCallback((value: string) => {
    setActiveTab(value)
    // Reset filters khi chuyển tab
    setFilters((prev) => ({
      ...prev,
      pageIndex: 0,
    }))
    // Clear selection khi chuyển tab
    setSelectedVehicles([])
  }, [])

  const handleFiltersChange = React.useCallback(
    (newFilters: VehicleFilterForm) => {
      setFilters(newFilters)
    },
    [],
  )

  // Xử lý export Excel - tối ưu để tránh infinite render
  const handleExportExcel = React.useCallback(async () => {
    try {
      const reportInfo = {
        title: `Báo cáo quản lý phương tiện - ${activeTab === 'all' ? 'Tất cả' : activeTab === 'locked' ? 'Đã khóa' : 'Đang sử dụng'}`,
        dateRange: undefined, // Vehicle không có date range
        exportedAt: new Date().toISOString(),
      }

      await exportVehicleData({
        service: exportableVehicleService,
        columns: columns,
        baseName: 'Danh sách phương tiện',
        filters: {
          status:
            activeTab === 'all'
              ? undefined
              : activeTab === 'locked'
                ? VehicleStatus.LOCKED
                : activeTab === 'in-use'
                  ? VehicleStatus.IN_USE
                  : undefined,
          ...filters,
        },
        reportInfo,
      })
    } catch (error) {
      console.error('Export Excel error:', error)
    }
  }, [
    activeTab,
    filters.keyword,
    filters.collectionId,
    filters.customerGroupIds,
    exportVehicleData,
    columns,
  ])

  // Handlers cho modals
  const handleVehicleFormClose = React.useCallback((v: boolean) => {
    setOpenForm(v)
    if (!v) setEditingVehicleId('')
  }, [])

  const handleDeleteModalClose = React.useCallback((v: boolean) => {
    setOpenDelete(v)
    if (!v) setDeletingVehicle(null)
  }, [])

  const handleCustomerFormClose = React.useCallback((v: boolean) => {
    setOpenCustomerForm(v)
    if (!v) setEditingCustomerId('')
  }, [])

  // Tính toán số lượng filter đang active (bỏ qua pageIndex, pageSize)
  const activeFiltersCount = React.useMemo(() => {
    let count = 0

    // Đếm các filter có giá trị
    if (filters.keyword && filters.keyword.trim() !== '') count++
    if (filters.vehicleType) count++
    if (filters.collectionId) count++
    if (filters.customerGroupIds && filters.customerGroupIds.length > 0) count++
    if (filters.activateFrom) count++
    if (filters.activateTo) count++
    if (filters.expiryFrom) count++
    if (filters.expiryTo) count++

    return count
  }, [
    filters.keyword,
    filters.vehicleType,
    filters.collectionId,
    filters.customerGroupIds,
    filters.activateFrom,
    filters.activateTo,
    filters.expiryFrom,
    filters.expiryTo,
  ])

  return (
    <div className="flex flex-col overflow-y-auto p-4 space-y-6">
      {/* Tìm kiếm theo biển số */}
      {/* <div className="mb-4">
        <VehicleLicensePlateSearch onVehicleFound={handleVehicleFound} />
      </div> */}
      {/* Vehicle Dashboard */}
      {vehicleStats && (
        <VehicleDashboard
          data={vehicleStats}
          onFilterByVehicleType={(vehicleType) => {
            // Filter theo loại phương tiện - giữ nguyên các filter khác
            setFilters((prev) => ({
              ...prev,
              vehicleType: vehicleType,
              pageIndex: 0,
            }))
          }}
          onFilterExpiring={() => {
            // Filter phương tiện sắp hết hạn (dưới 7 ngày) - kết hợp với các filter khác
            const now = new Date()
            const sevenDaysFromNow = new Date(
              now.getTime() + 7 * 24 * 60 * 60 * 1000,
            )
            setFilters((prev) => ({
              ...prev,
              // Set expiry range cho sắp hết hạn
              expiryFrom: now.toISOString(),
              expiryTo: sevenDaysFromNow.toISOString(),
              // Reset page về đầu
              pageIndex: 0,
            }))
          }}
          onFilterExpired={() => {
            // Filter phương tiện đã hết hạn - kết hợp với các filter khác
            const now = new Date()
            setFilters((prev) => ({
              ...prev,
              // Set expiry end date cho đã hết hạn
              expiryTo: now.toISOString(),
              // Clear expiry from để chỉ lọc đã hết hạn
              expiryFrom: undefined,
              // Reset page về đầu
              pageIndex: 0,
            }))
          }}
          onFilterInactive={() => {
            // Filter phương tiện chưa hoạt động (Ngày hoạt động > Hiện tại) - kết hợp với các filter khác
            const now = new Date()
            setFilters((prev) => ({
              ...prev,
              // Set activate from để lọc chưa hoạt động
              activateFrom: now.toISOString(),
              // Clear activate to để chỉ lọc chưa hoạt động
              activateTo: undefined,
              // Reset page về đầu
              pageIndex: 0,
            }))
          }}
        />
      )}

      {/* Tabs để lọc theo trạng thái */}
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="flex flex-col h-full"
      >
        <div className="flex flex-col gap-2 xl:flex-row justify-between">
          <TabsList className="grid grid-cols-3 w-full xl:w-fit">
            <TabsTrigger value="all" className="cursor-pointer rounded-md">
              Tất cả
            </TabsTrigger>
            <TabsTrigger value="locked" className="cursor-pointer rounded-md">
              Đã khóa
            </TabsTrigger>
            <TabsTrigger value="in-use" className="cursor-pointer rounded-md">
              Đang sử dụng
            </TabsTrigger>
          </TabsList>

          {/* Actions */}
          <div className="flex items-center justify-end gap-x-4">
            <div className="flex border-r pr-6 gap-x-2">
              <Button
                variant="outline"
                className="cursor-pointer relative font-bold text-sm"
                onClick={handleClearFilters}
              >
                <Trash2 className="size-4" />
                Xóa bộ lọc
                {/* Badge hiển thị số lượng filter active */}
                {activeFiltersCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#53c41a] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                    {activeFiltersCount}
                  </span>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={handleExportExcel}
                className="cursor-pointer font-bold text-sm"
              >
                <FileSpreadsheet className="size-4" />
                Xuất Excel
              </Button>
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={isLoading}
                className="cursor-pointer font-bold text-sm"
              >
                {isLoading ? (
                  <RefreshCw className="size-4 animate-spin" />
                ) : (
                  <RefreshCw className="size-4" />
                )}
                {isLoading ? 'Đang tải...' : 'Tải lại'}
              </Button>
            </div>
            <div className="flex gap-x-2">
              <Button
                variant="default"
                onClick={() => setOpenRenewal(true)}
                className="bg-[#22c55e] text-white cursor-pointer hover:bg-[#22c55e]/80 font-bold text-sm"
              >
                <CalendarPlus className="size-4" />
                Gia hạn
              </Button>
              <Button
                onClick={() => setOpenForm(true)}
                className="cursor-pointer font-bold text-sm"
              >
                <Plus className="size-4" />
                Thêm mới
              </Button>
            </div>
          </div>
        </div>

        <TabsContent value="all" className="flex flex-col h-full">
          {/* Filter Form */}
          <VehicleFilterFormComponent
            filters={filters}
            onFiltersChange={handleFiltersChange}
          />

          {/* Data Table */}
          <DataTable
            data={currentData.data as unknown as Array<Record<string, unknown>>}
            columns={columns as any}
            isLoading={isLoading}
            emptyMessage="Không có dữ liệu phương tiện"
            enableSelection={true}
            enableExpanding={true}
            bulkActions={bulkActions as any}
            onSelectionChange={handleSelectionChange as any}
            getRowCanExpand={(row) => !!(row as any).id}
            renderSubComponent={(row) => (
              <VehicleRenewalHistoryRow vehicleId={(row as any).id} />
            )}
            pagination={{
              current: (filters.pageIndex || 0) + 1,
              pageSize: filters.pageSize || 10,
              total: currentData.totalCount,
              showSizeChanger: true,
              onPageChange: (page) =>
                setFilters((prev) => ({ ...prev, pageIndex: page - 1 })),
              onPageSizeChange: (pageSize) =>
                setFilters((prev) => ({ ...prev, pageSize, pageIndex: 0 })),
            }}
            heightContent="h-[calc(100vh-430px)]"
          />
        </TabsContent>

        <TabsContent value="locked" className="flex flex-col h-full">
          {/* Form filter cho tab đã khóa */}
          <VehicleFilterFormComponent
            filters={filters}
            onFiltersChange={handleFiltersChange}
          />

          {/* Data Table cho đã khóa */}
          <DataTable
            data={currentData.data as unknown as Array<Record<string, unknown>>}
            columns={columns as any}
            isLoading={isLoading}
            emptyMessage="Không có phương tiện đã khóa"
            enableSelection={true}
            enableExpanding={true}
            bulkActions={bulkActions as any}
            onSelectionChange={handleSelectionChange as any}
            getRowCanExpand={(row) => !!(row as any).id}
            renderSubComponent={(row) => (
              <VehicleRenewalHistoryRow vehicleId={(row as any).id} />
            )}
            pagination={{
              current: (filters.pageIndex || 0) + 1,
              pageSize: filters.pageSize || 10,
              total: currentData.totalCount,
              showSizeChanger: true,
              onPageChange: (page) =>
                setFilters((prev) => ({ ...prev, pageIndex: page - 1 })),
              onPageSizeChange: (pageSize) =>
                setFilters((prev) => ({ ...prev, pageSize, pageIndex: 0 })),
            }}
            heightContent="h-[calc(100vh-200px)]"
          />
        </TabsContent>

        <TabsContent value="in-use" className="flex flex-col h-full">
          {/* Form filter cho tab đang sử dụng */}
          <VehicleFilterFormComponent
            filters={filters}
            onFiltersChange={handleFiltersChange}
          />

          {/* Data Table cho đang sử dụng */}
          <DataTable
            data={currentData.data as unknown as Array<Record<string, unknown>>}
            columns={columns as any}
            isLoading={isLoading}
            emptyMessage="Không có phương tiện đang sử dụng"
            enableSelection={true}
            enableExpanding={true}
            bulkActions={bulkActions as any}
            onSelectionChange={handleSelectionChange as any}
            getRowCanExpand={(row) => !!(row as any).id}
            renderSubComponent={(row) => (
              <VehicleRenewalHistoryRow vehicleId={(row as any).id} />
            )}
            pagination={{
              current: (filters.pageIndex || 0) + 1,
              pageSize: filters.pageSize || 10,
              total: currentData.totalCount,
              showSizeChanger: true,
              onPageChange: (page) =>
                setFilters((prev) => ({ ...prev, pageIndex: page - 1 })),
              onPageSizeChange: (pageSize) =>
                setFilters((prev) => ({ ...prev, pageSize, pageIndex: 0 })),
            }}
            heightContent="h-[calc(100vh-200px)]"
          />
        </TabsContent>
      </Tabs>

      {/* Dialog tạo/sửa */}
      {openForm && (
        <VehicleFormDialog
          open={openForm}
          onOpenChange={handleVehicleFormClose}
          editingId={editingVehicleId}
        />
      )}

      {/* Dialog gia hạn phương tiện */}
      <VehicleRenewalModal open={openRenewal} onOpenChange={setOpenRenewal} />

      {/* Dialog xác nhận xóa */}
      <VehicleConfirmDeleteDialog
        open={openDelete}
        onOpenChange={handleDeleteModalClose}
        onConfirm={handleDelete}
        loading={deleteMutation.isPending}
        vehicleName={deletingVehicle?.name}
      />

      {/* Dialog sửa khách hàng */}
      <CustomerFormDialog
        open={openCustomerForm}
        onOpenChange={handleCustomerFormClose}
        editingId={editingCustomerId}
      />
    </div>
  )
}
