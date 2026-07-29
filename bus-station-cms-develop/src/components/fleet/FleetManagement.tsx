import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertCircle, Edit, Image, Plus } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { FleetModal } from './FleetModal'
import type { ColumnDef } from '@tanstack/react-table'
import type { Fleet, FleetQueryParams } from '@/lib/fleet-service'
import type { FilterConfig } from '@/components/table/types'
import StatusBadge from '@/components/ui/StatusBadge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  useActivateFleet,
  useDeactivateFleet,
  useDeleteFleet,
  useFleets,
} from '@/hooks/useFleets'
import { DataTable } from '@/components/table/DataTable'
import { TableFilters } from '@/components/table'

// Extend Fleet type to satisfy Record<string, unknown>
type FleetWithIndex = Fleet &
  Record<string, unknown> & {
    stt?: number
    phoneNumber?: string
    vehicleCount?: number
    isActive?: boolean
  }

// Custom hook for debounced value
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

export function FleetManagement() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter] = useState<string>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize] = useState(10)
  const navigate = useNavigate()

  // Debounce search term để tránh gọi API quá nhiều
  const debouncedSearchTerm = useDebounce(searchTerm, 500)

  // Modal states
  const [fleetModalOpen, setFleetModalOpen] = useState(false)
  const [selectedFleet, setSelectedFleet] = useState<Fleet | null>(null)

  // Định nghĩa filterConfigs cho TableFilters (chỉ có 1 trường search)
  const filterConfigs: Array<FilterConfig> = [
    {
      key: 'search',
      label: 'Tìm kiếm',
      type: 'search',
      placeholder: 'Tìm kiếm theo tên nhà xe, số điện thoại...',
    },
  ]

  // Tạo query params từ các filter
  const queryParams = useMemo((): FleetQueryParams => {
    const params: FleetQueryParams = {
      page: currentPage,
      limit: pageSize,
      includeBusCount: true, // Để hiển thị số lượng xe
    }

    // Thêm search term
    if (debouncedSearchTerm.trim()) {
      params.search = debouncedSearchTerm.trim()
    }

    // Thêm status filter
    if (statusFilter === 'active') {
      params.is_active = true
    } else if (statusFilter === 'inactive') {
      params.is_active = false
      // Có thể thêm logic để chỉ lấy inactive fleets
    }

    return params
  }, [currentPage, pageSize, debouncedSearchTerm, statusFilter])

  // Fetch fleets và các mutation
  const {
    data: fleetResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useFleets(queryParams)

  const deleteFleetMutation = useDeleteFleet()
  const activateFleetMutation = useActivateFleet()
  const deactivateFleetMutation = useDeactivateFleet()

  // Extract fleets and pagination info
  const fleets = fleetResponse?.fleets || []
  const pagination = fleetResponse
    ? {
        current: fleetResponse.page,
        total: fleetResponse.total,
        pageSize: fleetResponse.limit,
        onPageChange: setCurrentPage,
        showTotal: true,
      }
    : undefined

  // Reset page khi filter thay đổi
  useEffect(() => {
    setCurrentPage(1)
  }, [debouncedSearchTerm, statusFilter])

  // Xử lý click vào hàng để xem chi tiết nhà xe
  const handleRowClick = useCallback(
    (fleet: FleetWithIndex) => {
      navigate({
        to: `/fleets/${fleet.id}`,
      })
    },
    [navigate],
  )

  // Xử lý chỉnh sửa nhà xe
  const handleEditFleet = (fleet: Fleet) => {
    setSelectedFleet(fleet)
    setFleetModalOpen(true)
  }

  // Xử lý tạo nhà xe mới
  const handleCreateFleet = () => {
    setSelectedFleet(null)
    setFleetModalOpen(true)
  }

  // Xử lý toggle trạng thái - kết nối với API
  // const handleToggleStatus = useCallback(
  //   async (fleetId: string, newStatus: boolean) => {
  //     try {
  //       if (newStatus) {
  //         await activateFleetMutation.mutateAsync(fleetId)
  //       } else {
  //         await deactivateFleetMutation.mutateAsync(fleetId)
  //       }
  //       // Refresh data sau khi cập nhật thành công
  //       refetch()
  //     } catch (error) {
  //       console.error('Error toggling fleet status:', error)
  //       // Có thể hiển thị thông báo lỗi cho user
  //       alert('Không thể thay đổi trạng thái nhà xe. Vui lòng thử lại.')
  //     }
  //   },
  //   [activateFleetMutation, deactivateFleetMutation, refetch],
  // )

  // Thêm STT và sử dụng data thực từ API
  const fleetsWithIndex: Array<FleetWithIndex> = fleets.map((fleet, index) => ({
    ...fleet,
    stt: (currentPage - 1) * pageSize + index + 1,
    phoneNumber: '0988854511', // Mock data - có thể thay bằng data thực nếu API có
    vehicleCount: fleet.busCount || 0, // Sử dụng busCount từ API
    isActive: fleet.is_active, // Sử dụng trạng thái thực từ API
  }))

  // Định nghĩa cột bảng theo design Figma
  const columns: Array<ColumnDef<FleetWithIndex>> = [
    {
      id: 'actions',
      header: 'Thao tác',
      cell: ({ row }) => (
        <div className="flex gap-2 pl-4">
          <Button
            size="sm"
            variant="secondary"
            onClick={(e) => {
              e.stopPropagation()
              handleEditFleet(row.original)
            }}
          >
            <Edit className="h-4 w-4" />
          </Button>
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'actions',
      header: 'STT',
      cell: ({ row }) => <span className="pl-2">{row.original.stt}</span>,
      enableSorting: false, // Bỏ sort cho cột STT
    },
    {
      accessorKey: 'images',
      header: 'Ảnh xe',
      cell: ({ row }) => {
        const fleet = row.original
        return fleet.images && fleet.images.length > 0 ? (
          <div className="flex items-center">
            <img
              src={fleet.images[0].sizes.thumbnail}
              alt={fleet.name}
              className="w-12 h-12 min-w-12 min-h-12 rounded-lg object-cover"
              onError={(e) => {
                // Xử lý lỗi hiển thị ảnh - Task STT 5
                const target = e.target as HTMLImageElement
                target.style.display = 'none'
                // Hiển thị placeholder khi ảnh lỗi
                const placeholder =
                  target.nextElementSibling as HTMLElement | null
                if (placeholder) {
                  placeholder.style.display = 'flex'
                }
              }}
            />
            <div className="hidden items-center justify-center w-12 h-12 rounded-lg bg-gray-100">
              <Image className="h-6 w-6 text-gray-400" />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-gray-100">
            <Image className="h-6 w-6 text-gray-400" />
          </div>
        )
      },
      enableSorting: false, // Bỏ sort cho cột ảnh xe
    },
    {
      accessorKey: 'name',
      header: 'Tên nhà xe',
      cell: ({ row }) => <span>{row.original.name}</span>,
      enableSorting: false, // Bỏ sort cho cột tên nhà xe
    },
    {
      accessorKey: 'phoneNumber',
      header: 'Số điện thoại',
      cell: ({ row }) => <span>{row.original.phone_number || '-'}</span>,
      enableSorting: false, // Bỏ sort cho cột số điện thoại
    },
    {
      accessorKey: 'vehicleCount',
      header: 'Số lượng xe',
      cell: ({ row }) => (
        <span className="pl-10">{row.original.vehicleCount}</span>
      ),
      // size: 100,
      enableSorting: false, // Bỏ sort cho cột số lượng xe
    },
    {
      accessorKey: 'isActive',
      header: 'Trạng thái',
      cell: ({ row }) => (
        <StatusBadge
          text={row.original.is_active ? 'Hoạt động' : 'Tạm dừng'}
          color={row.original.is_active ? 'text-[#4264DF]' : 'text-[#F37B38]'}
        />
      ),
      enableSorting: false,
      // size: 50,
    },
  ]

  // Xử lý áp dụng filter từ TableFilters
  const handleApplyFilters = (localValues: Record<string, unknown>) => {
    setSearchTerm((localValues.search as string) || '')
  }

  return (
    <div className="flex flex-1 h-full flex-col">
      {/* Header section - sticky */}
      <div className="flex-shrink-0 bg-white px-5 pt-5">
        {/* Header theo design Figma */}
        <div className="flex justify-between items-center mb-2">
          <div className="flex flex-col justify-between gap-§">
            <h1 className="text-2xl font-extrabold text-gray-900">
              Quản lý nhà xe
            </h1>
            <p className="text-base font-normal text-[#5C5C5C]">
              Tổng <span className="font-bold">{pagination?.total || 0}</span>{' '}
              đầu xe
            </p>
          </div>
          <Button
            onClick={handleCreateFleet}
            className="cursor-pointer font-extrabold text-base"
          >
            <Plus className="h-4 w-4" />
            Thêm nhà xe
          </Button>
        </div>

        {/* Header Filter theo design Figma */}
        <div className="flex justify-between items-center gap-4 mb-1">
          {/* Sử dụng TableFilters thay cho Input tìm kiếm */}
          <TableFilters
            filters={filterConfigs}
            values={{ search: searchTerm }}
            onChange={(value) => setSearchTerm(value || '')}
            onReset={() => setSearchTerm('')}
            onApply={handleApplyFilters}
          />
          {/* Bỏ dropdown Trạng thái theo task STT 4 */}
        </div>
      </div>

      {/* Main content area - flexible height */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Error messages - fixed height */}
        <div className="flex-shrink-0">
          {/* Error state - chỉ hiển thị khi có lỗi */}
          {isError && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error.message ||
                  'Không thể tải danh sách nhà xe. Vui lòng thử lại.'}
              </AlertDescription>
            </Alert>
          )}

          {/* Delete feedback */}
          {deleteFleetMutation.isError && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {deleteFleetMutation.error.message ||
                  'Không thể xóa nhà xe. Vui lòng thử lại.'}
              </AlertDescription>
            </Alert>
          )}

          {/* Status toggle feedback */}
          {(activateFleetMutation.isError ||
            deactivateFleetMutation.isError) && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {activateFleetMutation.error?.message ||
                  deactivateFleetMutation.error?.message ||
                  'Không thể thay đổi trạng thái nhà xe. Vui lòng thử lại.'}
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Data Table - chiếm toàn bộ không gian còn lại */}
        <div className="flex-1 min-h-0 px-5 overflow-y-auto overflow-x-auto">
          <DataTable<FleetWithIndex>
            data={fleetsWithIndex}
            columns={columns}
            isLoading={isLoading}
            emptyMessage={
              searchTerm
                ? 'Không tìm thấy nhà xe nào phù hợp với tiêu chí tìm kiếm'
                : 'Chưa có nhà xe nào. Tạo nhà xe đầu tiên để bắt đầu.'
            }
            onRowClick={handleRowClick}
            pagination={pagination}
            getRowId={(fleet) => fleet.id}
            tableRowHeaderStyle="bg-white"
            heightContent="flex-1 min-h-0 overflow-auto"
            heightTable="h-[calc(100vh-190px)]"
          />
        </div>

        {/* Modal nhà xe (tạo mới + chỉnh sửa) */}
        <FleetModal
          isOpen={fleetModalOpen}
          onClose={() => {
            setFleetModalOpen(false)
            setSelectedFleet(null)
          }}
          fleet={selectedFleet}
          onSuccess={refetch}
        />
      </div>
    </div>
  )
}
