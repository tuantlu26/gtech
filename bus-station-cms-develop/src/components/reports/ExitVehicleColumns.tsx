import { Image } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import type { Exit } from '@/lib/parking-service/types/entry-exit.types'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { formatDateShort, formatTime } from '@/utils/dateFormatter'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/utils/currencyFormatter'

// Helper function để tính thời lượng giữa 2 thời gian
function calculateDuration(entryTime: string, exitTime: string): string {
  try {
    const entryDate = new Date(entryTime)
    const exitDate = new Date(exitTime)
    const diffMs = exitDate.getTime() - entryDate.getTime()
    const diffSeconds = Math.floor(diffMs / 1000)
    const diffMinutes = Math.floor(diffSeconds / 60)
    const diffHours = Math.floor(diffMinutes / 60)

    if (diffHours > 0) {
      return `${diffHours} giờ`
    } else if (diffMinutes > 0) {
      return `${diffMinutes} phút`
    } else {
      return `${diffSeconds} giây`
    }
  } catch {
    return '-'
  }
}

// Interface cho action handlers
interface ExitVehicleActionHandlers {
  onViewDetail: (exit: Exit) => void
}

// Interface cho pagination parameters
interface ExitVehicleColumnsProps {
  currentPage: number
  pageSize: number
  handlers: ExitVehicleActionHandlers
}

// Function để tạo columns với action handlers và pagination
export const createExitVehicleColumns = ({
  currentPage,
  pageSize,
  handlers,
}: ExitVehicleColumnsProps): Array<ColumnDef<Exit>> => [
  {
    id: 'select',
    header: '#',
    cell: ({ row }) => {
      const index = row.index
      return (
        <p className="text-sm text-gray-600">
          {(currentPage - 1) * pageSize + index + 1}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'entry.plateNumber',
    header: 'BSX vào',
    cell: ({ row }) => (
      <div className="font-medium text-sm">
        {row.original.entry.plateNumber || '-'}
      </div>
    ),
    enableSorting: false,
  },
  {
    accessorKey: 'plateNumber',
    header: 'BSX ra',
    cell: ({ row }) => (
      <div className="font-medium text-sm">
        {row.getValue('plateNumber') || '-'}
      </div>
    ),
    enableSorting: false,
  },
  {
    accessorKey: 'accessKey.name',
    header: 'Định danh',
    cell: ({ row }) => (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="cursor-pointer">
            <p className="truncate text-sm font-semibold">
              {row.original.accessKey.name || '-'}
            </p>
            <p className="text-xs font-bold text-gray-500">
              {row.original.accessKey.code || '-'}
            </p>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <div className="space-y-1 text-sm">
            <p>
              <span className="font-medium">Tên:</span>{' '}
              {row.original.accessKey.name || 'Không có'}
            </p>
            <p>
              <span className="font-medium">Mã:</span>{' '}
              {row.original.accessKey.code || 'Không có'}
            </p>
          </div>
        </TooltipContent>
      </Tooltip>
    ),
    enableSorting: false,
  },
  {
    accessorKey: 'accessKey.collection.name',
    header: 'Nhóm định danh',
    cell: ({ row }) => {
      const vehicleTypeMap = {
        0: 'Ô tô',
        1: 'Xe máy',
        2: 'Xe đạp',
      }
      const collectionName = row.original.accessKey.collection.name || '-'

      const vehicleType =
        vehicleTypeMap[
          row.original.accessKey.collection.vehicleType as 0 | 1 | 2
        ] || 'Không xác định'

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="font-semibold text-sm cursor-pointer">
              <p>{collectionName}</p>
              <p className="text-xs font-bold text-[#08979c] truncate">
                {vehicleType}
              </p>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="space-y-1">
              <p className="text-sm">
                <span className="font-medium">Tên nhóm:</span> {collectionName}
              </p>
              <p className="text-sm">
                <span className="font-medium">Loại phương tiện:</span>{' '}
                {vehicleType}
              </p>
            </div>
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'customer.name',
    header: 'Khách hàng',
    cell: ({ row }) => {
      const customer = row.original.customer

      return customer?.name ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="text-sm font-semibold cursor-pointer">
              {customer?.name}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-sm">{customer?.name}</p>
          </TooltipContent>
        </Tooltip>
      ) : (
        <p className="text-sm">-</p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'invoice',
    header: 'Hóa đơn',
    cell: () => (
      <div className="text-sm text-gray-600 font-semibold">
        {/* Placeholder - implement invoice logic */}-
      </div>
    ),
    enableSorting: false,
  },
  {
    accessorKey: 'createdBy',
    header: 'Người tạo',
    cell: ({ row }) => (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="text-sm font-semibold cursor-pointer">
            {row.getValue('createdBy') || '-'}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-sm">{row.getValue('createdBy') || 'Không có'}</p>
        </TooltipContent>
      </Tooltip>
    ),
    enableSorting: false,
  },
  {
    accessorKey: 'device',
    header: 'Làn',
    cell: ({ row }) => {
      const exit = row.original
      const exitDevice = exit.device?.name || '-'
      const entryDevice = exit.entry?.device?.name || '-'

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="text-sm font-medium cursor-pointer">
              <div className="text-green-600 font-bold">{entryDevice}</div>
              <div className="text-red-600 font-bold">{exitDevice}</div>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="space-y-1">
              <p className="text-sm">
                <span className="font-medium">Làn vào:</span> {entryDevice}
              </p>
              <p className="text-sm">
                <span className="font-medium">Làn ra:</span> {exitDevice}
              </p>
            </div>
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'entry.createdUtc',
    header: 'Giờ vào',
    cell: ({ row }) => {
      const entryTime = row.original.entry?.createdUtc
      if (!entryTime) return <div className="text-sm font-semibold">-</div>

      return (
        <div className="text-sm font-semibold">
          <div>{formatDateShort(entryTime)}</div>
          <div className="text-xs text-gray-500">{formatTime(entryTime)}</div>
        </div>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'createdUtc',
    header: 'Giờ ra',
    cell: ({ row }) => {
      const exitTime: any = row.getValue('createdUtc')
      if (!exitTime) return <div className="text-sm font-semibold">-</div>

      return (
        <div className="text-sm font-semibold">
          <div>{formatDateShort(exitTime)}</div>
          <div className="text-xs text-gray-500">{formatTime(exitTime)}</div>
        </div>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'duration',
    header: 'Thời lượng',
    cell: ({ row }) => {
      const entryTime = row.original.entry?.createdUtc
      const exitTime = row.original.createdUtc
      const duration =
        entryTime && exitTime ? calculateDuration(entryTime, exitTime) : '-'

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="text-sm text-gray-600 font-semibold cursor-pointer">
              {duration}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-sm">{duration}</p>
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'amount',
    header: 'Phí',
    cell: ({ row }) => {
      const amount = row.original.amount || 0
      const discountAmount = row.original.discountAmount || 0
      const finalAmount = amount - discountAmount

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="text-sm font-semibold cursor-pointer">
              {discountAmount > 0 ? (
                <div>
                  <p className="text-xs text-gray-500 line-through">
                    {formatCurrency(amount)}
                  </p>
                  <p className="text-green-600">
                    + {formatCurrency(finalAmount)}
                  </p>
                </div>
              ) : (
                <p className="text-green-600">+ {formatCurrency(amount)}</p>
              )}
            </div>
          </TooltipTrigger>
          <TooltipContent className="bg-black">
            <p className="text-sm font-bold font-mulish text-white">
              Chi tiết thanh toán
            </p>
            <p className="text-sm font-bold font-mulish">
              Tổng phí:
              <span className="ml-4">{formatCurrency(amount)}</span>
            </p>
            <p className="text-sm font-bold font-mulish">
              Giảm giá:
              <span className="ml-4">{formatCurrency(discountAmount)}</span>
            </p>
            <p className="flex flex-row text-sm font-bold font-mulish">
              Phải trả khi ra:
              <p className="text-red-600 font-bold font-mulish ml-4">
                {formatCurrency(finalAmount)}
              </p>
            </p>
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'note',
    header: 'Ghi chú',
    cell: ({ row }) => {
      const note = row.original.note || '-'

      return (
        <div className="text-sm font-medium text-gray-700 max-w-32">
          {note ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="truncate cursor-pointer">{note}</p>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-sm max-w-xs break-words">{note}</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <span className="text-gray-400">-</span>
          )}
        </div>
      )
    },
    enableSorting: false,
  },
  {
    id: 'actions',
    header: 'Thao tác',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="default"
              size="sm"
              onClick={() => handlers.onViewDetail(row.original)}
              className="bg-[#e6eaed] hover:bg-white cursor-pointer"
            >
              <Image className="h-4 w-4 text-black" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Xem chi tiết</p>
          </TooltipContent>
        </Tooltip>
      </div>
    ),
    enableSorting: false,
  },
]
