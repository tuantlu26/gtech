import { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { FileSpreadsheet, RefreshCw, Trash2 } from 'lucide-react'
import { revenueColumns } from './RevenueColumns'
import { RevenueStatsCards } from './RevenueStatsCards'
import { RevenueTabContent, TabType } from './RevenueTabContent'
import { RevenueFilterForm } from './RevenueFilterForm'
import type { TransactionFilters } from '@/hooks/useTransactions'
import type { RevenueStatistics } from './RevenueStatsCards'
import { useTransactions } from '@/hooks/useTransactions'
import {
  exportableTransactionService,
  useUniversalExport,
} from '@/hooks/useUniversalExport'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Tạo default date range giống RevenueSummaryService.createDefaultDateRange()
// Từ hôm nay 00:00:00 đến hôm nay 23:59:59
const getDefaultDateRange = () => {
  // Tạo date range từ đầu ngày hôm nay đến cuối ngày hôm nay
  const fromDate = new Date()
  fromDate.setHours(0, 0, 0, 0)

  const toDate = new Date()
  toDate.setHours(23, 59, 59, 999)

  return {
    fromDate: fromDate.toISOString(),
    toDate: toDate.toISOString(),
  }
}

// Component chính - trang Báo cáo doanh thu
export function RevenueReportPage() {
  const [currentTab, setCurrentTab] = useState<TabType>(TabType.ALL)

  const [filters, setFilters] = useState<TransactionFilters>({
    pageIndex: 0,
    pageSize: 10,
    ...getDefaultDateRange(),
  })

  // Tính toán filters thực tế dựa trên tab hiện tại
  const actualFilters = useMemo(() => {
    const baseFilters = { ...filters }

    // Đặt targetType dựa trên tab hiện tại
    switch (currentTab) {
      case TabType.PRE_PAYMENT:
        baseFilters.targetType = '0'
        break
      case TabType.EXIT_PAYMENT:
        baseFilters.targetType = '1'
        break
      case TabType.VEHICLE_RENEWAL:
        baseFilters.targetType = '2'
        break
      case TabType.ALL:
      default:
        // Không set targetType để lấy tất cả
        break
    }

    return baseFilters
  }, [filters, currentTab])

  // Sử dụng hook để lấy dữ liệu transactions
  const {
    data: transactionData,
    isLoading,
    error,
    refetch,
  } = useTransactions(actualFilters)

  // Hook export Excel
  const { exportTransactionData } = useUniversalExport()

  // Tính toán thống kê từ dữ liệu
  const stats: RevenueStatistics = useMemo(() => {
    if (!transactionData?.additionalData) {
      return {
        totalTransactions: 0,
        totalRevenue: 0,
        cashRevenue: 0,
        digitalRevenue: 0,
        successfulTransactions: 0,
        failedTransactions: 0,
      }
    }

    const { additionalData } = transactionData

    // Lấy dữ liệu cơ bản từ additionalData
    const totalTransactions = additionalData.summary?.[0]?.count || 0
    const totalRevenue = additionalData.summary?.[0]?.amount || 0

    // Tính toán revenue theo phương thức thanh toán
    const cashRevenue = additionalData.revenueByMethod?.CASH || 0
    const digitalRevenue =
      (additionalData.revenueByMethod?.QR || 0) +
      (additionalData.revenueByMethod?.CARD || 0) +
      (additionalData.revenueByMethod?.EPASS || 0)

    // Tính toán transactions theo trạng thái
    const successfulTransactions =
      additionalData.transactionsByStatus?.SUCCESS || 0
    const failedTransactions =
      (additionalData.transactionsByStatus?.FAILED || 0) +
      (additionalData.transactionsByStatus?.CANCELLED || 0)

    return {
      totalTransactions,
      totalRevenue,
      cashRevenue,
      digitalRevenue,
      successfulTransactions,
      failedTransactions,
    }
  }, [transactionData])

  // Tính số bộ lọc đang được áp dụng
  const activeFiltersCount = useMemo(() => {
    let count = 0

    // Từ khóa tìm kiếm
    if (filters.searchKeyword?.trim()) {
      count++
    }

    // Phương thức thanh toán
    if (filters.method?.trim()) {
      count++
    }

    // Trạng thái
    if (filters.status?.trim()) {
      count++
    }

    // Người tạo
    if (filters.creator?.trim()) {
      count++
    }

    // Thời gian giao dịch (từ ngày và đến ngày tính là 1 filter)
    if (filters.fromDate || filters.toDate) {
      count++
    }

    // Checkbox hiển thị giao dịch có giá trị > 0
    if (filters.showOnlyPositiveAmount) {
      count++
    }

    return count
  }, [filters])

  // Xử lý thay đổi tab
  const handleTabChange = useCallback((value: string) => {
    setCurrentTab(value as TabType)
    // Reset pagination khi chuyển tab
    setFilters((prev) => ({
      ...prev,
      pageIndex: 0,
    }))
  }, [])

  // Xử lý reset filter
  const handleResetFilters = useCallback(() => {
    setFilters({
      pageIndex: 0,
      pageSize: 10,
      ...getDefaultDateRange(),
    })
  }, [])

  // Xử lý reload
  const handleReload = useCallback(() => {
    refetch()
  }, [refetch])

  // Xử lý thay đổi pagination
  const handlePageChange = useCallback((page: number, pageSize: number) => {
    setFilters((prev) => ({
      ...prev,
      pageIndex: page - 1, // API sử dụng 0-based index
      pageSize,
    }))
  }, [])

  // Xử lý export Excel
  const handleExportExcel = useCallback(async () => {
    try {
      // Hiển thị toast đang xuất file
      toast.info('Đang xuất file excel...', {
        description: 'Vui lòng chờ trong giây lát',
      })

      // Tạo tên file dựa trên tab hiện tại
      const tabNames = {
        [TabType.ALL]: '',
        [TabType.PRE_PAYMENT]: 'Thanh toán trước',
        [TabType.EXIT_PAYMENT]: 'Thanh toán khi ra',
        [TabType.VEHICLE_RENEWAL]: 'Gia hạn phương tiện',
      }
      const tabName = tabNames[currentTab]
      const baseName = `Lịch sử giao dịch ${tabName}`

      // Tạo title cho báo cáo
      const tabTitles = {
        [TabType.ALL]: 'Tất cả',
        [TabType.PRE_PAYMENT]: 'Thanh toán trước',
        [TabType.EXIT_PAYMENT]: 'Thanh toán khi ra',
        [TabType.VEHICLE_RENEWAL]: 'Gia hạn phương tiện',
      }
      const tabTitle = tabTitles[currentTab]

      // Tạo reportInfo
      const reportInfo = {
        title: `Lịch sử giao dịch - ${tabTitle}`,
        dateRange: {
          fromDate: actualFilters.fromDate,
          toDate: actualFilters.toDate,
        },
        exportedAt: new Date().toISOString(),
      }

      const result = await exportTransactionData({
        service: exportableTransactionService,
        columns: revenueColumns,
        baseName,
        filters: actualFilters, // Gửi toàn bộ filters từ màn danh sách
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
  }, [currentTab, actualFilters, revenueColumns, exportTransactionData])

  return (
    <div className="flex flex-col p-4 gap-4">
      <RevenueStatsCards stats={stats} />
      <Tabs
        value={currentTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <div className="flex justify-between items-center">
          <TabsList className="grid grid-cols-4">
            <TabsTrigger
              className="cursor-pointer rounded-md"
              value={TabType.ALL}
            >
              Tất cả
            </TabsTrigger>
            <TabsTrigger
              className="cursor-pointer rounded-md"
              value={TabType.PRE_PAYMENT}
            >
              Thanh toán trước
            </TabsTrigger>
            <TabsTrigger
              className="cursor-pointer rounded-md"
              value={TabType.EXIT_PAYMENT}
            >
              Thanh toán khi ra
            </TabsTrigger>
            <TabsTrigger
              className="cursor-pointer rounded-md"
              value={TabType.VEHICLE_RENEWAL}
            >
              Gia hạn phương tiện
            </TabsTrigger>
          </TabsList>

          {/* Action buttons */}
          <div className="flex-shrink-0 flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={handleResetFilters}
              size="sm"
              className="cursor-pointer relative font-bold text-sm"
            >
              <Trash2 className="h-4 w-4" />
              Xóa bộ lọc
              {/* Badge hiển thị số lượng bộ lọc đang áp dụng */}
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

        {/* Form filter chung cho tất cả tab */}
        <div className="flex-shrink-0">
          <RevenueFilterForm filters={filters} onFiltersChange={setFilters} />
        </div>

        <TabsContent value={TabType.ALL}>
          <RevenueTabContent
            filters={filters}
            transactionData={transactionData}
            isLoading={isLoading}
            error={error}
            handlePageChange={handlePageChange}
          />
        </TabsContent>

        <TabsContent value={TabType.PRE_PAYMENT}>
          <RevenueTabContent
            filters={filters}
            transactionData={transactionData}
            isLoading={isLoading}
            error={error}
            handlePageChange={handlePageChange}
          />
        </TabsContent>

        <TabsContent value={TabType.EXIT_PAYMENT}>
          <RevenueTabContent
            filters={filters}
            transactionData={transactionData}
            isLoading={isLoading}
            error={error}
            handlePageChange={handlePageChange}
          />
        </TabsContent>

        <TabsContent value={TabType.VEHICLE_RENEWAL}>
          <RevenueTabContent
            filters={filters}
            transactionData={transactionData}
            isLoading={isLoading}
            error={error}
            handlePageChange={handlePageChange}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default RevenueReportPage
