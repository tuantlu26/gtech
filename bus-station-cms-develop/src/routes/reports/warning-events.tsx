import { createFileRoute } from '@tanstack/react-router'
import { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
import type {
  Alarm,
  AlarmQueryParams,
} from '@/lib/parking-service/types/alarm.types'
import { requireAuth } from '@/lib/auth-guards'
import { useAlarms } from '@/hooks/useAlarms'
import { AlarmDetailModal } from '@/components/security-warning/AlarmDetailModal'
import { WarningEventsHeader } from '@/components/security-warning/WarningEventsHeader'
import { WarningEventsFilterForm } from '@/components/security-warning/WarningEventsFilterForm'
import { WarningEventsTable } from '@/components/security-warning/WarningEventsTable'
import { WarningEventsVehicleTabs } from '@/components/security-warning/WarningEventsVehicleTabs'
import {
  VEHICLE_TYPES,
  VEHICLE_TYPE_LABELS,
} from '@/lib/parking-service/types/alarm.types'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  exportableAlarmService,
  useUniversalExport,
} from '@/hooks/useUniversalExport'

// Interface cho filter values
interface FilterValues {
  searchTerm: string
  selectedAlarmCode: string
  selectedCreatedBy: string
  selectedLane: string
  selectedCustomerGroup: string
  selectedCustomerGroupIds: Array<string>
  selectedAccessKeyGroup: string
  selectedDateRange: {
    from?: string
    to?: string
  }
}

// Component màn sự kiện cảnh báo
function WarningEventsPage() {
  // State quản lý vehicle type
  const [selectedVehicleType, setSelectedVehicleType] = useState<number>(
    VEHICLE_TYPES.ALL,
  )

  // State quản lý pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(20) // Thay đổi từ const thành state

  // Hàm tạo default date range giống RevenueSummaryService.createDefaultDateRange()
  // Từ hôm nay 00:00:00 đến hôm nay 23:59:59
  const createDefaultDateRange = useCallback(() => {
    // Tạo date range từ đầu ngày hôm nay đến cuối ngày hôm nay
    const fromDate = new Date()
    fromDate.setHours(0, 0, 0, 0)

    const toDate = new Date()
    toDate.setHours(23, 59, 59, 999)

    return {
      from: fromDate.toISOString(),
      to: toDate.toISOString(),
    }
  }, [])

  // State quản lý bộ lọc với default date range
  const [filters, setFilters] = useState<FilterValues>({
    searchTerm: '',
    selectedAlarmCode: '',
    selectedCreatedBy: '',
    selectedLane: '',
    selectedCustomerGroup: '',
    selectedCustomerGroupIds: [],
    selectedAccessKeyGroup: '',
    selectedDateRange: createDefaultDateRange(),
  })

  // State quản lý detail modal
  const [selectedAlarm, setSelectedAlarm] = useState<Alarm | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)

  // Xây dựng query parameters
  const queryParams = useMemo((): AlarmQueryParams => {
    const params: AlarmQueryParams = {
      page: currentPage,
      limit: pageSize,
      sortBy: 'createdUtc',
      sortOrder: 'desc',
    }

    if (filters.searchTerm.trim()) {
      params.search = filters.searchTerm.trim()
    }

    if (selectedVehicleType !== VEHICLE_TYPES.ALL) {
      params.vehicleType = selectedVehicleType
    }

    if (filters.selectedAlarmCode) {
      params.code = filters.selectedAlarmCode
    }

    if (filters.selectedCreatedBy) {
      params.createdBy = filters.selectedCreatedBy
    }

    if (filters.selectedLane) {
      params.laneId = filters.selectedLane
    }

    if (filters.selectedCustomerGroupIds.length > 0) {
      params.customerGroupIds = filters.selectedCustomerGroupIds
    } else if (filters.selectedCustomerGroup) {
      // Backward compatibility
      params.customerGroupId = filters.selectedCustomerGroup
    }

    if (filters.selectedAccessKeyGroup) {
      params.accessKeyGroupId = filters.selectedAccessKeyGroup
    }

    if (filters.selectedDateRange.from && filters.selectedDateRange.to) {
      params.fromDate = filters.selectedDateRange.from
      params.toDate = filters.selectedDateRange.to
    }

    return params
  }, [filters, selectedVehicleType, currentPage, pageSize])

  // Fetch dữ liệu alarms
  const { data: alarmData, isLoading, error, refetch } = useAlarms(queryParams)

  // Hook export Excel
  const { exportAlarmData } = useUniversalExport()

  // Xử lý thay đổi trang
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page)
  }, [])

  // Xử lý thay đổi kích thước trang
  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size)
    setCurrentPage(1) // Reset về trang đầu khi thay đổi kích thước
  }, [])

  // Xử lý xem chi tiết alarm
  const handleViewDetail = useCallback((alarm: Alarm) => {
    setSelectedAlarm(alarm)
    setIsDetailModalOpen(true)
  }, [])

  // Xử lý refresh data
  const handleRefresh = useCallback(() => {
    refetch()
  }, [refetch])

  // Xử lý export excel
  const handleExport = useCallback(async () => {
    try {
      // Hiển thị toast đang xuất file
      toast.info('Đang xuất file excel...', {
        description: 'Vui lòng chờ trong giây lát',
      })

      // Cấu trúc columns khớp với bảng thực tế
      const columns = [
        { id: 'select', header: 'STT' },
        { id: 'createdUtc', header: 'Ngày tạo' },
        { id: 'device', header: 'Định danh' },
        { id: 'accessKey', header: 'Nhóm định danh' },
        { id: 'customer', header: 'Khách hàng' },
        { id: 'code', header: 'Cảnh báo' },
        { id: 'lane', header: 'Làn' },
        { id: 'plateNumber', header: 'Biển số nhận dạng' },
        { id: 'note', header: 'Mô tả' },
        { id: 'createdBy', header: 'Người tạo' },
      ] as any

      // Format date giống như trong queryParams
      const formatDateForAPI = (
        dateString: string,
        isEndDate: boolean = false,
      ): string => {
        let date: Date

        // Parse date từ các format khác nhau
        if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
          // Format YYYY-MM-DD từ DateRangePicker (chỉ có ngày, không có time)
          date = new Date(dateString + 'T00:00:00')
          // Set thời gian mặc định cho trường hợp chỉ chọn ngày
          if (isEndDate) {
            date.setHours(23, 59, 59, 0) // End of day: 23:59:59
          } else {
            date.setHours(0, 0, 0, 0) // Start of day: 00:00:00
          }
        } else {
          // DateRangePicker có thể trả về ISO string với time (YYYY-MM-DDTHH:mm:ss.sssZ)
          // Hoặc datetime-local format (YYYY-MM-DDTHH:mm)
          date = new Date(dateString)
          // GIỮ NGUYÊN thời gian mà user đã chọn - KHÔNG ghi đè
        }

        // Trừ đi 7 tiếng để điều chỉnh múi giờ
        date.setHours(date.getHours() - 7)

        // Format thành YYYY-MM-DD HH:mm:ss
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        const hours = String(date.getHours()).padStart(2, '0')
        const minutes = String(date.getMinutes()).padStart(2, '0')
        const seconds = String(date.getSeconds()).padStart(2, '0')

        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
      }

      // Format dates nếu có
      const formattedFromDate = filters.selectedDateRange.from
        ? formatDateForAPI(filters.selectedDateRange.from, false)
        : undefined
      const formattedToDate = filters.selectedDateRange.to
        ? formatDateForAPI(filters.selectedDateRange.to, true)
        : undefined

      // Tạo report info
      const reportInfo = {
        title: 'Sự kiện cảnh báo',
        dateRange: {
          fromDate: formattedFromDate,
          toDate: formattedToDate,
        },
        exportedAt: new Date().toISOString(),
      }

      const vehicleTypeLabel =
        selectedVehicleType !== VEHICLE_TYPES.ALL
          ? VEHICLE_TYPE_LABELS[
              selectedVehicleType as keyof typeof VEHICLE_TYPE_LABELS
            ]
          : 'Tất cả'

      const baseName = `Sự kiện cảnh báo ${vehicleTypeLabel}`

      const result = await exportAlarmData({
        service: exportableAlarmService,
        columns: columns,
        baseName,
        filters: {
          ...filters, // Gửi toàn bộ filters từ màn danh sách
          fromDate: filters.selectedDateRange.from,
          toDate: filters.selectedDateRange.to,
          vehicleType:
            selectedVehicleType !== VEHICLE_TYPES.ALL
              ? selectedVehicleType
              : undefined,
        },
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
      console.error('Export error:', error)
      toast.error('Có lỗi xảy ra khi xuất Excel', {
        description: 'Vui lòng thử lại sau',
      })
    }
  }, [filters, selectedVehicleType, exportAlarmData])

  // Xử lý reset filters
  const handleResetFilters = useCallback(() => {
    setFilters({
      searchTerm: '',
      selectedAlarmCode: '',
      selectedCreatedBy: '',
      selectedLane: '',
      selectedCustomerGroup: '',
      selectedCustomerGroupIds: [],
      selectedAccessKeyGroup: '',
      selectedDateRange: createDefaultDateRange(),
    })
    // Reset về trang đầu khi reset filters
    setCurrentPage(1)
  }, [createDefaultDateRange])

  // Xử lý thay đổi vehicle type
  const handleVehicleTypeChange = useCallback((vehicleType: number) => {
    setSelectedVehicleType(vehicleType)
    // Reset về trang đầu khi thay đổi vehicle type
    setCurrentPage(1)
  }, [])

  // Xử lý thay đổi filters
  const handleFiltersChange = useCallback((newFilters: FilterValues) => {
    setFilters(newFilters)
    // Reset về trang đầu khi thay đổi filters
    setCurrentPage(1)
  }, [])

  // Tính số bộ lọc đang được áp dụng
  const activeFiltersCount = useMemo(() => {
    let count = 0

    // Từ khóa tìm kiếm
    if (filters.searchTerm.trim()) {
      count++
    }

    // Mã cảnh báo
    if (filters.selectedAlarmCode.trim()) {
      count++
    }

    // Người tạo
    if (filters.selectedCreatedBy.trim()) {
      count++
    }

    // Làn
    if (filters.selectedLane.trim()) {
      count++
    }

    // Nhóm khách hàng
    if (filters.selectedCustomerGroupIds.length > 0) {
      count++
    }

    // Nhóm định danh
    if (filters.selectedAccessKeyGroup.trim()) {
      count++
    }

    // Loại phương tiện (nếu không phải "all")
    if (selectedVehicleType !== VEHICLE_TYPES.ALL) {
      count++
    }

    // Khoảng thời gian (từ ngày hoặc đến ngày tính là 1 filter)
    if (filters.selectedDateRange.from || filters.selectedDateRange.to) {
      count++
    }

    return count
  }, [filters, selectedVehicleType])

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <Tabs
          value={selectedVehicleType.toString()}
          onValueChange={(value) => handleVehicleTypeChange(parseInt(value))}
        >
          <TabsList className="grid w-fit grid-cols-4">
            <TabsTrigger
              value={VEHICLE_TYPES.ALL.toString()}
              className="cursor-pointer rounded-md"
            >
              {VEHICLE_TYPE_LABELS[VEHICLE_TYPES.ALL]}
            </TabsTrigger>
            <TabsTrigger
              value={VEHICLE_TYPES.CAR.toString()}
              className="cursor-pointer rounded-md"
            >
              {VEHICLE_TYPE_LABELS[VEHICLE_TYPES.CAR]}
            </TabsTrigger>
            <TabsTrigger
              value={VEHICLE_TYPES.MOTORBIKE.toString()}
              className="cursor-pointer rounded-md"
            >
              {VEHICLE_TYPE_LABELS[VEHICLE_TYPES.MOTORBIKE]}
            </TabsTrigger>
            <TabsTrigger
              value={VEHICLE_TYPES.BICYCLE.toString()}
              className="cursor-pointer rounded-md"
            >
              {VEHICLE_TYPE_LABELS[VEHICLE_TYPES.BICYCLE]}
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <WarningEventsHeader
          totalItems={alarmData?.totalItems || 0}
          isLoading={isLoading}
          onRefresh={handleRefresh}
          onResetFilters={handleResetFilters}
          onExport={handleExport}
          activeFiltersCount={activeFiltersCount}
        />
      </div>

      {/* Vehicle Type Tabs */}
      <WarningEventsVehicleTabs
        selectedVehicleType={selectedVehicleType}
        onVehicleTypeChange={handleVehicleTypeChange}
      >
        {/* Filters */}
        <WarningEventsFilterForm
          filters={filters}
          onFiltersChange={handleFiltersChange}
          isLoading={isLoading}
        />

        {/* Table */}
        <WarningEventsTable
          data={alarmData?.items || []}
          isLoading={isLoading}
          error={error}
          pagination={{
            current: currentPage,
            total: alarmData?.totalItems || 0,
            pageSize: pageSize,
            onPageChange: handlePageChange,
            showSizeChanger: true, // Bật tính năng thay đổi kích thước trang
            pageSizeOptions: [10, 20, 50, 100], // Các tùy chọn kích thước trang
            onPageSizeChange: handlePageSizeChange, // Hàm xử lý thay đổi kích thước
          }}
          onViewDetail={handleViewDetail}
        />
      </WarningEventsVehicleTabs>

      {/* Modal chi tiết */}
      <AlarmDetailModal
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        alarmId={selectedAlarm?.id || null}
      />
    </div>
  )
}

export const Route = createFileRoute('/reports/warning-events')({
  beforeLoad: requireAuth,
  component: WarningEventsPage,
})
