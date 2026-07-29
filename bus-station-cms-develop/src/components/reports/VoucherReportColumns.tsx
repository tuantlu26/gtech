import type { ColumnDef } from '@tanstack/react-table'
import type { VoucherReportItem } from '@/hooks/useVoucherReport'

/**
 * Columns definition cho voucher report table
 * Hiển thị: #, Voucher, Đã dùng, Tổng tiền đã giảm
 */
export const voucherReportColumns: Array<ColumnDef<VoucherReportItem>> = [
  // Cột số thứ tự
  {
    header: '#',
    cell: ({ row }) => {
      return <div className="text-sm font-semibold">{row.index + 1}</div>
    },
    enableSorting: false,
  },
  // Cột Voucher
  {
    accessorKey: 'voucherName',
    header: 'Voucher',
    cell: ({ row }) => {
      const voucherName = String(row.getValue('voucherName') || '')
      const percentage = row.original.percentage

      return (
        <div className="font-semibold text-sm">{percentage || voucherName}</div>
      )
    },
    enableSorting: false,
  },
  // Cột Đã dùng
  {
    accessorKey: 'usedCount',
    header: () => <p className="text-right w-full">Đã dùng</p>,
    cell: ({ row }) => {
      const usedCount = Number(row.getValue('usedCount') || 0)

      return (
        <p className="text-blue-600 text-right text-sm font-semibold underline">
          {usedCount}
        </p>
      )
    },
    enableSorting: false,
  },
  // Cột Tổng tiền đã giảm
  {
    accessorKey: 'totalDiscount',
    header: () => <p className="text-right w-full">Tổng tiền đã giảm</p>,
    cell: ({ row }) => {
      const totalDiscount = Number(row.getValue('totalDiscount') || 0)

      return (
        <div className="text-right font-semibold text-sm">
          {totalDiscount.toLocaleString('vi-VN')}
        </div>
      )
    },
    enableSorting: false,
  },
]

/**
 * Columns definition cho user report table
 * Hiển thị: #, Người dùng, Đã dùng, Tổng tiền đã giảm
 */
export const userReportColumns: Array<ColumnDef<VoucherReportItem>> = [
  // Cột số thứ tự
  {
    header: '#',
    cell: ({ row }) => {
      return <div className="font-semibold text-sm">{row.index + 1}</div>
    },
    enableSorting: false,
  },
  // Cột Người dùng
  {
    accessorKey: 'voucherName',
    header: 'Người dùng',
    cell: ({ row }) => {
      const userName = String(row.getValue('voucherName') || '')

      return <div className="font-semibold text-sm">{userName}</div>
    },
    enableSorting: false,
  },
  // Cột Đã dùng
  {
    accessorKey: 'usedCount',
    header: () => <p className="text-right w-full">Đã dùng</p>,
    cell: ({ row }) => {
      const usedCount = Number(row.getValue('usedCount') || 0)

      return (
        <p className="text-blue-600 font-semibold text-sm text-right underline">
          {usedCount}
        </p>
      )
    },
    enableSorting: false,
  },
  // Cột Tổng tiền đã giảm
  {
    accessorKey: 'totalDiscount',
    header: () => <p className="text-right w-full">Tổng tiền đã giảm</p>,
    cell: ({ row }) => {
      const totalDiscount = Number(row.getValue('totalDiscount') || 0)

      return (
        <div className="text-right font-semibold text-sm">
          {totalDiscount.toLocaleString('vi-VN')}
        </div>
      )
    },
    enableSorting: false,
  },
]
