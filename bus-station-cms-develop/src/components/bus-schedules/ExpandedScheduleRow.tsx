import React, { useMemo, useState } from 'react'
import { Edit, MapPin, Trash2 } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import type { BusDropoff } from '@/types/bus-dropoff.types'
import type { BusSchedule } from '@/types/bus-schedule.types'
import { Button } from '@/components/ui/button'
import { DragDropTable } from '@/components/table/DragDropTable'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useBusDropoffs } from '@/hooks/useBusDropoffs'
import { formatDurationMinutes } from '@/utils/dateFormatter'

interface ExpandedScheduleRowProps {
  schedule: BusSchedule
  busId?: string
  onEditDropoff: (dropoff: BusDropoff, scheduleId: string) => void
  onDeleteDropoff: (dropoffId: string, scheduleId: string) => void
  onReorderDropoffs: (
    reorderedDropoffs: Array<BusDropoff>,
    scheduleId: string,
  ) => void
}

// Component hiển thị danh sách điểm dừng của một lịch trình
export const ExpandedScheduleRow = React.memo<ExpandedScheduleRowProps>(
  ({ schedule, busId, onEditDropoff, onDeleteDropoff, onReorderDropoffs }) => {
    const { data: dropoffs = [] } = useBusDropoffs(busId || '', schedule.id)

    // State quản lý dialog confirm xóa
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
    const [dropoffToDelete, setDropoffToDelete] = useState<BusDropoff | null>(
      null,
    )

    // Sắp xếp dropoffs theo thứ tự
    const sortedDropoffs = useMemo(() => {
      return [...dropoffs].sort((a, b) => a.dropoff_order - b.dropoff_order)
    }, [dropoffs])

    // Hàm xử lý khi nhấn nút xóa
    const handleDeleteClick = (dropoff: BusDropoff) => {
      setDropoffToDelete(dropoff)
      setDeleteConfirmOpen(true)
    }

    // Hàm xác nhận xóa
    const handleConfirmDelete = () => {
      if (dropoffToDelete) {
        onDeleteDropoff(dropoffToDelete.id, schedule.id)
        setDeleteConfirmOpen(false)
        setDropoffToDelete(null)
      }
    }

    // Hàm hủy xóa
    const handleCancelDelete = () => {
      setDeleteConfirmOpen(false)
      setDropoffToDelete(null)
    }

    // Định nghĩa columns cho bảng điểm dừng
    const dropoffColumns = useMemo<Array<ColumnDef<BusDropoff>>>(() => {
      return [
        {
          accessorKey: 'arrivalPlace.name',
          header: 'Điểm dừng',
          cell: ({ row }) => (
            <div className="flex items-start gap-2 w-[195px]">
              <MapPin className="h-4 w-4 text-orange-500 mt-1 flex-shrink-0" />
              <div>
                <div className="font-medium text-sm">
                  {row.original.arrival_place?.name || 'N/A'}
                </div>
                {row.original.location_name && (
                  <div className="text-xs text-muted-foreground">
                    {row.original.location_name}
                  </div>
                )}
              </div>
            </div>
          ),
          enableSorting: false,
          size: 150,
        },
        {
          accessorKey: 'arrivalTime',
          header: 'Thời gian di chuyển',
          cell: ({ row }) => (
            <div className="text-md pl-2">
              {formatDurationMinutes(row.original.duration_minutes)}
            </div>
          ),
          enableSorting: false,
          size: 100,
        },
        {
          id: 'empty2',
          header: '',
          cell: () => <div className="w-[450px]"></div>,
          enableSorting: false,
          enableHiding: false,
          size: 200,
        },
        {
          id: 'actions',
          header: 'Thao tác',
          cell: ({ row }) => (
            <div className="flex items-center gap-1 w-[100px] pl-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => onEditDropoff(row.original, schedule.id)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Sửa</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    onClick={() => handleDeleteClick(row.original)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Xóa</p>
                </TooltipContent>
              </Tooltip>
            </div>
          ),
          enableSorting: false,
          enableHiding: false,
          size: 200, // Căn lề với cột "Thao tác" của bảng lịch trình
        },
      ]
    }, [onEditDropoff, schedule.id])

    return (
      <>
        <div className="p-2 pt-0 mb-2 relative overflow-hidden">
          {/* DragDropTable với tối ưu hóa: giới hạn drag trong phạm vi bảng */}
          <DragDropTable<BusDropoff>
            data={sortedDropoffs}
            columns={dropoffColumns}
            onReorder={(reorderedData) => {
              onReorderDropoffs(reorderedData, schedule.id)
            }}
            getRowId={(item) => item.id}
            emptyMessage="Chưa có điểm dừng nào"
            tableHeaderStyle="border-0"
            tableStyle="border-0 rounded-none"
            // getRowClassName={() => 'border-b-1 border-b-gray-200'}
            disableHorizontalDrag={true}
            restrictToContainer={true}
          />
        </div>

        {/* Alert Dialog xác nhận xóa */}
        <AlertDialog
          open={deleteConfirmOpen}
          onOpenChange={setDeleteConfirmOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xóa điểm dừng</AlertDialogTitle>
              <AlertDialogDescription>
                Bạn có chắc chắn muốn xóa điểm dừng{' '}
                <span className="font-semibold">
                  {dropoffToDelete?.location_name || 'này'}
                </span>{' '}
                không? Hành động này không thể hoàn tác.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={handleCancelDelete}>
                Hủy
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmDelete}
                className="bg-destructive hover:bg-destructive/90 text-white"
              >
                Xóa
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    )
  },
)

ExpandedScheduleRow.displayName = 'ExpandedScheduleRow'
