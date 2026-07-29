import { Image } from 'lucide-react'
import {
  getVehicleTypeColor,
  getVehicleTypeLabel,
} from '../vehicles/VehicleTableColumns'
import StatusBadge from '../ui/StatusBadge'
import type { ColumnDef } from '@tanstack/react-table'
import type { Alarm } from '@/lib/parking-service/types/alarm.types'
import { formatDate, formatTime } from '@/utils/dateFormatter'
import { ALARM_TYPES } from '@/lib/parking-service/types/alarm.types'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

// Mapping cho nguồn tạo
const createdByMap = {
  'Mobile Application': { label: 'App di động', color: 'text-blue-600' },
  System: { label: 'Hệ thống', color: 'text-green-600' },
  Manual: { label: 'Thủ công', color: 'text-orange-600' },
}

interface AlarmTableActions {
  onViewDetail: (alarm: Alarm) => void
}

/**
 * Hook để tạo columns cho alarm table
 */
export function useAlarmTableColumns(
  actions: AlarmTableActions,
  currentPage: number,
  pageSize: number,
): Array<ColumnDef<Alarm>> {
  return [
    {
      id: 'select',
      accessorKey: 'index',
      header: '#',
      cell: ({ row }) => {
        const index = row.index
        return (
          <p className="text-sm">{(currentPage - 1) * pageSize + index + 1}</p>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'createdUtc',
      header: 'Ngày tạo',
      cell: ({ row }) => {
        const date = row.original.createdUtc

        if (!date) return '-'

        try {
          return (
            <div>
              <p className="text-sm font-semibold">{formatDate(date)}</p>
              <p className="text-sm font-semibold">{formatTime(date)}</p>
            </div>
          )
        } catch {
          return '-'
        }
      },
      enableSorting: false,
    },

    {
      accessorKey: 'accessKey',
      header: 'Định danh',
      cell: ({ row }) => {
        const accessKey = row.original.accessKey

        return accessKey?.name && accessKey?.code ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <div className="font-semibold text-sm truncate">
                  {accessKey?.name}
                </div>
                <div className="text-xs font-medium text-gray-500">
                  {accessKey?.code}
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              Tên: {accessKey?.name}
            </TooltipContent>
          </Tooltip>
        ) : (
          '-'
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'device',
      header: 'Nhóm định danh',
      cell: ({ row }) => {
        const accessKey = row.original.accessKey

        return accessKey?.name ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <div className="font-semibold text-sm">
                  {accessKey?.collection?.name}
                </div>
                <div
                  className={`text-xs font-medium text-gray-500 ${getVehicleTypeColor(
                    accessKey?.collection?.vehicleType,
                  )}`}
                >
                  {getVehicleTypeLabel(accessKey?.collection?.vehicleType)}
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <div className="text-sm font-medium">
                <div>Tên: {accessKey?.collection?.name}</div>
                <div>
                  Loại xe:{' '}
                  {getVehicleTypeLabel(accessKey?.collection?.vehicleType)}
                </div>
              </div>
            </TooltipContent>
          </Tooltip>
        ) : (
          '-'
        )
      },
      meta: { size: 160 },
      enableSorting: false,
    },
    {
      accessorKey: 'customer',
      header: 'Khách hàng',
      cell: ({ row }) => {
        const customer = row.original.accessKey?.customer
        return customer?.name ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="font-semibold text-sm">{customer?.name}</p>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              {customer?.name}
            </TooltipContent>
          </Tooltip>
        ) : (
          '-'
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'code',
      header: 'Cảnh báo',
      meta: { size: 160 }, // Cột này rộng gấp đôi
      cell: ({ row }) => {
        const code = parseInt(row.original.code)
        const alarmType = ALARM_TYPES[code as keyof typeof ALARM_TYPES]

        return (
          <StatusBadge
            text={alarmType.label}
            color={alarmType.color.replace('bg-', 'text-')}
          />
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'lane',
      header: () => <p className="w-full">Làn</p>,
      cell: ({ row }) => {
        const lane = row.original.device?.name
        // Tạm thời hiển thị "Vào" theo UI
        return <StatusBadge text={lane} color="text-green-800" />
      },
      enableSorting: false,
    },
    {
      accessorKey: 'plateNumber',
      meta: { size: 160 },
      header: 'Biển số nhận dạng',
      cell: ({ row }) => {
        const plateNumber = row.original.plateNumber
        return plateNumber ? (
          <div className="font-medium text-sm">{plateNumber}</div>
        ) : (
          '-'
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'note',
      header: 'Mô tả',
      cell: ({ row }) => {
        const note = row.original.note

        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="truncate text-sm font-semibold">{note}</div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              {note}
            </TooltipContent>
          </Tooltip>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'createdBy',
      header: 'Người tạo',
      cell: ({ row }) => {
        const createdBy = row.original.createdBy
        const createdByConfig =
          createdByMap[createdBy as keyof typeof createdByMap]
        return (
          <div
            className={`font-semibold text-sm ${createdByConfig?.color || 'text-gray-600'}`}
          >
            {createdByConfig?.label || createdBy}
          </div>
        )
      },
      enableSorting: false,
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => {
        const alarm = row.original

        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="default"
                size="sm"
                onClick={() => actions.onViewDetail(alarm)}
                className="bg-[#e6eaed] hover:bg-white cursor-pointer w-fit"
              >
                <Image className="h-4 w-4 text-black " />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm font-semibold">Xem chi tiết</p>
            </TooltipContent>
          </Tooltip>
        )
      },
      enableSorting: false,
    },
  ]
}
