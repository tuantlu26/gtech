import React from 'react'
import {
  CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Minus,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { toast } from 'sonner'
import { IdentityGroupMultiSelect } from '../ui/identity-group-multi-select'
import type { VehicleForRenewal } from '@/hooks/useVehicleRenewal'
import type { ColumnDef } from '@tanstack/react-table'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TreeSelect } from '@/components/ui/tree-select'
import { Checkbox } from '@/components/ui/checkbox'
import { CustomModal } from '@/components/ui/custom-modal'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import {
  useRenewVehicles,
  useVehicleRenewalState,
  useVehiclesForRenewal,
} from '@/hooks/useVehicleRenewal'
import { useIdentityGroupsForSelect } from '@/hooks/useIdentityGroups'
import { useCustomerGroupsForSelect } from '@/hooks/useCustomerGroups'
import { formatLocalDateTime } from '@/utils/dateHelpers'
import { DataTable } from '@/components/table/DataTable'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

interface VehicleRenewalModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Modal gia hạn phương tiện với layout 3 phần:
 * - Trên: Form filter
 * - Dưới trái: Danh sách phương tiện
 * - Dưới phải: Danh sách phương tiện đã chọn và thông tin gia hạn
 */
export const VehicleRenewalModal: React.FC<VehicleRenewalModalProps> = ({
  open,
  onOpenChange,
}) => {
  // Filter states
  const [searchKeyword, setSearchKeyword] = React.useState('')
  const [vehicleType, setVehicleType] = React.useState('')
  const [identityGroup, setIdentityGroup] = React.useState('')
  const [customerGroup, setCustomerGroup] = React.useState('')
  const [fromDate, setFromDate] = React.useState<Date>()
  const [toDate, setToDate] = React.useState<Date>()
  const [isAdvancedSearch, setIsAdvancedSearch] = React.useState(false)
  const [isExpiredSearch, setIsExpiredSearch] = React.useState(false)
  const [selectedVehicleSearch, setSelectedVehicleSearch] = React.useState('')
  const [pageIndex, setPageIndex] = React.useState(0)
  const [pageSize] = React.useState(10)
  const [vehicleStatus, setVehicleStatus] = React.useState('')
  // Vehicle renewal state management
  const {
    selectedVehicles,
    newExpiryDate,
    setNewExpiryDate,
    toggleVehicleSelection,
    removeVehicleFromSelection,
    clearSelection,
    calculateFees,
    totalFee,
    updateGroupFee,
    getVehicleFee,
    groupFees,
  } = useVehicleRenewalState()

  // Tính số lượng filter đang dùng
  const activeFilterCount = [
    searchKeyword,
    vehicleType,
    identityGroup,
    customerGroup,
    fromDate,
    toDate,
    vehicleStatus,
    isAdvancedSearch ? '1' : '',
    isExpiredSearch ? '1' : '',
  ].filter(Boolean).length

  // Tạo filter theo checkbox đã chọn và form inputs
  const apiFilters = React.useMemo(() => {
    const filters: any = {}

    // Keyword search
    if (searchKeyword && searchKeyword.trim()) {
      filters.keyword = searchKeyword.trim()
    }

    // Vehicle type filter
    if (vehicleType) {
      filters.vehicleType = vehicleType
    }

    // Vehicle status filter
    if (vehicleStatus) {
      filters.status = vehicleStatus
    }

    // Identity group (collection) filter
    if (identityGroup) {
      filters.collectionId = identityGroup
    }

    // Customer group filter
    if (customerGroup) {
      filters.customerGroupIds = [customerGroup]
    }

    // Date range filter
    if (fromDate && toDate) {
      filters.expiryFrom = formatLocalDateTime(fromDate)
      filters.expiryTo = formatLocalDateTime(toDate)
    } else if (fromDate) {
      filters.expiryFrom = formatLocalDateTime(fromDate)
    } else if (toDate) {
      filters.expiryTo = formatLocalDateTime(toDate)
    }

    // Special filter types (override date filters)
    if (isAdvancedSearch) {
      // Sắp hết hạn (Dưới 7 ngày)
      filters.filterType = 'expiring'
      // Clear manual date filters when using special types
      delete filters.expiryFrom
      delete filters.expiryTo
    } else if (isExpiredSearch) {
      // Đã hết hạn
      filters.filterType = 'expired'
      // Clear manual date filters when using special types
      delete filters.expiryFrom
      delete filters.expiryTo
    }

    return filters
  }, [
    searchKeyword,
    vehicleType,
    identityGroup,
    customerGroup,
    fromDate,
    toDate,
    isAdvancedSearch,
    isExpiredSearch,
    vehicleStatus,
  ])

  // API call để lấy danh sách vehicles
  const {
    data: vehiclesData,
    isLoading,
    refetch,
  } = useVehiclesForRenewal(pageIndex, pageSize, apiFilters)

  // API call để lấy danh sách identity groups và customer groups
  const { data: identityGroups = [] } = useIdentityGroupsForSelect()
  const { data: customerGroups = [] } = useCustomerGroupsForSelect()

  // Mutation để gia hạn phương tiện
  const renewVehiclesMutation = useRenewVehicles()

  // Calculate pagination info
  const totalPages = Math.ceil((vehiclesData?.totalCount || 0) / pageSize)
  const currentPageVehicles = vehiclesData?.data || []

  // Check if all vehicles on current page are selected
  const isAllCurrentPageSelected = React.useMemo(() => {
    if (currentPageVehicles.length === 0) return false
    return currentPageVehicles.every((vehicle) =>
      selectedVehicles.some((selected) => selected.id === vehicle.id),
    )
  }, [currentPageVehicles, selectedVehicles])

  const handleClearFilters = () => {
    setSearchKeyword('')
    setVehicleType('')
    setIdentityGroup('')
    setCustomerGroup('')
    setVehicleStatus('')
    setFromDate(undefined)
    setToDate(undefined)
    setIsAdvancedSearch(false)
    setIsExpiredSearch(false)
    setPageIndex(0)
  }

  const handleSearch = () => {
    setPageIndex(0)
    refetch()
  }

  const handleVehicleSelect = (vehicle: VehicleForRenewal) => {
    toggleVehicleSelection(vehicle)
  }

  // Pagination handlers
  const handlePreviousPage = () => {
    if (pageIndex > 0) {
      setPageIndex(pageIndex - 1)
    }
  }

  const handleNextPage = () => {
    if (pageIndex < totalPages - 1) {
      setPageIndex(pageIndex + 1)
    }
  }

  const handleReset = React.useCallback(() => {
    clearSelection()
    setSearchKeyword('')
    setPageIndex(0)
    toast.success('Đã reset thông tin gia hạn')
  }, [clearSelection])

  const handleConfirmRenewal = React.useCallback(async () => {
    // Validation
    if (selectedVehicles.length === 0) {
      toast.error('Vui lòng chọn ít nhất một phương tiện để gia hạn')
      return
    }

    if (!newExpiryDate) {
      toast.error('Vui lòng chọn ngày hết hạn mới')
      return
    }

    // Kiểm tra ngày hết hạn phải lớn hơn ngày hiện tại
    if (newExpiryDate <= new Date()) {
      toast.error('Ngày hết hạn mới phải lớn hơn ngày hiện tại')
      return
    }

    // Kiểm tra phí được nhập cho tất cả các nhóm
    const missingFeeGroups = calculateFees.filter(
      (fee) => !fee.feePerVehicle || fee.feePerVehicle <= 0,
    )
    if (missingFeeGroups.length > 0) {
      toast.error('Vui lòng nhập phí gia hạn cho tất cả các nhóm phương tiện')
      return
    }

    try {
      // Chuẩn bị data cho API call
      const renewalInput = {
        vehicleIds: selectedVehicles.map((v) => v.id),
        newExpiryDate,
        groupFees,
      }

      await renewVehiclesMutation.mutateAsync(renewalInput)

      toast.success('Gia hạn phương tiện thành công!')

      // Reset form và đóng modal
      handleReset()
      onOpenChange(false)
    } catch (error: any) {
      console.error('Renewal error:', error)
      toast.error(error.message || 'Có lỗi xảy ra khi gia hạn phương tiện')
    }
  }, [
    selectedVehicles,
    newExpiryDate,
    calculateFees,
    groupFees,
    renewVehiclesMutation,
    handleReset,
    onOpenChange,
  ])

  const filteredSelectedVehicles = React.useMemo(() => {
    if (!selectedVehicleSearch) return selectedVehicles
    return selectedVehicles.filter(
      (vehicle) =>
        vehicle.code
          .toLowerCase()
          .includes(selectedVehicleSearch.toLowerCase()) ||
        vehicle.name
          .toLowerCase()
          .includes(selectedVehicleSearch.toLowerCase()) ||
        (vehicle.customer?.name &&
          vehicle.customer.name
            .toLowerCase()
            .includes(selectedVehicleSearch.toLowerCase())),
    )
  }, [selectedVehicles, selectedVehicleSearch])

  // Định nghĩa columns cho DataTable
  const columns: Array<ColumnDef<VehicleForRenewal>> = [
    {
      id: 'select',
      header: () => <span>#</span>,
      cell: ({ row }) => {
        const isSelected = selectedVehicles.some(
          (v) => v.id === row.original.id,
        )
        const rowNumber = pageIndex * pageSize + row.index + 1
        return (
          <div className="flex items-center gap-2">
            <Checkbox
              checked={isSelected}
              onChange={() => handleVehicleSelect(row.original)}
            />
            <span className="text-sm text-gray-500">#{rowNumber}</span>
          </div>
        )
      },
      size: 60,
      enableSorting: false,
    },
    {
      accessorKey: 'code',
      header: 'Biển số',
      cell: ({ row }) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold text-[#006c9c] cursor-pointer">
                {row.original.code}
              </div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              {row.original.code}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      size: 120,
    },
    {
      accessorKey: 'customer',
      header: 'Khách hàng',
      cell: ({ row }) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm cursor-pointer truncate">
                {row.original.customer?.name || '-'}
              </div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              {row.original.customer?.name || '-'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      size: 120,
    },
    {
      accessorKey: 'collection',
      header: 'Nhóm định danh',
      cell: ({ row }) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm overflow-hidden cursor-pointer truncate">
                {row.original.collection?.name || '-'}
              </div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              {row.original.collection?.name || '-'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      size: 120,
    },
    {
      id: 'expiredOld',
      header: 'Ngày hết hạn cũ',
      cell: ({ row }) => (
        <div className="text-sm">
          {row.original.expiredUtc
            ? format(new Date(row.original.expiredUtc), 'dd/MM/yy HH:mm', {
                locale: vi,
              })
            : '-'}
        </div>
      ),
      size: 120,
    },
    {
      id: 'expiredNew',
      header: 'Ngày hết hạn hiện tại',
      cell: ({ row }) => {
        const now = new Date()
        const expiredDate = row.original.expiredUtc
          ? new Date(row.original.expiredUtc)
          : null
        let colorClass = ''
        if (expiredDate) {
          if (expiredDate < now) colorClass = 'text-red-500 font-bold'
          else if (
            (expiredDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24) <
            7
          )
            colorClass = 'text-[#FF7F37] font-bold'
        }
        return (
          <div className={cn('text-sm', colorClass)}>
            {expiredDate
              ? format(expiredDate, 'dd/MM/yy HH:mm', { locale: vi })
              : '-'}
          </div>
        )
      },
      size: 180,
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: ({ row }) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex justify-center">
                {row.original.status === 1 ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
              </div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              {row.original.status === 1 ? 'Đang sử dụng' : 'Đã khóa'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      size: 80,
    },
  ]

  return (
    <CustomModal
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title="Gia hạn phương tiện"
      className="max-w-[95vw] w-[95vw] pb-6"
      contentClassName="p-0"
    >
      <div className="h-[calc(100vh-20px)] p-6 ">
        {/* 2 cột */}
        <div className=" overflow-hidden">
          <div className="flex gap-x-8 pb-6">
            {/* Cột trái*/}
            <div className="flex-1 border-r pr-8 space-y-8">
              {/* Form filter */}
              <div className="space-y-4">
                {/* Từ khóa */}
                <div className="space-y-1">
                  <Label htmlFor="keyword" className="text-sm">
                    Từ khóa
                  </Label>
                  <Input
                    id="keyword"
                    placeholder="Biển số | Tên | Khách hàng | Chi chú"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                  />
                </div>

                <div className="flex gap-x-3">
                  {/* Loại phương tiện */}
                  <div className="space-y-1 w-full">
                    <Label className="text-sm">Loại phương tiện</Label>
                    <Select value={vehicleType} onValueChange={setVehicleType}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Loại phương tiện" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CAR">Ô tô</SelectItem>
                        <SelectItem value="MOTORBIKE">Xe máy</SelectItem>
                        <SelectItem value="BICYCLE">Xe đạp</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Trạng thái */}
                  <div className="space-y-1 w-full">
                    <Label className="text-sm">Trạng thái</Label>
                    <Select
                      defaultValue=""
                      value={vehicleStatus}
                      onValueChange={(value) => {
                        setVehicleStatus(value)
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Trạng thái" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LOCKED">Đã khoá</SelectItem>
                        <SelectItem value="IN_USE">Đang sử dụng</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Nhóm định danh */}
                <div className="space-y-1 w-full">
                  <Label className="text-sm">Nhóm định danh</Label>
                  <IdentityGroupMultiSelect
                    options={identityGroups.map((group: any) => ({
                      id: group.id,
                      name: group.name,
                      vehicleTypeLabel:
                        group.vehicleType === 0
                          ? 'Ô tô'
                          : group.vehicleType === 1
                            ? 'Xe máy'
                            : 'Xe đạp',
                      type: group.type,
                    }))}
                    selectedValues={
                      identityGroup
                        ? identityGroup.split(',').filter(Boolean)
                        : []
                    }
                    onSelectionChange={(values: Array<string>) =>
                      setIdentityGroup(values.join(','))
                    }
                    placeholder="Chọn nhóm định danh"
                  />
                </div>

                {/* Nhóm khách hàng */}
                <div className="space-y-1 w-full">
                  <Label className="text-sm">Nhóm khách hàng</Label>
                  <TreeSelect
                    options={customerGroups.map((group: any) => ({
                      id: group.id,
                      name: group.name || group.id,
                      code: group.code,
                      parentId: group.parentId,
                    }))}
                    value={customerGroup}
                    onValueChange={(value) => setCustomerGroup(value || '')}
                    placeholder="Chọn nhóm khách hàng"
                    searchPlaceholder="Tìm kiếm nhóm khách hàng..."
                    emptyMessage="Không tìm thấy nhóm nào"
                    className="w-full"
                    clearable
                    initialExpandedNodes={
                      new Set(customerGroups.map((group: any) => group.id))
                    }
                  />
                </div>

                {/* Ngày hết hạn - full width row */}
                <div className="col-span-6 space-y-2">
                  <Label className="text-sm">Ngày hết hạn</Label>
                  <div className="flex gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            'justify-start text-left font-normal w-40',
                            !fromDate && 'text-muted-foreground',
                          )}
                        >
                          <CalendarIcon className="size-4" />
                          {fromDate ? (
                            format(fromDate, 'dd/MM/yyyy', { locale: vi })
                          ) : (
                            <span>Từ ngày</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={fromDate}
                          onSelect={setFromDate}
                          initialFocus
                          locale={vi}
                        />
                      </PopoverContent>
                    </Popover>

                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            'w-40 justify-start text-left font-normal',
                            !toDate && 'text-muted-foreground',
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {toDate ? (
                            format(toDate, 'dd/MM/yyyy', { locale: vi })
                          ) : (
                            <span>Đến ngày</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={toDate}
                          onSelect={setToDate}
                          initialFocus
                          locale={vi}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                {/* Thay thế 2 checkbox filter bằng radio group */}
                <RadioGroup
                  value={
                    isAdvancedSearch
                      ? 'expiring'
                      : isExpiredSearch
                        ? 'expired'
                        : ''
                  }
                  onValueChange={(val) => {
                    setIsAdvancedSearch(val === 'expiring')
                    setIsExpiredSearch(val === 'expired')
                  }}
                  className="flex flex-row gap-6 items-center"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="expiring" id="expiring-radio" />
                    <Label htmlFor="expiring-radio" className="cursor-pointer">
                      Sắp hết hạn (dưới 7 ngày)
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="expired" id="expired-radio" />
                    <Label htmlFor="expired-radio" className="cursor-pointer">
                      Đã hết hạn
                    </Label>
                  </div>
                </RadioGroup>

                {/* Action buttons */}
                <div className="gap-x-2 flex justify-end">
                  <Button
                    variant="outline"
                    onClick={handleClearFilters}
                    size="sm"
                    className="cursor-pointer relative"
                  >
                    <Trash2 className="size-4" /> Xoá bộ lọc
                    {activeFilterCount > 0 && (
                      <p className="absolute -top-3 -right-2 bg-green-500 text-white rounded-full px-2 py-1 text-xs">
                        {activeFilterCount}
                      </p>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => refetch()}
                    className="cursor-pointer"
                    size="sm"
                  >
                    <RefreshCw className="size-4" /> Tải lại
                  </Button>
                  <Button
                    onClick={handleSearch}
                    className="cursor-pointer"
                    size="sm"
                  >
                    <Search className="size-4" />
                    Tìm kiếm
                  </Button>
                </div>
              </div>

              {/* Danh sách phương tiện */}
              <div className="border rounded-lg flex-1 flex flex-col">
                {/* Header với controls */}
                <div className="bg-gray-50 px-4 rounded-t-lg py-3 border-b">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-[#006c9c]">
                        Tổng số: {vehiclesData?.totalCount || 0} xe
                      </span>

                      {selectedVehicles.length > 0 && (
                        <span className="text-sm font-semibold text-blue-600">
                          Đã chọn: {selectedVehicles.length} xe
                        </span>
                      )}
                    </div>

                    {/* Pagination controls */}
                    {totalPages > 1 && (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handlePreviousPage}
                          disabled={pageIndex === 0}
                          className="cursor-pointer h-8 w-8 p-0"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>

                        <span className="text-sm text-gray-600 px-2">
                          {pageIndex + 1} / {totalPages}
                        </span>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleNextPage}
                          disabled={pageIndex === totalPages - 1}
                          className="cursor-pointer h-8 w-8 p-0"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Bulk selection buttons */}
                  <div className="flex items-center gap-2">
                    {currentPageVehicles.length > 0 && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            // Chọn tất cả phương tiện trên trang hiện tại
                            currentPageVehicles.forEach((vehicle) => {
                              if (
                                !selectedVehicles.some(
                                  (selected) => selected.id === vehicle.id,
                                )
                              ) {
                                toggleVehicleSelection(vehicle)
                              }
                            })
                          }}
                          className="cursor-pointer text-xs"
                          disabled={isAllCurrentPageSelected}
                        >
                          Chọn trang này
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            // Bỏ chọn tất cả phương tiện trên trang hiện tại
                            currentPageVehicles.forEach((vehicle) => {
                              if (
                                selectedVehicles.some(
                                  (selected) => selected.id === vehicle.id,
                                )
                              ) {
                                toggleVehicleSelection(vehicle)
                              }
                            })
                          }}
                          className="cursor-pointer text-xs"
                          disabled={!isAllCurrentPageSelected}
                        >
                          Bỏ chọn trang này
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            // Chọn tất cả phương tiện trên trang hiện tại (tương tự "Chọn trang này")
                            currentPageVehicles.forEach((vehicle) => {
                              if (
                                !selectedVehicles.some(
                                  (selected) => selected.id === vehicle.id,
                                )
                              ) {
                                toggleVehicleSelection(vehicle)
                              }
                            })
                          }}
                          className="cursor-pointer text-xs"
                          disabled={isAllCurrentPageSelected}
                        >
                          Chọn tất cả
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={clearSelection}
                          className="cursor-pointer text-xs"
                          disabled={selectedVehicles.length === 0}
                        >
                          Bỏ chọn tất cả
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {/* Table DataTable thay cho table thủ công */}
                <DataTable
                  data={
                    currentPageVehicles as unknown as Array<
                      Record<string, unknown>
                    >
                  }
                  columns={columns as unknown as any}
                  isLoading={isLoading}
                  enableSelection={false}
                  onRowClick={(row) =>
                    handleVehicleSelect(row as unknown as VehicleForRenewal)
                  }
                  manualPagination
                  pagination={{
                    current: pageIndex + 1,
                    total: vehiclesData?.totalCount || 0,
                    pageSize,
                    onPageChange: (page) => setPageIndex(page - 1),
                    showTotal: true,
                    showSizeChanger: false,
                    pageSizeOptions: [pageSize],
                    onPageSizeChange: () => {},
                  }}
                  emptyMessage="Không có dữ liệu phương tiện"
                />
              </div>
            </div>

            {/* Cột phải */}
            <div className="w-[45%] space-y-6">
              {/* Ngày hết hạn mới */}
              <div className="space-y-2">
                <Label className="text-sm">
                  <span className="text-red-500">*</span> Ngày hết hạn mới
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="size-4 text-gray-500 ml-1 cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent className="text-sm font-medium max-w-xs">
                        Tất cả phương tiện được chọn ở danh sách dưới sẽ được
                        gia hạn đến ngày này
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !newExpiryDate && 'text-muted-foreground',
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {newExpiryDate ? (
                        format(newExpiryDate, 'dd/MM/yyyy', { locale: vi })
                      ) : (
                        <span>Chọn ngày hết hạn</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={newExpiryDate}
                      onSelect={setNewExpiryDate}
                      initialFocus
                      locale={vi}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Thông tin phí */}
              <div className="border">
                <p className="text-sm py-3 px-6 text-[#006c9c] font-bold">
                  Phí gia hạn cho {selectedVehicles.length} xe trong giao dịch
                  này ({calculateFees.length} nhóm)
                </p>
                <div>
                  <div className="bg-gray-50 p-3 border-b">
                    <div className="grid grid-cols-4 gap-4 text-sm font-bold text-gray-700">
                      <div>Nhóm định danh</div>
                      <div>Phí/1 xe</div>
                      <div>SL</div>
                      <div>Thành tiền</div>
                    </div>
                  </div>
                  <div className="p-4 max-h-64 overflow-y-auto">
                    {calculateFees.length === 0 ? (
                      <div className="text-center text-gray-500 py-4">
                        Chưa có dữ liệu
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {calculateFees.map((fee) => (
                          <div
                            key={fee.collectionId}
                            className="grid grid-cols-4 gap-4 text-sm py-2 items-center border-b border-dashed"
                          >
                            <div className="text-sm font-bold text-gray-700">
                              {fee.collectionName}
                            </div>
                            <div>
                              <Input
                                type="number"
                                placeholder="0"
                                value={fee.feePerVehicle || ''}
                                onChange={(e) => {
                                  const value = parseInt(e.target.value) || 0
                                  updateGroupFee(fee.collectionId, value)
                                }}
                                className="w-full text-xs"
                                min="0"
                                step="1000"
                              />
                            </div>
                            <div className="text-sm font-medium">
                              {fee.quantity} xe
                            </div>
                            <div className="font-medium text-sm">
                              {fee.totalFee.toLocaleString('vi-VN')}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Tổng tiền */}
                <div className="flex justify-between py-3 px-6 text-sm font-bold">
                  <p className="text-[#006c9c]">Tổng tiền (VND):</p>
                  <p className="text-gray-700">
                    {totalFee.toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>

              {/* Tìm kiếm phương tiện đã chọn và bảng */}
              <div className="flex-1 flex flex-col border">
                <div className="py-3 px-6 flex justify-between items-center">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Từ khoá..."
                      value={selectedVehicleSearch}
                      onChange={(e) => setSelectedVehicleSearch(e.target.value)}
                      className="pl-10 border-t-none border-l-none border-r-none border-b"
                    />
                  </div>
                  <p className="text-sm text-[#006c9c] font-bold">
                    Phương tiện đã chọn ({selectedVehicles.length})
                  </p>
                </div>

                {/* Bảng phương tiện đã chọn */}
                <div className="flex-1">
                  <div className="bg-gray-50 p-3 border-b">
                    <div className="grid grid-cols-5 gap-4 text-sm font-bold text-gray-700">
                      <div>Biển số</div>
                      <div>Khách hàng</div>
                      <div>Nhóm định danh</div>
                      <div>Ngày hết hạn hiện tại</div>
                      <div>Phí</div>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4">
                    {filteredSelectedVehicles.length === 0 ? (
                      <div className="text-center text-gray-500 py-8">
                        <div className="size-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                          <Search className="size-6 text-gray-400" />
                        </div>
                        <p>No Data</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredSelectedVehicles.map((vehicle) => (
                          <div
                            key={vehicle.id}
                            className="grid grid-cols-5 gap-4 text-sm py-2 border-b items-center text-gray-700"
                          >
                            <div className="flex items-center gap-x-2 ">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  removeVehicleFromSelection(vehicle.id)
                                }
                                className="size-6 cursor-pointer border rounded-full border-gray-300"
                              >
                                <Minus className="size-4 " />
                              </Button>
                              <p className="text-[#006c9c] text-sm font-bold">
                                {vehicle.code}
                              </p>
                            </div>
                            <div className="text-sm font-semibold">
                              {vehicle.customer?.name || '-'}
                            </div>
                            <div className="text-sm font-semibold">
                              {vehicle.collection?.name || '-'}
                            </div>
                            <div className="text-sm">
                              {vehicle.expiredUtc
                                ? format(
                                    new Date(vehicle.expiredUtc),
                                    'dd/MM/yyyy',
                                    { locale: vi },
                                  )
                                : '-'}
                            </div>
                            <div className="text-sm font-bold">
                              {getVehicleFee(vehicle).toLocaleString('vi-VN')}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="cursor-pointer"
            >
              Hủy bỏ
            </Button>
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={renewVehiclesMutation.isPending}
              className="cursor-pointer"
            >
              Đặt lại
            </Button>
            <Button
              onClick={handleConfirmRenewal}
              disabled={
                renewVehiclesMutation.isPending || selectedVehicles.length === 0
              }
              className="cursor-pointer"
            >
              {renewVehiclesMutation.isPending ? 'Đang gia hạn...' : 'Xác nhận'}
            </Button>
          </div>
        </div>
      </div>
    </CustomModal>
  )
}
