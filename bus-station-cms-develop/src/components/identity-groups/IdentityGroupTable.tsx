import { Check, Pencil, Trash2, X } from 'lucide-react'
import * as React from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import type { IdentityGroupSimple } from './IdentityGroupFormDialog'
import { DataTable } from '@/components/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface Props {
  data: Array<IdentityGroupSimple>
  isLoading?: boolean
  onEdit: (item: IdentityGroupSimple) => void
  onDelete: (id: string) => void
}

// Mapping value -> label cho các trường select
const TYPE_MAP: { [key: string]: string } = {
  monthly: 'Tháng',
  daily: 'Ngày',
  vip: 'VIP',
}
const VEHICLE_TYPE_MAP: { [key: string]: string } = {
  bicycle: 'Xe đạp',
  car: 'Ô tô',
  motorcycle: 'Xe máy',
}
const PLATE_COMPARISON_LEVEL_MAP: { [key: string]: string } = {
  exact: 'exact',
  partial: 'Một phần',
  none: 'Không kiểm tra',
  exactly: 'Chính xác',
}
const COMPARISON_METHOD_MAP: { [key: string]: string } = {
  compare_all: 'compare_all',
  compare_front: 'So sánh phía trước',
  both: 'So sánh tất cả',
  BOTH: 'So sánh tất cả',
  entry_plate_number: 'Chỉ so sánh biển số vào',
  ENTRY_PLATE_NUMBER: 'Chỉ so sánh biển số vào',
  system_plate_number: 'Chỉ so sánh biển số phương tiện',
  SYSTEM_PLATE_NUMBER: 'Chỉ so sánh biển số phương tiện',
}
// const AUTO_RECOGNITION_TIMING_MAP: { [key: string]: string } = {
//   when_entering: 'Khi vào',
//   when_exiting: 'Khi ra',
// }

const columns: Array<ColumnDef<IdentityGroupSimple>> = [
  {
    id: 'select',
    header: '#',
    cell: ({ row }) => <p className="text-sm font-semibold">{row.index + 1}</p>,
    enableSorting: false,
  },
  {
    accessorKey: 'group_name',
    header: 'Tên',
    cell: ({ getValue }) => {
      const code = getValue<string>()

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="text-sm font-semibold truncate">{code}</p>
          </TooltipTrigger>
          <TooltipContent className="text-sm font-medium">
            {code}
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'code',
    header: () => <div className="whitespace-nowrap">Mã</div>,
    cell: ({ getValue }) => {
      const code = getValue<string>()

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="text-sm truncate font-medium">{code}</p>
          </TooltipTrigger>
          <TooltipContent className="text-sm font-medium">
            {code}
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
  // {
  //   accessorKey: 'description',
  //   header: 'Mô tả',
  //   cell: ({ getValue }) => {
  //     const code = getValue<string>()

  //     return (
  //       <Tooltip>
  //         <TooltipTrigger asChild>
  //           <p className="text-sm truncate">{code}</p>
  //         </TooltipTrigger>
  //         <TooltipContent>
  //           <p>{code}</p>
  //         </TooltipContent>
  //       </Tooltip>
  //     )
  //   },
  // },
  {
    accessorKey: 'type',
    header: () => <p className="text-center w-full">Loại</p>,
    cell: ({ getValue }) => {
      const type = getValue<string>()

      // Mapping type -> variant cho Badge
      const getVariant = (type: string) => {
        switch (type) {
          case 'monthly':
            return 'default'
          case 'daily':
            return 'outline'
          case 'vip':
            return 'secondary'
          default:
            return 'outline'
        }
      }

      return (
        <div className="text-center">
          <Badge variant={getVariant(type.toLowerCase())} className="text-xs">
            {TYPE_MAP[type.toLowerCase()]}
          </Badge>
        </div>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'vehicle_type',
    header: () => <p className="text-center w-full">Loại phương tiện</p>,
    cell: ({ getValue }) => (
      <div className="flex items-center justify-center">
        <Badge variant="secondary">
          {VEHICLE_TYPE_MAP[getValue<string>()] || getValue<string>()}
        </Badge>
      </div>
    ),
    enableSorting: false,
  },
  {
    accessorKey: 'plate_comparison_level',
    header: 'Mức độ so sánh',
    cell: ({ getValue }) => {
      const value = getValue<string>().toLowerCase()
      const text = PLATE_COMPARISON_LEVEL_MAP[value]

      // Mapping màu sắc cho từng trạng thái
      const getColorClass = (level: string) => {
        switch (level) {
          case 'exactly':
            return 'bg-green-500' // Xanh lá cho chính xác
          case 'exact':
          case 'none':
            return 'bg-red-500' // Đỏ cho không kiểm tra
          default:
            return 'bg-gray-500' // Màu mặc định
        }
      }

      return (
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${getColorClass(value)}`} />
          <p className="text-sm font-medium">{text}</p>
        </div>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'comparison_method',
    header: 'Cách thức so sánh',
    cell: ({ getValue }) => {
      const value = getValue<string>()
      const text = COMPARISON_METHOD_MAP[value] || getValue<string>()

      const getColorClass = (level: string) => {
        switch (level) {
          case 'both':
          case 'BOTH':
            return 'bg-orange-500' // Cam cho so sánh tất cả
          case 'compare_all':
            return 'bg-blue-500' // Xanh dương cho compare all
          case 'entry_plate_number':
          case 'ENTRY_PLATE_NUMBER':
            return 'bg-green-500' // Xanh lá cho chỉ so sánh biển vào
          case 'system_plate_number':
          case 'SYSTEM_PLATE_NUMBER':
            return 'bg-purple-500' // Tím cho chỉ so sánh biển phương tiện
          default:
            return 'bg-gray-500' // Màu mặc định
        }
      }

      return (
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${getColorClass(value)}`} />
          <p className="text-sm font-medium">{text}</p>
        </div>
      )
    },
    enableSorting: false,
  },
  // {
  //   accessorKey: 'auto_recognition_timing',
  //   header: 'Thời điểm nhận diện',
  //   cell: ({ getValue }) => {
  //     const arr = getValue<Array<string>>()
  //     return (
  //       <div className="flex flex-wrap gap-1">
  //         {arr.length > 0
  //           ? arr.map((v) => (
  //               <Badge key={v} variant="outline" className="text-xs">
  //                 {AUTO_RECOGNITION_TIMING_MAP[v] || v}
  //               </Badge>
  //             ))
  //           : '-'}
  //       </div>
  //     )
  //   },
  // },
  {
    accessorKey: 'is_active',
    header: () => <p className="text-center w-full">TT</p>,
    cell: ({ getValue }) => (
      <div className="flex justify-center">
        {getValue<boolean>() ? (
          <div className="size-5 rounded-full bg-green-500 flex items-center justify-center">
            <Check className="size-3 text-white" />
          </div>
        ) : (
          <div className="size-5 rounded-full bg-red-500 flex items-center justify-center">
            <X className="size-3 text-white" />
          </div>
        )}
      </div>
    ),
    enableSorting: false,
  },
  {
    id: 'actions',
    enableSorting: false,
    enableHiding: false,
    meta: {
      width: 100,
    },
  },
]

const IdentityGroupTable = ({ data, isLoading, onEdit, onDelete }: Props) => {
  // Clone columns để inject action handlers
  const tableColumns = React.useMemo(() => {
    return columns.map((col) => {
      if (col.id === 'actions') {
        return {
          ...col,
          cell: ({ row }: any) => {
            const item = row.original as IdentityGroupSimple
            return (
              <div className="flex gap-2">
                <Button
                  size="icon"
                  variant="secondary"
                  onClick={() => item.id && onEdit(item)}
                  aria-label="Sửa"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="secondary"
                  onClick={() => item.id && onDelete(item.id)}
                  aria-label="Xoá"
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            )
          },
        }
      }
      return col
    }) as Array<ColumnDef<Record<string, unknown>>> // cast for DataTable
  }, [onEdit, onDelete])

  return (
    <DataTable
      data={data as unknown as Array<Record<string, unknown>>}
      columns={tableColumns}
      isLoading={isLoading}
      emptyMessage="Không có dữ liệu"
      heightContent="h-[calc(100vh-250px)]"
    />
  )
}
export default IdentityGroupTable
