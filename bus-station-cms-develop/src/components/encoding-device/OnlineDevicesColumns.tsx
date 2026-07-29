import { Plus } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import type { OnlineDevice } from '@/types/encoding-device.types'
import type { TableAction } from '@/components/table/types'
import { Badge } from '@/components/ui/badge'

// Column định nghĩa cho online devices table
export const onlineDevicesColumns: Array<ColumnDef<OnlineDevice>> = [
  {
    accessorKey: 'deviceAddress',
    header: 'Địa chỉ thiết bị',
    cell: ({ row }) => (
      <div className="font-medium text-left">
        {String(row.getValue('deviceAddress'))}
      </div>
    ),
  },
  {
    accessorKey: 'serialNo',
    header: 'Số Serial',
    cell: ({ row }) => (
      <div className="text-left">{String(row.getValue('serialNo'))}</div>
    ),
  },
  {
    accessorKey: 'devicePort',
    header: () => <div className="text-center">Cổng thiết bị</div>,
    cell: ({ row }) => (
      <div className="text-center">{Number(row.getValue('devicePort'))}</div>
    ),
  },
  {
    accessorKey: 'httpPort',
    header: () => <div className="text-center">Cổng HTTP</div>,
    cell: ({ row }) => (
      <div className="text-center">
        {Number(row.getValue('httpPort')) || '--'}
      </div>
    ),
  },
  {
    accessorKey: 'subnetMask',
    header: 'Subnet Mask',
    cell: ({ row }) => (
      <div className="text-left">
        {String(row.getValue('subnetMask')) || '--'}
      </div>
    ),
  },
  {
    accessorKey: 'gateway',
    header: 'Gateway',
    cell: ({ row }) => (
      <div className="text-left">{String(row.getValue('gateway')) || '--'}</div>
    ),
  },
  {
    id: 'status',
    header: () => <div className="text-center">Trạng thái</div>,
    cell: ({ row }) => {
      const { activated, added } = row.original
      return (
        <div className="flex justify-center">
          {added ? (
            <Badge variant="default" className="text-xs">
              Đã thêm
            </Badge>
          ) : activated ? (
            <Badge variant="secondary" className="text-xs">
              Đã kích hoạt
            </Badge>
          ) : (
            <Badge variant="outline" className="text-xs">
              Chưa kích hoạt
            </Badge>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: 'usedDHCP',
    header: () => <div className="text-center">Sử dụng DHCP</div>,
    cell: ({ row }) => (
      <div className="text-center">
        {row.getValue('usedDHCP') ? 'Có' : 'Không'}
      </div>
    ),
  },
]

// Actions cho online devices
export const getOnlineDeviceActions = (
  onAddDevice: (device: OnlineDevice) => void,
): ((device: OnlineDevice) => Array<TableAction<OnlineDevice>>) => {
  return (device: OnlineDevice) => [
    {
      label: 'Thêm',
      icon: <Plus className="h-3 w-3" />,
      variant: 'outline',
      size: 'sm',
      onClick: () => onAddDevice(device),
      disabled: device.added,
    },
  ]
}
