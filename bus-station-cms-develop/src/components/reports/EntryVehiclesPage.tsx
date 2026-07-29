import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { FileSpreadsheet, RefreshCw, Trash2 } from 'lucide-react'
import { VehicleDetailModal } from './VehicleDetailModal'
import { ParkingStatsCards } from './ParkingStatsCards'
import { EntryVehiclesFilterForm } from './EntryVehiclesFilterForm'
import { ExitVehicleModal } from './ExitVehicleModal'
import {
  createEntryVehiclesColumns,
  createParkingVehiclesColumns,
} from './EntryVehiclesColumns'
import DeleteEntryDialog from './DeleteEntryDialog'
import type { ParkingStatistics, VehicleTypeFilter } from './ParkingStatsCards'
import type { EntryTableRecord } from './EntryVehiclesColumns'
import type { Entry } from '@/lib/parking-service/types/entry-exit.types'
import type { EntryVehicleFilters } from '@/hooks/useEntryVehicles'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DataTable } from '@/components/table/DataTable'
import {
  useDeleteEntry,
  useEntryVehicles,
  useParkingVehicles,
} from '@/hooks/useEntryVehicles'
import { useDebounce } from '@/hooks/useDebounce'
import { VehicleType } from '@/types/enums'
import { createDefaultDateRange } from '@/utils/dateHelpers'
import {
  exportableEntryExitService,
  useUniversalExport,
} from '@/hooks/useUniversalExport'

// Component chính - trang Xe vào bãi
export function EntryVehiclesPage() {
  // Sử dụng exportableEntryExitService từ useUniversalExport

  // Hook export tổng quát
  const { exportEntryExitData } = useUniversalExport()
  const [baseFilters, setBaseFilters] = useState<EntryVehicleFilters>(() => {
    const defaultDateRange = createDefaultDateRange()
    return {
      pageIndex: 0,
      pageSize: 10,
      ...defaultDateRange,
    }
  })
  const [activeTab, setActiveTab] = useState<'parking' | 'entry'>('parking')
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [entryToDelete, setEntryToDelete] = useState<Entry | null>(null)
  const [exitModalOpen, setExitModalOpen] = useState(false)
  const [entryToExit, setEntryToExit] = useState<Entry | null>(null)

  // Debounce keyword filter để tránh gọi API quá nhiều lần
  const debouncedKeyword = useDebounce(baseFilters.keyword, 500)

  // Tạo debounced filters
  const debouncedFilters = useMemo(
    () => ({
      ...baseFilters,
      keyword: debouncedKeyword,
    }),
    [baseFilters, debouncedKeyword],
  )

  // Reset page khi keyword thay đổi
  useEffect(() => {
    if (debouncedKeyword !== baseFilters.keyword) {
      setBaseFilters((prev) => ({ ...prev, pageIndex: 0 }))
    }
  }, [debouncedKeyword, baseFilters.keyword])

  // Fetch data sử dụng hooks với filters tương ứng
  const {
    data: parkingData,
    isLoading: parkingLoading,
    refetch: refetchParking,
  } = useParkingVehicles(debouncedFilters)

  const {
    data: entryData,
    isLoading: entryLoading,
    refetch: refetchEntry,
  } = useEntryVehicles(debouncedFilters)

  // Đã có parkingData và entryData với additionalData chứa stats

  // Xử lý xem chi tiết xe
  const handleViewDetail = useCallback((vehicle: Entry) => {
    setSelectedEntryId(vehicle.id || null)
    setDetailModalOpen(true)
  }, [])

  // Xử lý xóa entry - MOVE THIS UP
  const handleDeleteEntry = useCallback((vehicle: Entry) => {
    setEntryToDelete(vehicle)
    setDeleteDialogOpen(true)
  }, [])

  // Xử lý ghi vé ra
  const handleCreateExit = useCallback((vehicle: Entry) => {
    setEntryToExit(vehicle)
    setExitModalOpen(true)
  }, [])

  // Xử lý filter theo loại xe
  const handleVehicleTypeFilter = useCallback((filter: VehicleTypeFilter) => {
    setBaseFilters((prev) => ({
      ...prev,
      vehicleType: filter.queryValue,
      pageIndex: 0, // Reset về trang đầu
    }))
  }, [])

  // Memoized columns cho hiệu suất tốt hơn
  const parkingVehiclesColumns = useMemo(
    () =>
      createParkingVehiclesColumns(
        handleViewDetail,
        handleDeleteEntry,
        handleCreateExit,
        (baseFilters.pageIndex || 0) + 1,
        baseFilters.pageSize || 10,
      ),
    [
      handleViewDetail,
      handleDeleteEntry,
      handleCreateExit,
      baseFilters.pageIndex,
      baseFilters.pageSize,
    ],
  )
  const entryVehiclesColumns = useMemo(
    () =>
      createEntryVehiclesColumns(
        handleViewDetail,
        (baseFilters.pageIndex || 0) + 1,
        baseFilters.pageSize || 10,
      ),
    [handleViewDetail, baseFilters.pageIndex, baseFilters.pageSize],
  )

  // Helper function để lấy count theo vehicleType từ additionalData
  const getCountByVehicleType = useCallback(
    (data: any, vehicleType: string) => {
      const summary = data?.additionalData?.summary || []
      const vehicleTypeNum = parseInt(vehicleType)
      const found = summary.find(
        (item: any) => item.vehicleType === vehicleTypeNum,
      )
      return found?.count || 0
    },
    [],
  )

  // Tính toán stats từ additionalData
  const stats = useMemo((): ParkingStatistics => {
    const totalParking = parkingData?.total || 0
    const totalEntry = entryData?.total || 0
    const currentInside = totalParking // Xe đang gửi = xe hiện tại trong bãi

    // Chọn data source theo tab active
    const currentData = activeTab === 'parking' ? parkingData : entryData

    return {
      totalParking: totalParking,
      totalEntry: totalEntry,
      totalExit: 0, // Sẽ lấy từ Exit API sau
      currentInside: currentInside,
      // Stats cho từng loại xe từ additionalData
      carCount: getCountByVehicleType(currentData, VehicleType.CAR),
      motorbikeCount: getCountByVehicleType(currentData, VehicleType.MOTORBIKE),
      bicycleCount: getCountByVehicleType(currentData, VehicleType.BICYCLE),
    }
  }, [parkingData, entryData, activeTab, getCountByVehicleType])

  // Xử lý thay đổi filters - cập nhật baseFilters
  const handleFiltersChange = useCallback((newFilters: EntryVehicleFilters) => {
    setBaseFilters(newFilters)
  }, [])

  // Xử lý reset filter
  const handleResetFilters = useCallback(() => {
    const defaultDateRange = createDefaultDateRange()
    setBaseFilters({
      pageIndex: 0,
      pageSize: 10,
      ...defaultDateRange,
    })
  }, [])

  // Xử lý reload
  const handleReload = useCallback(() => {
    refetchParking()
    refetchEntry()
  }, [refetchParking, refetchEntry])

  // Xử lý export Excel sử dụng hook mới
  const handleExportExcel = useCallback(async () => {
    try {
      // Hiển thị toast đang xuất file
      toast.info('Đang xuất file excel...', {
        description: 'Vui lòng chờ trong giây lát',
      })

      // Lấy columns và baseName theo tab hiện tại
      const columns =
        activeTab === 'parking' ? parkingVehiclesColumns : entryVehiclesColumns
      const baseName = activeTab === 'parking' ? 'Xe đang gửi' : 'Xe vào bãi'
      const serviceType = activeTab === 'parking' ? 'parking' : 'entry'

      // Tạo title cho báo cáo
      const title = activeTab === 'parking' ? 'Xe đang gửi' : 'Xe vào bãi'

      // Tạo reportInfo với title và date range
      const reportInfo = {
        title,
        dateRange: {
          fromDate: baseFilters.fromDate,
          toDate: baseFilters.toDate,
        },
        exportedAt: new Date().toISOString(),
      }

      // Gọi export với hook
      const result = await exportEntryExitData({
        service: exportableEntryExitService,
        columns,
        baseName,
        filters: baseFilters,
        serviceType,
        reportInfo,
      })

      if (result.success) {
        toast.success('Đã xuất thành công', {
          description: `File excel đã được tải xuống với ${result.rowCount} dòng dữ liệu`,
        })
      } else {
        toast.error('Export Excel thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    } catch (error) {
      console.error('Export Excel error:', error)
      toast.error('Có lỗi xảy ra khi xuất Excel', {
        description: 'Vui lòng thử lại sau',
      })
    }
  }, [
    activeTab,
    parkingVehiclesColumns,
    entryVehiclesColumns,
    baseFilters,
    exportEntryExitData,
  ])

  // Thêm handler để xử lý thay đổi kích thước trang
  const handlePageSizeChange = useCallback((newSize: number) => {
    setBaseFilters((prev) => ({
      ...prev,
      pageSize: newSize,
      pageIndex: 0, // Reset về trang đầu khi thay đổi kích thước
    }))
  }, [])

  // Tính số bộ lọc đang được áp dụng
  const getActiveFiltersCount = useCallback((filters: EntryVehicleFilters) => {
    let count = 0

    // Đếm các filter khác giá trị mặc định
    if (filters.keyword && filters.keyword.trim()) count++
    if (filters.deviceId) count++
    if (filters.createdBy && filters.createdBy.trim()) count++
    if (filters.customerGroupIds && filters.customerGroupIds.length > 0) count++
    if (filters.accessKeyCollectionId) count++
    if (filters.vehicleType) count++
    if (filters.hasPrepaid) count++

    // Khoảng thời gian (từ ngày và đến ngày tính là 1 filter) - giống ExitVehiclesPage
    if (filters.fromDate || filters.toDate) {
      count++
    }

    return count
  }, [])

  // Tính số filter đang active
  const activeFiltersCount = useMemo(
    () => getActiveFiltersCount(baseFilters),
    [baseFilters, getActiveFiltersCount],
  )

  const deleteEntryMutation = useDeleteEntry()

  // Xác nhận xóa entry
  const handleConfirmDelete = useCallback(async () => {
    if (!entryToDelete?.id) return

    try {
      await deleteEntryMutation.mutateAsync(entryToDelete.id)
      toast.success('Xóa xe thành công!', {
        description: `Đã xóa xe biển số ${entryToDelete.plateNumber}`,
      })
      setDeleteDialogOpen(false)
      setEntryToDelete(null)
    } catch (error: any) {
      toast.error('Xóa xe thất bại', {
        description: error?.message || 'Vui lòng thử lại sau',
      })
    }
  }, [entryToDelete, deleteEntryMutation])

  return (
    <div className="flex flex-col p-4 gap-y-4 h-full">
      {/* Statistics Cards */}
      {parkingLoading || entryLoading ? (
        <div className="text-center py-4">Đang tải thống kê...</div>
      ) : (
        <ParkingStatsCards
          stats={stats}
          activeTab={activeTab}
          onVehicleTypeFilter={handleVehicleTypeFilter}
        />
      )}

      {/* Tabs với Action Buttons */}
      <div className="flex items-center justify-between">
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as 'parking' | 'entry')}
        >
          <TabsList className="grid w-fit grid-cols-2">
            <TabsTrigger value="parking" className="cursor-pointer rounded-md">
              Xe đang gửi
            </TabsTrigger>
            <TabsTrigger value="entry" className="cursor-pointer rounded-md">
              Xe vào bãi
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Action buttons */}
        <div className="flex gap-2">
          {/* Button xóa bộ lọc với badge số filter */}
          <Button
            variant="outline"
            onClick={handleResetFilters}
            size="sm"
            className="relative font-bold text-sm cursor-pointer"
            disabled={activeFiltersCount === 0}
          >
            <Trash2 className="h-4 w-4" />
            Xóa bộ lọc
            {activeFiltersCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#53c41a] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                {activeFiltersCount}
              </span>
            )}
          </Button>
          <Button
            variant="outline"
            onClick={handleReload}
            size="sm"
            className="cursor-pointer font-bold text-sm"
          >
            <RefreshCw className="h-4 w-4" />
            Tải lại
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportExcel}
            className="cursor-pointer font-bold text-sm"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Xuất excel
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as 'parking' | 'entry')}
          className="h-full"
        >
          {/* Tab Xe vào bãi */}
          <TabsContent value="entry" className="flex flex-col space-y-2 h-full">
            {/* Filter Form */}
            <EntryVehiclesFilterForm
              filters={baseFilters}
              onFiltersChange={handleFiltersChange}
            />

            {/* Data Table cho xe vào bãi */}
            <DataTable
              data={(entryData?.data ?? []) as Array<EntryTableRecord>}
              columns={entryVehiclesColumns}
              isLoading={entryLoading}
              emptyMessage="Không có dữ liệu xe vào bãi"
              getRowId={(row) =>
                row.id || `entry-${row.plateNumber}-${row.deviceId}`
              }
              heightContent="h-[calc(100vh-440px)]"
              pagination={{
                current: baseFilters.pageIndex || 0,
                total: entryData?.total || 0,
                pageSize: baseFilters.pageSize || 10,
                onPageChange: (page) =>
                  setBaseFilters((prev) => ({ ...prev, pageIndex: page })),
                showSizeChanger: true,
                pageSizeOptions: [10, 20, 50, 100],
                onPageSizeChange: handlePageSizeChange,
              }}
            />
          </TabsContent>

          {/* Tab Xe đang gửi */}
          <TabsContent
            value="parking"
            className="flex flex-col space-y-4 h-full"
          >
            {/* Filter Form */}
            <EntryVehiclesFilterForm
              filters={baseFilters}
              onFiltersChange={handleFiltersChange}
            />

            {/* Data Table cho xe đang gửi */}
            <DataTable
              data={(parkingData?.data ?? []) as Array<EntryTableRecord>}
              columns={parkingVehiclesColumns}
              isLoading={parkingLoading}
              emptyMessage="Không có dữ liệu xe đang gửi"
              getRowId={(row) =>
                row.id || `parking-${row.plateNumber}-${row.deviceId}`
              }
              heightContent="h-[calc(100vh-450px)]"
              pagination={{
                current: baseFilters.pageIndex || 0,
                total: parkingData?.total || 0,
                pageSize: baseFilters.pageSize || 10,
                onPageChange: (page) =>
                  setBaseFilters((prev) => ({ ...prev, pageIndex: page })),
                showSizeChanger: true,
                pageSizeOptions: [10, 20, 50, 100],
                onPageSizeChange: handlePageSizeChange,
              }}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Modal chi tiết xe */}
      <VehicleDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        entryId={selectedEntryId}
      />

      {/* Modal ghi vé ra */}
      <ExitVehicleModal
        open={exitModalOpen}
        onOpenChange={setExitModalOpen}
        entry={entryToExit}
        onSuccess={() => {
          // Refetch data sau khi ghi vé ra thành công
          refetchParking()
          refetchEntry()
        }}
      />

      {/* Delete Entry Dialog */}
      <DeleteEntryDialog
        isOpen={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false)
          setEntryToDelete(null)
        }}
        entry={entryToDelete}
        onConfirm={handleConfirmDelete}
        isLoading={deleteEntryMutation.isPending}
      />
    </div>
  )
}

export default EntryVehiclesPage
