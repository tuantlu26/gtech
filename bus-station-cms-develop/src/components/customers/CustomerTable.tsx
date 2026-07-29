import { Pencil, Trash2 } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'

import type { Customer } from '@/lib/parking-service/types/customer.types'
import type { TablePaginationProps } from '@/components/table/types'
import { DataTable } from '@/components/table'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface Props {
  data: Array<Customer>
  isLoading?: boolean
  onEdit: (item: Customer) => void
  onDelete: (id: Customer) => void
  pagination?: TablePaginationProps
}

const columns = (
  onEdit: (item: Customer) => void,
  onDelete: (id: Customer) => void,
  currentPage: number,
  pageSize: number,
): Array<ColumnDef<Customer>> => [
  {
    id: 'select',
    header: '#',
    cell: ({ row }: { row: any }) => (
      <p className="text-sm font-semibold text-gray-900">
        {(currentPage - 1) * pageSize + row.index + 1}
      </p>
    ),
    enableSorting: false,
  },
  {
    accessorKey: 'name',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="cursor-default">Tên</p>
        </TooltipTrigger>
        <TooltipContent className="font-medium text-sm">Tên</TooltipContent>
      </Tooltip>
    ),
    cell: ({ getValue }) => {
      const name = getValue<string>()
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="font-semibold text-sm text-gray-900 truncate">
              {name}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{name}</p>
          </TooltipContent>
        </Tooltip>
      )
    },
  },
  {
    accessorKey: 'code',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="cursor-default">Mã</p>
        </TooltipTrigger>
        <TooltipContent className="font-medium text-sm">Mã</TooltipContent>
      </Tooltip>
    ),
    cell: ({ getValue }) => {
      const code = getValue<string>()
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="font-medium text-sm text-gray-900">{code}</p>
          </TooltipTrigger>
          <TooltipContent className="font-medium text-sm">
            {code}
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },

  {
    accessorKey: 'phoneNumber',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="cursor-default">Số điện thoại</span>
        </TooltipTrigger>
        <TooltipContent className="font-medium text-sm">
          Số điện thoại
        </TooltipContent>
      </Tooltip>
    ),
    cell: ({ getValue }) => {
      const phoneNumber = getValue<string | undefined>()
      return phoneNumber ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="text-sm font-medium text-gray-900">
              {phoneNumber}
            </span>
          </TooltipTrigger>
          <TooltipContent className="font-medium text-sm">
            {phoneNumber}
          </TooltipContent>
        </Tooltip>
      ) : (
        <span className="text-gray-400 text-sm">-</span>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'address',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="cursor-default">Địa chỉ</span>
        </TooltipTrigger>
        <TooltipContent className="font-medium text-sm">Địa chỉ</TooltipContent>
      </Tooltip>
    ),
    cell: ({ getValue }) => {
      const address = getValue<string | undefined>()
      return address ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="text-sm font-medium text-gray-700 truncate">
              {address}
            </span>
          </TooltipTrigger>
          <TooltipContent className="font-medium text-sm">
            {address}
          </TooltipContent>
        </Tooltip>
      ) : (
        <span className="text-gray-400 text-sm">-</span>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'collectionId',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="cursor-default">Nhóm khách hàng</p>
        </TooltipTrigger>
        <TooltipContent className="font-medium text-sm">
          Nhóm khách hàng
        </TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      // Sử dụng collection object có sẵn trong data thay vì tìm từ customerGroups
      const collection = row.original.collection

      if (!collection) {
        return <span className="text-gray-400 text-sm">-</span>
      }

      const groupName = collection.name

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="text-sm font-semibold text-gray-900">{groupName}</p>
          </TooltipTrigger>
          <TooltipContent className="font-medium text-sm">
            {groupName}
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const item = row.original
      return (
        <div className="flex gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant="secondary"
                onClick={() => onEdit(item)}
                aria-label="Sửa"
                className="h-8 w-8 cursor-pointer"
              >
                <Pencil className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="font-medium text-sm">
              Cập nhật hoặc xem chi tiết
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant="secondary"
                onClick={() => onDelete(item)}
                aria-label="Xoá"
                className="h-8 w-8 cursor-pointer text-red-500 hover:text-white"
              >
                <Trash2 className="size-4 " />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="font-medium text-sm">Xoá</TooltipContent>
          </Tooltip>
        </div>
      )
    },
  },
]

const CustomerTable = ({
  data,
  isLoading,
  onEdit,
  onDelete,
  pagination,
}: Props) => {
  return (
    <DataTable
      data={data as Array<unknown> as Array<Record<string, unknown>>}
      columns={
        columns(
          onEdit,
          onDelete,
          pagination?.current || 1,
          pagination?.pageSize || 10,
        ) as any
      }
      isLoading={isLoading}
      emptyMessage="Không có khách hàng nào"
      pagination={pagination}
      manualPagination={true}
      heightTable="h-[calc(100vh-180px)]"
    />
  )
}

export default CustomerTable
