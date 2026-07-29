import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { toast } from 'sonner'
import {
  BadgePercentIcon,
  FileSpreadsheet,
  HandCoins,
  NotepadTextIcon,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import type { Exit } from '@/lib/parking-service/types/entry-exit.types'
import type { ExitVehicleFilters } from '@/hooks/useExitVehicles'
import { useExitVehicles } from '@/hooks/useExitVehicles'
import { requireAuth } from '@/lib/auth-guards'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TypedDataTable } from '@/components/encoding-device/TableWrapper'
import { createExitVehicleColumns } from '@/components/reports/ExitVehicleColumns'
import { ExitVehiclesFilterForm } from '@/components/reports/ExitVehiclesFilterForm'
import { ExitDetailModal } from '@/components/reports/ExitDetailModal'
import { useDebounce } from '@/hooks/useDebounce'
import { createDefaultDateRange } from '@/utils/dateHelpers'
import {
  exportableEntryExitService,
  useUniversalExport,
} from '@/hooks/useUniversalExport'
import { VehicleType, VehicleTypeLabels } from '@/types/enums'
import { IconMoneyBag } from '@/components/ui/icons'

// Interface cho search params
interface ExitVehiclesSearchParams {
  keyword?: string
  vehicleType?: string
  deviceId?: string
  creator?: string
  customerGroupIds?: string
  identityGroup?: string
  feeAmount?: string
  hasVoucherDiscount?: boolean
  isPrepaid?: boolean
  fromDate?: string
  toDate?: string
  pageIndex?: number
  pageSize?: number
}

// Interface cho thống kê xe đã ra
interface ExitStatistics {
  totalExit: number
  totalRevenue: number
  totalDiscount: number
  totalPrepaid: number
  totalOnSite: number
}

// Component hiển thị thống kê xe đã ra
const ExitStatsCards = React.memo(({ stats }: { stats: ExitStatistics }) => {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
      {/* Tổng số sự kiện xe ra */}
      <Card className="flex justify-center">
        <CardContent className="px-4">
          <div className="flex items-center gap-x-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <NotepadTextIcon className="size-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-600">
                Tổng số sự kiện xe ra
              </p>
              <p className="text-xs font-bold text-blue-600">
                {stats.totalExit}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tổng doanh thu (Xe đã ra) */}
      <Card className="flex justify-center">
        <CardContent className="px-4">
          <div className="flex items-center gap-x-2">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <IconMoneyBag color="#e34a09" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-600">
                Tổng doanh thu (Xe đã ra)
              </p>
              <p className="text-xs text-gray-500">
                = Tổng giảm giá + Doanh thu thực
              </p>
              <p className="text-sm font-bold text-yellow-600">
                {stats.totalRevenue.toLocaleString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tổng giảm giá */}
      <Card className="flex justify-center">
        <CardContent className="px-4">
          <div className="flex items-center gap-x-2">
            <div className="p-2 bg-red-100 rounded-lg">
              <BadgePercentIcon className="size-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-600">Tổng giảm giá</p>
              <p className="text-xs font-bold text-red-600">
                {stats.totalDiscount.toLocaleString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Doanh thu thực (Xe đã ra) */}
      <Card className="flex justify-center">
        <CardContent className="px-4">
          <div className="flex items-center gap-x-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <HandCoins className="size-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-600">
                Doanh thu thực (Xe đã ra)
              </p>
              <div className="flex gap-4 mt-1">
                <div className="text-center">
                  <p className="text-sm font-bold text-green-600">
                    {stats.totalPrepaid.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">Trả trước</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-green-600">
                    {stats.totalOnSite.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">Thu tại bãi</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
})

ExitStatsCards.displayName = 'ExitStatsCards'

// Component chính - trang Xe đã ra
function ExitVehiclesPage() {
  // Đọc search params từ URL
  const searchParams = Route.useSearch()

  const [filters, setFilters] = useState<ExitVehicleFilters>(() => {
    const defaultDateRange = createDefaultDateRange()

    // Khởi tạo filters từ search params nếu có, nếu không thì dùng default
    return {
      pageIndex: searchParams.pageIndex || 0,
      pageSize: searchParams.pageSize || 10,
      keyword: searchParams.keyword || '',
      vehicleType: searchParams.vehicleType || '',
      deviceId: searchParams.deviceId || '',
      creator: searchParams.creator || '',
      customerGroupIds: searchParams.customerGroupIds
        ? searchParams.customerGroupIds.split(',')
        : [],
      identityGroup: searchParams.identityGroup || '',
      feeAmount: searchParams.feeAmount || '',
      hasVoucherDiscount: searchParams.hasVoucherDiscount || false,
      isPrepaid: searchParams.isPrepaid || false,
      fromDate: searchParams.fromDate || defaultDateRange.fromDate,
      toDate: searchParams.toDate || defaultDateRange.toDate,
    }
  })

  // State cho modal chi tiết
  const [selectedExitId, setSelectedExitId] = useState<string | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)

  // Debounce keyword filter để tránh gọi API quá nhiều lần
  const debouncedKeyword = useDebounce(filters.keyword, 500)

  // Tạo debounced filters
  const debouncedFilters = useMemo(
    () => ({
      ...filters,
      keyword: debouncedKeyword,
    }),
    [filters, debouncedKeyword],
  )

  // Reset page khi keyword thay đổi
  useEffect(() => {
    if (debouncedKeyword !== filters.keyword) {
      setFilters((prev) => ({ ...prev, pageIndex: 0 }))
    }
  }, [debouncedKeyword, filters.keyword])

  // Sử dụng hook để lấy dữ liệu exit vehicles từ API
  const {
    data: exitData,
    isLoading,
    error,
    refetch,
  } = useExitVehicles(debouncedFilters)

  // Hook export Excel
  const { exportEntryExitData } = useUniversalExport()

  // Mock statistics data - trong thực tế sẽ lấy từ API
  const stats: ExitStatistics = useMemo(
    () => ({
      totalExit: exitData?.total || 0,
      totalRevenue: exitData?.additionalData?.totalAmount || 0,
      totalDiscount: exitData?.additionalData?.totalDiscountAmount || 0,
      totalPrepaid: exitData?.additionalData?.totalPrepaid || 0,
      totalOnSite:
        (exitData?.additionalData?.totalAmount || 0) -
        (exitData?.additionalData?.totalPrepaid || 0),
    }),
    [exitData],
  )

  // Xử lý reset filter
  const handleResetFilters = useCallback(() => {
    const defaultDateRange = createDefaultDateRange()
    setFilters({
      pageIndex: 0,
      pageSize: 10,
      ...defaultDateRange,
    })
  }, [])

  // Xử lý reload
  const handleReload = useCallback(() => {
    refetch()
  }, [])

  // Xử lý thay đổi trang
  const handlePageChange = useCallback((page: number) => {
    setFilters((prev) => ({
      ...prev,
      pageIndex: page - 1, // API sử dụng 0-based index
    }))
  }, [])

  const handleShowSizeChange = useCallback((_current: number, size: number) => {
    setFilters((prev) => ({
      ...prev,
      pageIndex: 0, // Reset về trang đầu khi thay đổi page size
      pageSize: size,
    }))
  }, [])

  // Xử lý xem chi tiết xe đã ra
  const handleViewDetail = useCallback((exit: Exit) => {
    setSelectedExitId(exit.id)
    setDetailModalOpen(true)
  }, [])

  // Tạo columns với handlers
  const exitColumns = useMemo(
    () =>
      createExitVehicleColumns({
        currentPage: (filters.pageIndex || 0) + 1,
        pageSize: filters.pageSize || 10,
        handlers: { onViewDetail: handleViewDetail },
      }),
    [handleViewDetail, filters.pageIndex, filters.pageSize],
  )

  // Xử lý export Excel
  const handleExportExcel = useCallback(async () => {
    try {
      // Hiển thị toast đang xuất file
      toast.info('Đang xuất file excel...', {
        description: 'Vui lòng chờ trong giây lát',
      })

      // Tạo report info
      const reportInfo = {
        title: 'Báo cáo xe đã ra',
        dateRange: {
          fromDate: filters.fromDate,
          toDate: filters.toDate,
        },
        exportedAt: new Date().toISOString(),
      }

      const getVehicleTypeLabel = (vehicleType: string) => {
        switch (vehicleType) {
          case VehicleType.CAR:
            return VehicleTypeLabels[VehicleType.CAR]
          case VehicleType.MOTORBIKE:
            return VehicleTypeLabels[VehicleType.MOTORBIKE]
          case VehicleType.BICYCLE:
            return VehicleTypeLabels[VehicleType.BICYCLE]
          default:
            return 'Xe'
        }
      }

      const filterLabel = filters.vehicleType
        ? `${getVehicleTypeLabel(filters.vehicleType)} đã ra`
        : 'Xe đã ra'

      const result = await exportEntryExitData({
        service: exportableEntryExitService,
        columns: exitColumns,
        baseName: filterLabel,
        filters: filters, // Gửi toàn bộ filters thay vì chỉ một số field
        serviceType: 'exit',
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
  }, [filters, exitColumns, exportEntryExitData])

  // Tính số bộ lọc đang được áp dụng
  const activeFiltersCount = useMemo(() => {
    let count = 0

    // Từ khóa
    if (filters.keyword?.trim()) {
      count++
    }

    // Làn (Device)
    if (filters.deviceId?.trim()) {
      count++
    }

    // Người tạo
    if (filters.creator?.trim()) {
      count++
    }

    // Nhóm khách hàng
    if (filters.customerGroupIds && filters.customerGroupIds.length > 0) {
      count++
    }

    // Nhóm định danh
    if (filters.identityGroup?.trim()) {
      count++
    }

    // Loại phương tiện (nếu không phải "all")
    if (filters.vehicleType && filters.vehicleType !== 'all') {
      count++
    }

    // Khoảng thời gian (từ ngày và đến ngày tính là 1 filter)
    if (filters.fromDate || filters.toDate) {
      count++
    }

    return count
  }, [filters])

  return (
    <div className="flex flex-col p-4 gap-4">
      {/* Statistics Cards */}
      <div className="flex-shrink-0">
        <ExitStatsCards stats={stats} />
      </div>

      {/* Tabview and Action buttons */}
      <div className="flex-shrink-0 flex justify-between items-center gap-4">
        {/* Tabview cho loại phương tiện */}
        <Tabs
          value={filters.vehicleType || 'all'}
          onValueChange={(value) =>
            setFilters((prev) => ({
              ...prev,
              vehicleType: value === 'all' ? '' : value,
              pageIndex: 0, // Reset về trang đầu khi thay đổi tab
            }))
          }
          className="w-auto"
        >
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all" className="cursor-pointer rounded-md">
              Tất cả
            </TabsTrigger>
            <TabsTrigger
              value={VehicleType.CAR}
              className="cursor-pointer rounded-md"
            >
              {VehicleTypeLabels[VehicleType.CAR]}
            </TabsTrigger>
            <TabsTrigger
              value={VehicleType.MOTORBIKE}
              className="cursor-pointer rounded-md"
            >
              {VehicleTypeLabels[VehicleType.MOTORBIKE]}
            </TabsTrigger>
            <TabsTrigger
              value={VehicleType.BICYCLE}
              className="cursor-pointer rounded-md"
            >
              {VehicleTypeLabels[VehicleType.BICYCLE]}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Action buttons */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleResetFilters}
            size="sm"
            className="cursor-pointer relative font-bold text-sm"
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
            onClick={handleExportExcel}
            size="sm"
            className="cursor-pointer font-bold text-sm"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Xuất excel
          </Button>
        </div>
      </div>

      {/* Filter Form */}
      <div className="flex-shrink-0">
        <ExitVehiclesFilterForm
          filters={filters}
          onFiltersChange={setFilters}
        />
      </div>

      {/* Data Table */}
      <TypedDataTable<Exit>
        data={exitData?.data || []}
        columns={exitColumns}
        isLoading={isLoading}
        emptyMessage="Không có dữ liệu xe đã ra"
        pagination={{
          current: (filters.pageIndex || 0) + 1, // Convert to 1-based for UI
          total: exitData?.total || 0,
          pageSize: filters.pageSize || 10,
          onPageChange: handlePageChange, // Sử dụng trực tiếp handlePageChange đã có sẵn
          onPageSizeChange: (size: number) => handleShowSizeChange(1, size), // Wrapper function cho onPageSizeChange
          showTotal: true,
          showSizeChanger: true, // Thêm showSizeChanger để hiển thị bộ chọn kích thước trang
        }}
        heightContent="h-[calc(100vh-480px)]"
      />

      {/* Error handling */}
      {error && (
        <div className="flex-shrink-0 text-red-500 text-center py-4">
          Lỗi khi tải dữ liệu: {error.message}
        </div>
      )}

      {/* Modal chi tiết xe đã ra */}
      <ExitDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        exitId={selectedExitId}
      />
    </div>
  )
}

export const Route = createFileRoute('/reports/exit-vehicles')({
  component: ExitVehiclesPage,
  beforeLoad: async () => {
    await requireAuth()
  },
  validateSearch: (
    search: Record<string, unknown>,
  ): ExitVehiclesSearchParams => {
    return {
      keyword: search.keyword as string,
      vehicleType: search.vehicleType as string,
      deviceId: search.deviceId as string,
      creator: search.creator as string,
      customerGroupIds: search.customerGroupIds as string,
      identityGroup: search.identityGroup as string,
      feeAmount: search.feeAmount as string,
      hasVoucherDiscount: search.hasVoucherDiscount as boolean,
      isPrepaid: search.isPrepaid as boolean,
      fromDate: search.fromDate as string,
      toDate: search.toDate as string,
      pageIndex: search.pageIndex
        ? parseInt(search.pageIndex as string)
        : undefined,
      pageSize: search.pageSize
        ? parseInt(search.pageSize as string)
        : undefined,
    }
  },
})
