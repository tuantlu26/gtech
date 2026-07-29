import React, { useCallback, useMemo, useState } from 'react'
import { VoucherReportFilterForm } from './VoucherReportFilterForm'
import { userReportColumns, voucherReportColumns } from './VoucherReportColumns'
import { VoucherUserReportTable } from './VoucherUserReportTable'
import { ActionButtons } from './ActionButtons'
import type { VoucherReportFilters } from '@/hooks/useVoucherReport'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TypedDataTable } from '@/components/encoding-device/TableWrapper'
import {
  useVoucherReport,
  useVoucherReportDateRanges,
} from '@/hooks/useVoucherReport'
import { useDebounce } from '@/hooks/useDebounce'

/**
 * Trang báo cáo voucher
 * Hiển thị thống kê voucher theo 2 tab: Theo voucher và Theo người dùng
 */
const VoucherReportPage: React.FC = () => {
  // State quản lý filters
  const [filters, setFilters] = useState<VoucherReportFilters>({
    fromDate: '',
    toDate: '',
    category: 4,
    reportType: 'voucher',
  })

  // State quản lý tab hiện tại
  const [activeTab, setActiveTab] = useState<'voucher' | 'user'>('voucher')

  // Debounce filters để tránh gọi API quá nhiều
  const debouncedFilters = useDebounce(filters, 500)

  // Hook để lấy date ranges
  const { getDateRange } = useVoucherReportDateRanges()

  // Hook để lấy dữ liệu voucher report
  const {
    voucherReportData,
    isLoading,
    isRefreshing,
    error,
    refresh,
    exportExcel,
    apiResponse,
  } = useVoucherReport(debouncedFilters)

  // Xử lý thay đổi filters
  const handleFiltersChange = useCallback(
    (newFilters: VoucherReportFilters) => {
      setFilters(newFilters)
    },
    [],
  )

  // Tính toán số lượng bộ lọc đang active
  const activeFiltersCount = useMemo(() => {
    let count = 0

    // Kiểm tra date range đã được chọn chưa (có giá trị khác empty string)
    if (filters.fromDate && filters.toDate) {
      count++
    }

    // Kiểm tra voucher đã được chọn chưa (hỗ trợ multiple selection)
    if (filters.voucherIds && filters.voucherIds.length > 0) {
      count++
    }

    // Kiểm tra applied by đã được chọn chưa
    if (filters.appliedBy && filters.appliedBy.length > 0) {
      count++
    }

    return count
  }, [filters])

  // Xử lý reset filters
  const handleResetFilters = useCallback(() => {
    const todayRange = getDateRange('today')
    setFilters({
      ...todayRange,
      category: activeTab === 'user' ? 2 : 4,
      reportType: activeTab,
      voucherIds: [], // Clear selected vouchers
      appliedBy: [], // Clear selected applied by users
    })
  }, [getDateRange, activeTab])

  // Xử lý thay đổi tab
  const handleTabChange = useCallback((value: string) => {
    const newTab = value as 'voucher' | 'user'
    setActiveTab(newTab)

    // Cập nhật filters với category phù hợp cho tab mới
    const defaultCategory = newTab === 'user' ? 2 : 4
    setFilters((prev) => ({
      ...prev,
      reportType: newTab,
      category: defaultCategory,
    }))
  }, [])

  // Xử lý refresh
  const handleRefresh = useCallback(() => {
    refresh()
  }, [refresh])

  // Xử lý export Excel
  const handleExportExcel = useCallback(() => {
    exportExcel()
  }, [exportExcel])

  // Memoize table data
  const tableData = useMemo(() => {
    return voucherReportData?.items || []
  }, [voucherReportData])

  // Memoize raw data for nested table (tab "Theo người dùng")
  const rawTableData = useMemo(() => {
    if (activeTab === 'user' && apiResponse?.data) {
      // Transform VoucherReportSummaryItem[] thành VoucherUserReportRawData[]
      return apiResponse.data.map((item) => ({
        identifier: item.identifier,
        additionalIdentifier: item.additionalIdentifier,
        quantity: item.quantity || item.count || 0,
        amount: item.amount || item.discount || 0,
        voucherType: item.voucherType,
        count: item.count,
        discount: item.discount,
      }))
    }

    return []
  }, [activeTab, apiResponse])

  // Memoize columns dựa trên tab hiện tại
  const tableColumns = useMemo(() => {
    return activeTab === 'voucher' ? voucherReportColumns : userReportColumns
  }, [activeTab])

  // Tính toán tổng số
  const totalSummary = useMemo(() => {
    if (!voucherReportData?.items) return { totalUsed: 0, totalDiscount: 0 }

    return voucherReportData.items.reduce(
      (acc, item) => ({
        totalUsed: acc.totalUsed + item.usedCount,
        totalDiscount: acc.totalDiscount + item.totalDiscount,
      }),
      { totalUsed: 0, totalDiscount: 0 },
    )
  }, [voucherReportData])

  // Format hiển thị tab title và empty message

  const getEmptyMessage = (type: 'voucher' | 'user') => {
    return type === 'voucher'
      ? 'Không có dữ liệu voucher'
      : 'Không có dữ liệu người dùng'
  }

  return (
    <div className="p-6 space-y-6">
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <div className="flex justify-between items-center">
          <TabsList className="grid w-fit grid-cols-2">
            <TabsTrigger className="cursor-pointer rounded-md" value="voucher">
              Theo voucher
            </TabsTrigger>
            <TabsTrigger className="cursor-pointer rounded-md" value="user">
              Theo người dùng
            </TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-x-2">
            <ActionButtons
              onResetFilters={handleResetFilters}
              onReload={handleRefresh}
              onExportExcel={handleExportExcel}
              isLoading={isLoading}
              isRefreshing={isRefreshing}
              activeFiltersCount={activeFiltersCount}
            />
          </div>
        </div>
        <TabsContent value="voucher" className="space-y-4">
          {/* Filter Form */}
          <VoucherReportFilterForm
            filters={filters}
            onFiltersChange={handleFiltersChange}
            isLoading={isLoading}
          />

          {/* Error Display */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700">
                Lỗi khi tải dữ liệu: {error.message}
              </p>
            </div>
          )}

          {/* Data Table với Summary Footer scroll cùng nhau */}
          {/* Container chung cho table và footer với scroll horizontal */}
          <div className="w-full overflow-x-auto rounded-lg p-2">
            <div className="min-w-[600px]">
              {/* Data Table */}
              <TypedDataTable
                data={tableData}
                columns={tableColumns}
                isLoading={isLoading}
                emptyMessage={
                  <div className="text-center py-8">
                    <p className="text-gray-500">
                      {getEmptyMessage('voucher')}
                    </p>
                  </div>
                }
                getRowId={(item) => item.id}
                heightContent="flex-1 min-h-0" // Remove overflow-auto từ table
                pagination={{
                  current: 1,
                  total: tableData.length,
                  pageSize: 10,
                  onPageChange: () => {},
                  showSizeChanger: true,
                  pageSizeOptions: [10, 20, 50, 100],
                }}
              />

              {/* Summary Footer - có cùng width với table */}
              {tableData.length > 0 && (
                <div className="w-full bg-green-50 border mt-2 rounded-lg border-green-200">
                  <div className="py-4 px-2">
                    <div className="grid grid-cols-4 text-sm gap-x-4">
                      <div className="font-semibold text-green-800 text-sm col-span-2">
                        Tổng số
                      </div>
                      <span className="text-green-700 text-right font-medium">
                        <strong>{totalSummary.totalUsed}</strong>
                      </span>
                      <span className="text-green-700 text-right font-medium">
                        <strong>
                          {totalSummary.totalDiscount.toLocaleString('vi-VN')}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="user" className="space-y-4">
          {/* Filter Form */}
          <VoucherReportFilterForm
            filters={filters}
            onFiltersChange={handleFiltersChange}
            isLoading={isLoading}
          />

          {/* Error Display */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700">
                Lỗi khi tải dữ liệu: {error.message}
              </p>
            </div>
          )}

          {/* Nested Table cho tab "Theo người dùng" */}
          <div className="w-full overflow-x-auto rounded-lg p-2">
            <div className="min-w-[600px]">
              <VoucherUserReportTable
                data={rawTableData}
                isLoading={isLoading}
                emptyMessage={getEmptyMessage('user')}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default VoucherReportPage
