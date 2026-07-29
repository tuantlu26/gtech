import { Pencil, Trash2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { vi } from 'date-fns/locale'
import type { ColumnDef } from '@tanstack/react-table'
import type { CustomerCollection } from '@/lib/parking-service/types/customer.types'
import { DataTable } from '@/components/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface Props {
  data: Array<CustomerCollection>
  customerGroups?: Array<CustomerCollection>
  isLoading?: boolean
  onEdit: (item: CustomerCollection) => void
  onDelete: (id: string) => void
}

// Utility function để format ngày
const formatDate = (dateString: string) => {
  try {
    return formatDistanceToNow(new Date(dateString), {
      addSuffix: true,
      locale: vi,
    })
  } catch {
    return dateString
  }
}

const columns = (
  onEdit: (item: CustomerCollection) => void,
  onDelete: (id: string) => void,
  customerGroups?: Array<CustomerCollection>,
): Array<ColumnDef<CustomerCollection>> => [
  {
    id: 'actions',
    header: 'Thao tác',
    cell: ({ row }) => {
      const item = row.original
      return (
        <div className="flex gap-2">
          <Button
            size="icon"
            variant="secondary"
            onClick={() => onEdit(item)}
            aria-label="Sửa"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            onClick={() => onDelete(item.id!)}
            aria-label="Xoá"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )
    },
    enableSorting: false,
    enableHiding: false,
    size: 100,
  },
  {
    accessorKey: 'name',
    header: 'Tên nhóm',
    cell: ({ getValue }) => {
      const name = getValue<string>()
      return <div className="font-medium text-sm text-gray-900">{name}</div>
    },
  },
  {
    accessorKey: 'code',
    header: 'Mã',
    cell: ({ getValue }) => {
      const code = getValue<string>()
      return <Badge>{code}</Badge>
    },
  },
  {
    accessorKey: 'parentId',
    header: 'Nhóm cha',
    cell: ({ getValue }) => {
      const parentId = getValue<string | undefined>()

      if (!parentId) {
        return <span className="text-gray-400 text-sm">Nhóm gốc</span>
      }

      // Tìm tên nhóm cha từ parentId
      const parentGroup = customerGroups?.find((group) => group.id === parentId)
      const parentName = parentGroup?.name || parentId

      return <Badge>{parentName}</Badge>
    },
  },
  {
    accessorKey: 'autoRenewal',
    header: 'Gia hạn tự động',
    cell: ({ getValue }) => {
      const days = getValue<number>()
      return <Badge variant="secondary">{days} ngày</Badge>
    },
  },
  {
    accessorKey: 'created_utc',
    header: 'Ngày tạo',
    cell: ({ getValue }) => {
      const date = getValue<string | undefined>()
      return date ? (
        <span className="text-sm text-gray-600">{formatDate(date)}</span>
      ) : (
        <span className="text-gray-400 text-sm">-</span>
      )
    },
  },
]

const CustomerGroupTable = ({
  data,
  customerGroups,
  isLoading,
  onEdit,
  onDelete,
}: Props) => {
  return (
    <DataTable
      data={data as Array<unknown> as Array<Record<string, unknown>>}
      columns={columns(onEdit, onDelete, customerGroups) as any}
      isLoading={isLoading}
      emptyMessage="Không có nhóm khách hàng nào"
      heightContent="h-[calc(100vh-280px)]"
    />
  )
}

export default CustomerGroupTable
