import {
  STATUS_OPTIONS,
  TYPE_OPTIONS,
} from './IdentityClassificationFormDialog'
import type { ColumnDef } from '@tanstack/react-table'
import type { IdentityClassification } from '@/hooks/useIdentityClassifications'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { formatDate, formatTime } from '@/utils/dateFormatter'
import StatusBadge from '@/components/ui/StatusBadge'

interface IdentityPageColumnsProps {
  currentPage: number
  pageSize: number
  onEdit: (item: IdentityClassification) => void
}

export const createIdentityPageColumns = ({
  currentPage,
  pageSize,
  onEdit,
}: IdentityPageColumnsProps): Array<ColumnDef<IdentityClassification>> => [
  {
    id: 'select',
    header: '#',
    cell: ({ row }) => {
      const index = row.index
      return (
        <div className="text-sm font-semibold">
          {(currentPage - 1) * pageSize + index + 1}
        </div>
      )
    },
    enableSorting: false,
    meta: {
      size: 60, // Cột số thứ tự chỉ cần width nhỏ
    },
  },
  {
    accessorKey: 'name',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p>Tên</p>
        </TooltipTrigger>
        <TooltipContent>Tên</TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const name = row.getValue('name')
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="text-sm font-semibold line-clamp-2">{String(name)}</p>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-sm font-medium">{String(name)}</p>
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
    meta: {
      size: 200, // Tên thường dài nên cần width lớn
    },
  },
  {
    accessorKey: 'code',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p>Mã</p>
        </TooltipTrigger>
        <TooltipContent>Mã</TooltipContent>
      </Tooltip>
    ),
    enableSorting: false,
    cell: ({ row }) => {
      const code = row.getValue('code')
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="text-sm font-medium">{String(code)}</p>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-sm font-medium">{String(code)}</p>
          </TooltipContent>
        </Tooltip>
      )
    },
    meta: {
      size: 100, // Mã thường ngắn
    },
  },
  {
    accessorKey: 'type',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="w-full text-center">Loại</p>
        </TooltipTrigger>
        <TooltipContent className="font-medium text-sm">Loại</TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const type = row.getValue('type')
      const typeOption = TYPE_OPTIONS.find((opt) => opt.value === type)
      return (
        <div className="flex justify-center">
          <StatusBadge
            text={typeOption?.label || String(type)}
            color={
              type === 1
                ? 'text-yellow-500'
                : type === 0
                  ? 'text-blue-500'
                  : 'text-pink-500'
            }
          />
        </div>
      )
    },
    enableSorting: false,
    meta: {
      size: 100, // Loại thường là text ngắn
    },
  },
  {
    accessorKey: 'collection',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="line-clamp-2">Nhóm định danh</p>
        </TooltipTrigger>
        <TooltipContent className="font-medium text-sm">
          Nhóm định danh
        </TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const collection = row.getValue('collection')
      return (
        <div>
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="font-semibold text-sm text-blue-600 truncate">
                {(collection as { name: string }).name || '-'}
              </p>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm font-medium">
                {(collection as { name: string }).name || '-'}
              </p>
            </TooltipContent>
          </Tooltip>
          <p className="text-xs font-semibold text-gray-500">
            {(collection as { vehicleType: number }).vehicleType === 0
              ? 'ô tô'
              : (collection as { vehicleType: number }).vehicleType === 1
                ? 'xe máy'
                : (collection as { vehicleType: number }).vehicleType === 2
                  ? 'xe đạp'
                  : ''}
          </p>
        </div>
      )
    },
    enableSorting: false,
    meta: {
      size: 180, // Nhóm định danh có thể dài
    },
  },
  {
    accessorKey: 'note',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p>Ghi chú</p>
        </TooltipTrigger>
        <TooltipContent>Ghi chú</TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const note = row.getValue('note')
      return note ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="text-sm font-medium line-clamp-2">{String(note)}</p>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-sm font-medium max-w-xs">{String(note)}</p>
          </TooltipContent>
        </Tooltip>
      ) : (
        '-'
      )
    },
    enableSorting: false,
    meta: {
      size: 200, // Ghi chú có thể dài
    },
  },
  {
    accessorKey: 'status',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="text-center w-full">Trạng thái</p>
        </TooltipTrigger>
        <TooltipContent>Trạng thái</TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const status = row.getValue('status')
      const statusOption = STATUS_OPTIONS.find((opt) => opt.value === status)
      const statusColor = () => {
        if (status === 1) return '#4264DF'
        if (status === 0) return 'text-red-500'
        return 'text-yellow-500'
      }
      return (
        <div className="flex justify-center">
          <StatusBadge
            text={statusOption?.label || String(status)}
            color={statusColor()}
          />
        </div>
      )
    },
    enableSorting: false,
    meta: {
      size: 120, // Trạng thái ngắn
    },
  },
  {
    id: 'vehicleCount',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="text-right w-full line-clamp-2">Phương tiện liên kết</p>
        </TooltipTrigger>
        <TooltipContent>Phương tiện liên kết</TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const item = row.original
      const vehicleCount = item.metrics?.length || 0
      return (
        <div className="flex justify-end">
          <Button
            variant="link"
            size="sm"
            onClick={() => onEdit(item)}
            className="font-semibold text-sm cursor-pointer"
          >
            {vehicleCount} xe
          </Button>
        </div>
      )
    },
    enableSorting: false,
    meta: {
      size: 140, // Số lượng xe ngắn
    },
  },
  {
    accessorKey: 'updatedUtc',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p>Cập nhật lần cuối</p>
        </TooltipTrigger>
        <TooltipContent>Cập nhật lần cuối</TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const updatedUtc = row.getValue('updatedUtc')
      if (!updatedUtc) return '-'

      return (
        <div className="text-sm font-medium">
          {formatDate(updatedUtc as string)}
          <br />
          {formatTime(updatedUtc as string)}
        </div>
      )
    },
    meta: {
      size: 150, // Ngày giờ cần width vừa đủ
    },
  },
  // {
  //   id: 'actions',
  //   cell: ({ row }) => {
  //     const item = row.original
  //     return (
  //       <div className="flex gap-x-2">
  //         <Tooltip>
  //           <TooltipTrigger asChild>
  //             <Button
  //               variant="secondary"
  //               size="sm"
  //               onClick={() => onEdit(item)}
  //               className="cursor-pointer"
  //             >
  //               <Edit className="size-4" />
  //             </Button>
  //           </TooltipTrigger>
  //           <TooltipContent className="font-medium text-sm">
  //             Cập nhật hoặc xem chi tiết
  //           </TooltipContent>
  //         </Tooltip>
  //         <Tooltip>
  //           <TooltipTrigger asChild>
  //             <Button
  //               variant="secondary"
  //               size="sm"
  //               onClick={() => onDelete(item.id)}
  //               className="cursor-pointer "
  //             >
  //               <Trash className="size-4" />
  //             </Button>
  //           </TooltipTrigger>
  //           <TooltipContent className="font-medium text-sm">Xoá</TooltipContent>
  //         </Tooltip>
  //         <Tooltip>
  //           <TooltipTrigger asChild>
  //             <Button
  //               variant="secondary"
  //               size="sm"
  //               onClick={() => onToggleStatus(item)}
  //               className="cursor-pointer"
  //             >
  //               <span>
  //                 {item.status === 1 ? (
  //                   <Lock className="size-4" />
  //                 ) : (
  //                   <Unlock className="size-4" />
  //                 )}
  //               </span>
  //             </Button>
  //           </TooltipTrigger>
  //           <TooltipContent className="font-medium text-sm">
  //             {item.status === 1 ? 'Khoá' : 'Kích hoạt'}
  //           </TooltipContent>
  //         </Tooltip>
  //       </div>
  //     )
  //   },
  //   meta: {
  //     size: 150, // 3 nút action cần width vừa đủ
  //   },
  // },
]
