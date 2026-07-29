import { Info } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import type { RevenueSummaryData } from '@/lib/parking-service/types/revenue-summary.types'
import { formatCurrency } from '@/utils/currencyFormatter'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

// Tạo columns cho "Theo nhóm định danh" (category 0)
export const createIdentityGroupColumns = (
  currentPage: number = 1,
  pageSize: number = 10,
): Array<ColumnDef<RevenueSummaryData>> => [
  {
    id: 'select',
    header: '#',
    cell: ({ row }) => {
      const index = row.index
      return (
        <p className="text-sm font-semibold">
          {(currentPage - 1) * pageSize + index + 1}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'name',
    header: 'Nhóm định danh',
    cell: ({ row }) => {
      const name = String(row.getValue('name'))

      return <p className="font-medium text-gray-600 text-sm">{name}</p>
    },
    enableSorting: false,
  },
  {
    accessorKey: 'totalCount',
    header: () => <p className="text-center w-full">Số lượt ra</p>,
    cell: ({ row }) => {
      const count = Number(row.getValue('totalCount'))
      return (
        <p className="text-center font-semibold underline text-sm text-blue-600">
          {count.toLocaleString()}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'totalAmount',
    header: () => <p className="text-center w-full">Tổng doanh thu</p>,
    cell: ({ row }) => {
      const amount = Number(row.getValue('totalAmount'))
      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(amount)}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'discountAmount',
    header: () => <p className="text-center w-full">Giảm giá</p>,
    cell: ({ row }) => {
      const discount = Number(row.getValue('discountAmount'))
      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(discount)}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'actualAmount',
    header: () => (
      <div className="flex justify-center items-center gap-x-1 w-full">
        <p>Doanh thu thực</p>
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="h-4 w-4 text-blue-400 " />
          </TooltipTrigger>
          <TooltipContent className="text-sm font-medium">
            Doanh thu thực = Tổng trả trước (Các xe đã ra) + Tổng thu tại bốt
          </TooltipContent>
        </Tooltip>
      </div>
    ),
    cell: ({ row }) => {
      const actual = Number(row.getValue('actualAmount'))

      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(actual)}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    id: 'prePayment',
    header: () => (
      <div className="text-center">
        <div className="font-semibold text-sm text-[#118d57]">Trả trước</div>
        <div className="grid grid-cols-4 gap-1 mt-1 text-sm">
          <span>Tiền mặt</span>
          <span>QR Vimo</span>
          <span>Thẻ NH</span>
          <span>EPASS</span>
        </div>
      </div>
    ),
    cell: ({ row }) => {
      const prePayment = row.original.prePayment
      return (
        <div className="grid grid-cols-4 gap-1 text-center text-sm font-bold text-[#118d57]">
          <p>{formatCurrency(prePayment?.cash || 0)}</p>
          <p>{formatCurrency(prePayment?.qrVimo || 0)}</p>
          <p>{formatCurrency(prePayment?.card || 0)}</p>
          <p>{formatCurrency(prePayment?.epass || 0)}</p>
        </div>
      )
    },
  },
  {
    id: 'exitPayment',
    header: () => (
      <div className="text-center">
        <div className="font-semibold text-sm text-[#006c9c]">Thu tại bốt</div>
        <div className="grid grid-cols-4 gap-1 mt-1 text-sm">
          <span>Tiền mặt</span>
          <span>QR Vimo</span>
          <span>Thẻ NH</span>
          <span>EPASS</span>
        </div>
      </div>
    ),
    cell: ({ row }) => {
      const exitPayment = row.original.exitPayment
      return (
        <div className="grid grid-cols-4 gap-1 text-center text-sm font-bold text-[#006c9c]">
          <p>{formatCurrency(exitPayment?.cash || 0)}</p>
          <p>{formatCurrency(exitPayment?.qrVimo || 0)}</p>
          <p>{formatCurrency(exitPayment?.card || 0)}</p>
          <p>{formatCurrency(exitPayment?.epass || 0)}</p>
        </div>
      )
    },
  },
]

// Tạo columns cho "Theo làn" (category 1)
export const createLaneColumns = (
  currentPage: number = 1,
  pageSize: number = 10,
): Array<ColumnDef<RevenueSummaryData>> => [
  {
    id: 'select',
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
    accessorKey: 'name',
    header: 'Làn',
    cell: ({ row }) => {
      const name = String(row.getValue('name'))

      return <span className="font-medium text-gray-600 text-sm">{name}</span>
    },
    enableSorting: false,
  },
  {
    accessorKey: 'totalCount',
    header: () => <p className="text-center w-full">Số lượt ra</p>,
    cell: ({ row }) => {
      const count = Number(row.getValue('totalCount'))
      return (
        <p className="text-center font-semibold underline text-sm text-blue-600">
          {count.toLocaleString()}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'totalAmount',
    header: () => <p className="text-center w-full">Tổng doanh thu</p>,
    cell: ({ row }) => {
      const amount = Number(row.getValue('totalAmount'))
      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(amount)}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'discountAmount',
    header: () => <p className="text-center w-full">Giảm giá</p>,
    cell: ({ row }) => {
      const discount = Number(row.getValue('discountAmount'))
      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(discount)}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'actualAmount',
    header: () => (
      <div className="flex justify-center items-center gap-x-1 w-full">
        <p>Doanh thu thực</p>
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="h-4 w-4 text-blue-400 " />
          </TooltipTrigger>
          <TooltipContent className="text-sm font-medium">
            Doanh thu thực = Tổng trả trước (Các xe đã ra) + Tổng thu tại bốt
          </TooltipContent>
        </Tooltip>
      </div>
    ),
    cell: ({ row }) => {
      const actual = Number(row.getValue('actualAmount'))
      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(actual)}
        </p>
      )
    },
    size: 120,
  },
  {
    id: 'prePayment',
    header: () => (
      <div className="text-center">
        <div className="font-semibold text-sm text-[#118d57]">Trả trước</div>
        <div className="grid grid-cols-4 gap-1 mt-1 text-sm">
          <span>Tiền mặt</span>
          <span>QR Vimo</span>
          <span>Thẻ NH</span>
          <span>EPASS</span>
        </div>
      </div>
    ),
    cell: ({ row }) => {
      const prePayment = row.original.prePayment
      return (
        <div className="grid grid-cols-4 gap-1 text-center text-sm font-bold text-[#118d57]">
          <p>{formatCurrency(prePayment?.cash || 0)}</p>
          <p>{formatCurrency(prePayment?.qrVimo || 0)}</p>
          <p>{formatCurrency(prePayment?.card || 0)}</p>
          <p>{formatCurrency(prePayment?.epass || 0)}</p>
        </div>
      )
    },
  },
  {
    id: 'exitPayment',
    header: () => (
      <div className="text-center">
        <div className="font-semibold text-sm text-[#006c9c]">Thu tại bốt</div>
        <div className="grid grid-cols-4 gap-1 mt-1 text-sm">
          <span>Tiền mặt</span>
          <span>QR Vimo</span>
          <span>Thẻ NH</span>
          <span>EPASS</span>
        </div>
      </div>
    ),
    cell: ({ row }) => {
      const exitPayment = row.original.exitPayment
      return (
        <div className="grid grid-cols-4 gap-1 text-center text-sm font-bold text-[#006c9c]">
          <p>{formatCurrency(exitPayment?.cash || 0)}</p>
          <p>{formatCurrency(exitPayment?.qrVimo || 0)}</p>
          <p>{formatCurrency(exitPayment?.card || 0)}</p>
          <p>{formatCurrency(exitPayment?.epass || 0)}</p>
        </div>
      )
    },
  },
]

// Tạo columns cho "Theo người dùng" (category 2)
export const createUserColumns = (
  currentPage: number = 1,
  pageSize: number = 10,
): Array<ColumnDef<RevenueSummaryData>> => [
  {
    id: 'select',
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
    accessorKey: 'name',
    header: 'Người dùng',
    cell: ({ row }) => {
      const name = String(row.getValue('name'))

      return <span className="font-bold text-gray-600 text-sm">{name}</span>
    },
    enableSorting: false,
  },
  {
    accessorKey: 'totalCount',
    header: () => <p className="text-center w-full">Số lượt ra</p>,
    cell: ({ row }) => {
      const count = Number(row.getValue('totalCount'))
      return (
        <p className="text-center font-semibold underline text-sm text-blue-600">
          {count.toLocaleString()}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'totalAmount',
    header: () => <p className="text-center w-full">Tổng doanh thu</p>,
    cell: ({ row }) => {
      const amount = Number(row.getValue('totalAmount'))
      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(amount)}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'discountAmount',
    header: () => <p className="text-center w-full">Giảm giá</p>,
    cell: ({ row }) => {
      const discount = Number(row.getValue('discountAmount'))
      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(discount)}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'actualAmount',
    header: () => (
      <div className="flex justify-center items-center gap-x-1 w-full">
        <p>Doanh thu thực</p>
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="h-4 w-4 text-blue-400 " />
          </TooltipTrigger>
          <TooltipContent className="text-sm font-medium">
            Doanh thu thực = Tổng trả trước (Các xe đã ra) + Tổng thu tại bốt
          </TooltipContent>
        </Tooltip>
      </div>
    ),
    cell: ({ row }) => {
      const actual = Number(row.getValue('actualAmount'))
      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(actual)}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    id: 'prePayment',
    header: () => (
      <div className="text-center">
        <div className="font-semibold text-sm text-[#118d57]">Trả trước</div>
        <div className="grid grid-cols-4 gap-1 mt-1 text-sm">
          <span>Tiền mặt</span>
          <span>QR Vimo</span>
          <span>Thẻ NH</span>
          <span>EPASS</span>
        </div>
      </div>
    ),
    cell: ({ row }) => {
      const prePayment = row.original.prePayment
      return (
        <div className="grid grid-cols-4 gap-1 text-center text-sm font-bold text-[#118d57]">
          <p>{formatCurrency(prePayment?.cash || 0)}</p>
          <p>{formatCurrency(prePayment?.qrVimo || 0)}</p>
          <p>{formatCurrency(prePayment?.card || 0)}</p>
          <p>{formatCurrency(prePayment?.epass || 0)}</p>
        </div>
      )
    },
  },
  {
    id: 'exitPayment',
    header: () => (
      <div className="text-center">
        <div className="font-semibold text-sm text-[#006c9c]">Thu tại bốt</div>
        <div className="grid grid-cols-4 gap-1 mt-1 text-sm">
          <span>Tiền mặt</span>
          <span>QR Vimo</span>
          <span>Thẻ NH</span>
          <span>EPASS</span>
        </div>
      </div>
    ),
    cell: ({ row }) => {
      const exitPayment = row.original.exitPayment
      return (
        <div className="grid grid-cols-4 gap-1 text-center text-sm font-bold text-[#006c9c]">
          <p>{formatCurrency(exitPayment?.cash || 0)}</p>
          <p>{formatCurrency(exitPayment?.qrVimo || 0)}</p>
          <p>{formatCurrency(exitPayment?.card || 0)}</p>
          <p>{formatCurrency(exitPayment?.epass || 0)}</p>
        </div>
      )
    },
  },
]

// Tạo columns cho "Theo phí gửi xe" (category 3)
export const createParkingFeeColumns = (
  currentPage: number = 1,
  pageSize: number = 10,
): Array<ColumnDef<RevenueSummaryData>> => [
  {
    id: 'select',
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
    accessorKey: 'name',
    header: 'Nhóm định danh',
    cell: ({ row }) => {
      const name = String(row.getValue('name'))

      return <p className="font-medium text-gray-600 text-sm">{name}</p>
    },
    enableSorting: false,
  },
  {
    accessorKey: 'totalCount',
    header: () => <p className="text-center w-full">Phí</p>,
    cell: ({ row }) => {
      const count = Number(row.getValue('totalCount'))
      return (
        <div className="text-center font-semibold underline text-sm text-blue-600">
          {count.toLocaleString()}
        </div>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'totalAmount',
    header: () => <p className="text-center w-full">Số lượt ra</p>,
    cell: ({ row }) => {
      const amount = Number(row.getValue('totalAmount'))
      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(amount)}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'discountAmount',
    header: () => <p className="text-center w-full">Tổng doanh thu</p>,
    cell: ({ row }) => {
      const discount = Number(row.getValue('discountAmount'))
      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(discount)}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'actualAmount',
    header: () => <p className="text-center w-full">Giảm giá</p>,
    cell: ({ row }) => {
      const actual = Number(row.getValue('actualAmount'))
      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(actual)}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'actualAmount',
    header: () => (
      <div className="flex justify-center items-center gap-x-1 w-full">
        <p>Doanh thu thực</p>
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="h-4 w-4 text-blue-400 " />
          </TooltipTrigger>
          <TooltipContent className="text-sm font-medium">
            Doanh thu thực = Tổng trả trước (Các xe đã ra) + Tổng thu tại bốt
          </TooltipContent>
        </Tooltip>
      </div>
    ),
    cell: ({ row }) => {
      const actual = Number(row.getValue('actualAmount'))

      return (
        <p className="text-center font-semibold text-sm">
          {formatCurrency(actual)}
        </p>
      )
    },
    enableSorting: false,
  },

  {
    id: 'prePayment',
    header: () => (
      <div className="text-center">
        <div className="font-semibold text-sm text-[#118d57]">Trả trước</div>
        <div className="grid grid-cols-4 gap-1 mt-1 text-sm">
          <span>Tiền mặt</span>
          <span>QR Vimo</span>
          <span>Thẻ NH</span>
          <span>EPASS</span>
        </div>
      </div>
    ),
    cell: ({ row }) => {
      const prePayment = row.original.prePayment
      return (
        <div className="grid grid-cols-4 gap-1 text-center text-sm font-bold text-[#118d57]">
          <p>{formatCurrency(prePayment?.cash || 0)}</p>
          <p>{formatCurrency(prePayment?.qrVimo || 0)}</p>
          <p>{formatCurrency(prePayment?.card || 0)}</p>
          <p>{formatCurrency(prePayment?.epass || 0)}</p>
        </div>
      )
    },
  },
  {
    id: 'exitPayment',
    header: () => (
      <div className="text-center">
        <div className="font-semibold text-sm text-[#006c9c]">Thu tại bốt</div>
        <div className="grid grid-cols-4 gap-1 mt-1 text-sm">
          <span>Tiền mặt</span>
          <span>QR Vimo</span>
          <span>Thẻ NH</span>
          <span>EPASS</span>
        </div>
      </div>
    ),
    cell: ({ row }) => {
      const exitPayment = row.original.exitPayment
      return (
        <div className="grid grid-cols-4 gap-1 text-center text-sm font-bold text-[#006c9c]">
          <p>{formatCurrency(exitPayment?.cash || 0)}</p>
          <p>{formatCurrency(exitPayment?.qrVimo || 0)}</p>
          <p>{formatCurrency(exitPayment?.card || 0)}</p>
          <p>{formatCurrency(exitPayment?.epass || 0)}</p>
        </div>
      )
    },
  },
]
