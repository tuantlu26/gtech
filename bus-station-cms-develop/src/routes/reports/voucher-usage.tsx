import { createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { VoucherUsageFilters } from '@/hooks/useVoucherUsage'
import type { VoucherUsage } from '@/lib/parking-service/types'
import { requireAuth } from '@/lib/auth-guards'
import { useVoucherUsage } from '@/hooks/useVoucherUsage'
import { VoucherUsageFilterForm } from '@/components/reports/VoucherUsageFilterForm'
import { VoucherUsageDetailModal } from '@/components/reports/VoucherUsageDetailModal'
import { voucherUsageColumns } from '@/components/reports/VoucherUsageColumns'
import { TypedDataTable } from '@/components/encoding-device/TableWrapper'
import { Button } from '@/components/ui/button'
import { useDebounce } from '@/hooks/useDebounce'
import {
  exportableVoucherUsageService,
  useUniversalExport,
} from '@/hooks/useUniversalExport'
import { createDefaultDateRange } from '@/utils/dateHelpers'

export const Route = createFileRoute('/reports/voucher-usage' as any)({
  beforeLoad: requireAuth,
  component: VoucherUsagePage,
})

function VoucherUsagePage() {
  const defaultDateRange = createDefaultDateRange()
  // State cho filters

  const [filters, setFilters] = useState<VoucherUsageFilters>({
    pageIndex: 0,
    pageSize: 10,
    searchText: '',
    voucherIds: [], // Thay đổi từ voucherName thành voucherIds
    appliedBy: [],
    fromDate: defaultDateRange.fromDate,
    toDate: defaultDateRange.toDate,
    minDiscountAmount: 0,
    sortBy: 'd.created_utc',
    sortOrder: 'desc',
  })

  // State cho modal xem chi tiết
  const [detailModal, setDetailModal] = useState<{
    isOpen: boolean
    data: VoucherUsage | null
  }>({
    isOpen: false,
    data: null,
  })

  // Debounce search text để tránh gọi API quá nhiều lần
  const debouncedSearchText = useDebounce(filters.searchText, 500)

  // Tạo debounced filters
  const debouncedFilters = useMemo(
    () => ({
      ...filters,
      searchText: debouncedSearchText,
    }),
    [filters, debouncedSearchText],
  )

  // Reset page khi search text thay đổi
  useEffect(() => {
    if (debouncedSearchText !== filters.searchText) {
      setFilters((prev) => ({ ...prev, pageIndex: 0 }))
    }
  }, [debouncedSearchText, filters.searchText])

  // Hook để fetch data
  const { voucherUsageData, stats, isLoading, isRefreshing, error, refresh } =
    useVoucherUsage(debouncedFilters)

  // Hook export Excel
  const { exportVoucherUsageData } = useUniversalExport()

  // Handle filter changes
  const handleFiltersChange = useCallback((newFilters: VoucherUsageFilters) => {
    setFilters(newFilters)
  }, [])

  // Handle reset filters
  const handleResetFilters = useCallback(() => {
    setFilters({
      pageIndex: 0,
      pageSize: 10,
      searchText: '',
      voucherIds: [], // Thay đổi từ voucherName thành voucherIds
      appliedBy: [],
      fromDate: defaultDateRange.fromDate,
      toDate: defaultDateRange.toDate,
      minDiscountAmount: 0,
      sortBy: 'd.created_utc',
      sortOrder: 'desc',
    })
  }, [])

  // Handle reload
  const handleReload = useCallback(() => {
    refresh()
  }, [refresh])

  // Handle page change
  const handlePageChange = useCallback((page: number, pageSize: number) => {
    setFilters((prev) => ({
      ...prev,
      pageIndex: page - 1, // Convert to 0-based index
      pageSize,
    }))
  }, [])

  // Handle export excel
  const handleExportExcel = useCallback(async () => {
    try {
      // Tạo report info
      const reportInfo = {
        title: 'Lịch sử dùng vouchers',
        dateRange: {
          fromDate: filters.fromDate,
          toDate: filters.toDate,
        },
        exportedAt: new Date().toISOString(),
      }

      // Tạo columns từ hàm voucherUsageColumns (mock view detail)
      const exportColumns = voucherUsageColumns(() => {}) as any

      await exportVoucherUsageData({
        service: exportableVoucherUsageService,
        columns: exportColumns,
        baseName: 'Lịch sử dùng vouchers',
        filters: filters, // Gửi toàn bộ filters từ màn danh sách
        reportInfo,
      })
    } catch (_error) {
      console.error('Export Excel error:', _error)
    }
  }, [filters, exportVoucherUsageData])

  // Handle view detail
  const handleViewDetail = useCallback((data: VoucherUsage) => {
    setDetailModal({
      isOpen: true,
      data,
    })
  }, [])

  // Handle close detail modal
  const handleCloseDetailModal = useCallback(() => {
    setDetailModal({
      isOpen: false,
      data: null,
    })
  }, [])

  // Safe data access
  const tableData = voucherUsageData?.items || []
  const totalCount = voucherUsageData?.totalCount || 0
  const currentPage = (filters.pageIndex || 0) + 1
  const pageSize = filters.pageSize || 10

  // Tạo columns với callback
  const columns = voucherUsageColumns(handleViewDetail)

  return (
    <div className="flex flex-col p-4 gap-4">
      {/* Filter Form với Action buttons */}
      <div className="flex-shrink-0">
        <VoucherUsageFilterForm
          filters={filters}
          onFiltersChange={handleFiltersChange}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          onResetFilters={handleResetFilters}
          onReload={handleReload}
          onExportExcel={handleExportExcel}
          stats={stats}
        />
      </div>

      {/* Data Table */}
      <TypedDataTable<VoucherUsage>
        data={tableData}
        columns={columns}
        isLoading={isLoading || isRefreshing}
        emptyMessage="Không có dữ liệu sử dụng voucher"
        pagination={{
          current: currentPage,
          total: totalCount,
          pageSize: pageSize,
          onPageChange: (page: number) => handlePageChange(page, pageSize),
          showTotal: true,
          showSizeChanger: true, // Thêm tính năng thay đổi kích thước trang
          pageSizeOptions: [10, 20, 50, 100], // Các tùy chọn kích thước trang
          onPageSizeChange: (size: number) =>
            handlePageChange((filters.pageIndex || 0) + 1, size), // Giữ nguyên trang hiện tại khi thay đổi page size
        }}
        heightContent="h-[calc(100vh-340px)]"
      />

      {/* Error handling */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="text-red-600 text-sm">
              Có lỗi xảy ra khi tải dữ liệu: {error.message}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleReload}
              className="ml-auto"
            >
              Thử lại
            </Button>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <VoucherUsageDetailModal
        isOpen={detailModal.isOpen}
        onClose={handleCloseDetailModal}
        data={detailModal.data}
      />
    </div>
  )
}
