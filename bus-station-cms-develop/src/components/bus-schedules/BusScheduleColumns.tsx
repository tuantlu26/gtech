import { Edit, PlusCircle } from 'lucide-react'
import StatusBadge from '../ui/StatusBadge'
import type { ColumnDef } from '@tanstack/react-table'
import type { BusSchedule } from '@/types/bus-schedule.types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  formatDayOfWeek,
  formatDaysOfWeekWithFullWeek,
  formatMultipleDaysOfWeek,
} from '@/utils/dateFormatter'

interface GetScheduleColumnsProps {
  onCreateDropoff: (scheduleId: string) => void
  onEditSchedule: (schedule: BusSchedule) => void
}

// Định nghĩa columns cho bảng lịch trình
export const getScheduleColumns = ({
  onCreateDropoff,
  onEditSchedule,
}: GetScheduleColumnsProps): Array<ColumnDef<BusSchedule>> => {
  return [
    {
      accessorKey: 'departurePlace.name',
      header: 'Điểm xuất phát',
      cell: ({ row }) => (
        <div className="text-sm font-medium">
          {row.original.departure_place?.name || 'Bến xe Yên Sở'}
        </div>
      ),
      enableSorting: false,
      size: 220,
    },
    {
      accessorKey: 'departureTime',
      header: 'Thời gian khởi hành',
      cell: ({ row }) => {
        const schedule = row.original

        // Kiểm tra xem có days_of_week array không
        const daysDisplay =
          schedule.days_of_week && schedule.days_of_week.length > 0
            ? formatDaysOfWeekWithFullWeek(schedule.days_of_week, 2)
            : formatDayOfWeek(schedule.day_of_week)

        // Nếu có nhiều hơn 2 ngày và không phải cả tuần, hiển thị tooltip với danh sách đầy đủ
        const allDays = [0, 1, 2, 3, 4, 5, 6]
        const isFullWeek =
          schedule.days_of_week &&
          schedule.days_of_week.length === 7 &&
          allDays.every((day) => schedule.days_of_week!.includes(day))
        const showTooltip =
          schedule.days_of_week &&
          schedule.days_of_week.length > 2 &&
          !isFullWeek

        return (
          <div className="text-md">
            {showTooltip ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="cursor-help">
                    {schedule.days_of_week ? daysDisplay : 'Không xác định'}
                    {' - '}
                    {schedule.departure_time}
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{formatMultipleDaysOfWeek(schedule.days_of_week!)}</p>
                </TooltipContent>
              </Tooltip>
            ) : (
              <div className="">
                {schedule.days_of_week ? daysDisplay : 'Không xác định'}
                {' - '}
                {schedule.departure_time}
              </div>
            )}
          </div>
        )
      },
      enableSorting: false,
      size: 250,
    },
    {
      accessorKey: 'availableSeats',
      header: 'Chỗ ngồi',
      cell: ({ row }) => (
        <Badge
          className="text-sm"
          variant={row.original.available_seats > 0 ? 'default' : 'destructive'}
        >
          {row.original.available_seats} chỗ
        </Badge>
      ),
      enableSorting: false,
      size: 100,
    },
    {
      accessorKey: 'isActive',
      header: 'Trạng thái',
      cell: ({ row }) => (
        <StatusBadge
          text={row.original.is_active ? 'Hoạt động' : 'Tạm dừng'}
          color={row.original.is_active ? '#4264DF' : '#F37B38'}
        />
      ),
      enableSorting: false,
      size: 120,
    },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="secondary"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={(e) => {
                  e.stopPropagation()
                  onCreateDropoff(row.original.id)
                }}
              >
                <PlusCircle className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Thêm điểm dừng</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="secondary"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={(e) => {
                  e.stopPropagation()
                  onEditSchedule(row.original)
                }}
              >
                <Edit className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Sửa</p>
            </TooltipContent>
          </Tooltip>
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
      size: 120,
    },
  ]
}
