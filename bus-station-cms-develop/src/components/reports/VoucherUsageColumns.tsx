import { Image } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import type { VoucherUsage } from '@/lib/parking-service/types'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { formatCurrency } from '@/utils/currencyFormatter'
import { formatDateTime } from '@/utils/dateFormatter'

/**
 * Columns định nghĩa cho voucher usage table
 * Updated to match actual API response fields và UI trong hình
 * Bao gồm: #, Biển số, Định danh, Tên voucher, Hình thức giảm giá, Số tiền giảm, Áp dụng bởi, Ngày áp dụng, Action
 */
export const voucherUsageColumns: (
  onViewDetail: (data: VoucherUsage) => void,
) => Array<ColumnDef<VoucherUsage>> = (onViewDetail) => [
  {
    id: 'select',
    header: '#',
    cell: ({ row, table }) => {
      // Tính số thứ tự dựa trên pageIndex và pageSize
      const pageIndex = table.getState().pagination.pageIndex
      const pageSize = table.getState().pagination.pageSize

      return (
        <p className="text-sm font-semibold">
          {pageIndex * pageSize + row.index + 1}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'plateNumber',
    header: 'Biển số',
    cell: ({ row }) => {
      const plateNumber = row.getValue('plateNumber')
      const plateNumberStr = plateNumber ? String(plateNumber) : '-'

      return (
        <div className="font-semibold text-sm text-gray-900">
          {plateNumberStr}
        </div>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'accessKeyName',
    header: () => <div className="w-full">Định danh</div>,
    cell: ({ row }) => {
      const accessKeyName = row.getValue('accessKeyName')
      const accessKeyNameStr = accessKeyName ? String(accessKeyName) : '-'

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="font-semibold">{accessKeyNameStr}</div>
          </TooltipTrigger>
          <TooltipContent className="text-sm font-bold">
            {accessKeyNameStr}
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'voucherTypeName',
    header: 'Tên voucher',
    cell: ({ row }) => {
      const voucherTypeName = row.getValue('voucherTypeName')
      const voucherTypeNameStr = voucherTypeName
        ? String(voucherTypeName)
        : 'N/A'

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="font-bold text-sm text-[#006c9c] cursor-pointer">
              {voucherTypeNameStr}
            </div>
          </TooltipTrigger>
          <TooltipContent className="text-sm font-bold">
            {voucherTypeNameStr}
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'discountType',
    header: 'Hình thức giảm giá',
    cell: ({ row }) => {
      const discountType = row.getValue('discountType')
      const discountTypeStr = discountType ? String(discountType) : ''

      // Hiển thị text theo discountType
      const displayText =
        discountTypeStr === 'cash'
          ? 'Giảm theo số tiền'
          : 'Giảm thời gian gửi xe'

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="text-gray-900">{displayText}</div>
          </TooltipTrigger>
          <TooltipContent className="text-sm font-bold">
            {displayText}
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'amount',
    header: 'Số tiền giảm',
    cell: ({ row }) => {
      const amount = row.getValue('amount')
      const amountNum = amount ? Number(amount) : 0

      return (
        <div className="font-bold text-[#b71d18]">
          {formatCurrency(amountNum)}
        </div>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'createdBy',
    header: 'Áp dụng bởi',
    cell: ({ row }) => {
      const createdBy = row.getValue('createdBy')
      const createdByStr = createdBy ? String(createdBy) : 'N/A'
      return (
        <div className="font-semibold text-gray-700 text-sm">
          {createdByStr}
        </div>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'createdUtc',
    header: 'Ngày áp dụng',
    cell: ({ row }) => {
      const createdUtc = row.getValue('createdUtc')
      const createdUtcStr = createdUtc ? String(createdUtc) : ''

      if (!createdUtcStr) {
        return <div className="text-gray-500">N/A</div>
      }

      try {
        const formattedDate = formatDateTime(createdUtcStr)
        return (
          <div className="font-semibold text-sm text-gray-900">
            {formattedDate}
          </div>
        )
      } catch (error) {
        return <div className="text-gray-500">N/A</div>
      }
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const data = row.original

      return (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onViewDetail(data)}
            title="Xem chi tiết"
            className="cursor-pointer"
          >
            <Image className="h-4 w-4" />
          </Button>
        </div>
      )
    },
  },
]
