import React, { useCallback, useMemo, useState } from 'react'
import {
  Clock,
  DollarSign,
  MapPin,
  Navigation,
  Plus,
  Search,
} from 'lucide-react'
import { BusDropoffModal } from './BusDropoffModal'
import type { BusDropoff } from '@/types/bus-dropoff.types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DataTable } from '@/components/table/DataTable'
import { useBusDropoffs, useDeleteBusDropoff } from '@/hooks/useBusDropoffs'
import { formatCurrency } from '@/utils/currencyFormatter'

interface BusDropoffManagementProps {
  busId: string
  scheduleId: string
  departureDate?: string
  title?: string
}

// Component chính quản lý điểm dừng xe buýt
export const BusDropoffManagement = React.memo<BusDropoffManagementProps>(
  ({ busId, scheduleId, departureDate, title = 'Quản lý điểm dừng' }) => {
    // State management
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [selectedDropoff, setSelectedDropoff] = useState<BusDropoff | null>(
      null,
    )
    const [searchTerm, setSearchTerm] = useState('')

    // Hooks
    const {
      data: dropoffs = [],
      isLoading,
      error,
    } = useBusDropoffs(busId, scheduleId, departureDate)
    const deleteDropoffMutation = useDeleteBusDropoff()

    // Memoized filtered data
    const filteredDropoffs = useMemo(() => {
      if (!searchTerm) return dropoffs

      return dropoffs.filter(
        (dropoff) =>
          dropoff.location_name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          dropoff.arrival_place?.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
      )
    }, [dropoffs, searchTerm])

    // Event handlers
    const handleCreateDropoff = useCallback(() => {
      setSelectedDropoff(null)
      setIsModalOpen(true)
    }, [])

    const handleEditDropoff = useCallback((dropoff: BusDropoff) => {
      setSelectedDropoff(dropoff)
      setIsModalOpen(true)
    }, [])

    const handleDeleteDropoff = useCallback(
      async (dropoffId: string) => {
        if (confirm('Bạn có chắc chắn muốn xóa điểm dừng này?')) {
          await deleteDropoffMutation.mutateAsync({
            busId,
            scheduleId,
            dropoffId,
          })
        }
      },
      [deleteDropoffMutation, busId, scheduleId],
    )

    const handleSearchChange = useCallback((value: string) => {
      setSearchTerm(value)
    }, [])

    // Table columns definition
    const columns = useMemo(
      () => [
        {
          accessorKey: 'dropoffOrder',
          header: 'Thứ tự',
          cell: ({ row }: { row: { original: BusDropoff } }) => (
            <Badge variant="outline" className="w-fit">
              #{row.original.dropoff_order}
            </Badge>
          ),
        },
        {
          accessorKey: 'location',
          header: 'Điểm dừng',
          cell: ({ row }: { row: { original: BusDropoff } }) => (
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground mt-1 flex-shrink-0" />
              <div>
                <div className="font-medium">
                  {row.original.arrival_place?.name || 'N/A'}
                </div>
                {row.original.location_name && (
                  <div className="text-sm text-muted-foreground">
                    {row.original.location_name}
                  </div>
                )}
              </div>
            </div>
          ),
        },
        {
          accessorKey: 'arrivalTime',
          header: 'Thời gian đến',
          cell: ({ row }: { row: { original: BusDropoff } }) => (
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div className="text-sm">
                <div>{row.original.arrival_time || 'N/A'}</div>
                {row.original.arrival_date && (
                  <div className="text-xs text-muted-foreground">
                    {row.original.arrival_date}
                  </div>
                )}
              </div>
            </div>
          ),
        },
        {
          accessorKey: 'duration',
          header: 'Thời gian di chuyển',
          cell: ({ row }: { row: { original: BusDropoff } }) => (
            <div className="text-sm">{row.original.duration_minutes} phút</div>
          ),
        },
        {
          accessorKey: 'ticketPrice',
          header: 'Giá vé',
          cell: ({ row }: { row: { original: BusDropoff } }) => (
            <div className="flex items-center gap-1 text-sm">
              <DollarSign className="h-3 w-3" />
              {formatCurrency(row.original.ticket_price || 0)}
            </div>
          ),
        },
        {
          accessorKey: 'status',
          header: 'Trạng thái',
          cell: ({ row }: { row: { original: BusDropoff } }) => (
            <Badge variant={row.original.is_active ? 'default' : 'secondary'}>
              {row.original.is_active ? 'Hoạt động' : 'Tạm dừng'}
            </Badge>
          ),
        },
        {
          id: 'actions',
          header: 'Thao tác',
          cell: ({ row }: { row: { original: BusDropoff } }) => (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleEditDropoff(row.original)}
              >
                Sửa
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleDeleteDropoff(row.original.id)}
                disabled={deleteDropoffMutation.isPending}
              >
                Xóa
              </Button>
            </div>
          ),
        },
      ],
      [handleEditDropoff, handleDeleteDropoff, deleteDropoffMutation.isPending],
    )

    if (error) {
      return (
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-destructive">
              Lỗi khi tải dữ liệu: {error.message}
            </div>
          </CardContent>
        </Card>
      )
    }

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Navigation className="h-5 w-5" />
              {title}
            </h2>
            <p className="text-muted-foreground">
              Quản lý các điểm dừng trên tuyến đường
            </p>
          </div>
          <Button
            onClick={handleCreateDropoff}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Thêm điểm dừng
          </Button>
        </div>

        {/* Search & Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tìm kiếm điểm dừng</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Tìm theo tên điểm dừng, địa điểm..."
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>Tổng: {dropoffs.length} điểm</span>
                <span>
                  Hoạt động: {dropoffs.filter((d) => d.is_active).length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card>
          <CardContent className="p-0">
            <DataTable
              columns={columns as any}
              data={filteredDropoffs as any}
              isLoading={isLoading}
              emptyMessage="Không có điểm dừng nào"
            />
          </CardContent>
        </Card>

        {/* Modal */}
        <BusDropoffModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          dropoff={selectedDropoff}
          busId={busId}
          scheduleId={scheduleId}
        />
      </div>
    )
  },
)

BusDropoffManagement.displayName = 'BusDropoffManagement'
