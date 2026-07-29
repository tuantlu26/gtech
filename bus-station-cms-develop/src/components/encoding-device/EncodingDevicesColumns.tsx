import { Edit, Settings, Trash2, Zap } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import type { EncodingDevice } from '@/types/encoding-device.types'
import type { DeviceArea } from '@/types/device-area.types'
import type { TableAction } from '@/components/table/types'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { ACCESS_PROTOCOLS, DEVICE_BRANDS } from '@/types/encoding-device.types'
import StatusBadge from '@/components/ui/StatusBadge'

// Column định nghĩa cho encoding devices table
export const encodingDevicesColumns: Array<ColumnDef<EncodingDevice>> = [
  {
    accessorKey: 'device_name',
    header: 'Thiết bị',
    cell: ({ row }) => (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="font-medium text-left text-sm">
            <p className="truncate">{row.original.device_name}</p>
            <p className="truncate">{row.original.device_address}</p>
          </div>
        </TooltipTrigger>
        <TooltipContent className="font-medium">
          <div className="space-y-1">
            <p>Tên thiết bị: {row.original.device_name}</p>
            <p>Địa chỉ: {row.original.device_address}</p>
          </div>
        </TooltipContent>
      </Tooltip>
    ),
    enableSorting: false,
  },
  // {
  //   accessorKey: 'device_address',
  //   header: 'Địa chỉ thiết bị',
  //   cell: ({ row }) => (
  //     <div className="text-left">{String(row.getValue('device_address'))}</div>
  //   ),
  // },
  {
    accessorKey: 'brand',
    header: () => <p className="whitespace-nowrap">Thương hiệu</p>,
    cell: ({ row }) => {
      const brand = String(row.getValue('brand'))
      const brandLabel =
        DEVICE_BRANDS.find((b) => b.value === brand)?.label || brand
      return <span>{brandLabel}</span>
    },
    enableSorting: false,
  },
  {
    accessorKey: 'access_protocol',
    header: () => <p className="whitespace-nowrap">Giao thức</p>,
    cell: ({ row }) => {
      const protocol = String(row.getValue('access_protocol'))
      const protocolLabel =
        ACCESS_PROTOCOLS.find((p) => p.value === protocol)?.label || protocol
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="text-sm w-full">
              <p className="truncate m-0">{protocolLabel}</p>
            </span>
          </TooltipTrigger>
          <TooltipContent className="font-medium text-sm">
            {protocolLabel}
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'device_port',
    header: () => <div className="text-center">Port</div>,
    cell: ({ row }) => (
      <div className="text-sm">{Number(row.getValue('device_port'))}</div>
    ),
    enableSorting: false,
  },
  // {
  //   accessorKey: 'serial_number',
  //   header: () => <p className="whitespace-nowrap">Số serial</p>,
  //   cell: ({ row }) => {
  //     const serialNumber = row.getValue('serial_number')
  //     return <div className="text-sm">{String(serialNumber || '--')}</div>
  //   },
  //   enableSorting: false,
  // },
  // {
  //   accessorKey: 'firmware_version',
  //   header: () => <p className="whitespace-nowrap">Phiên bản FW</p>,
  //   cell: ({ row }) => {
  //     const version = row.getValue('firmware_version')
  //     return <div className="text-sm">{String(version || '--')}</div>
  //   },
  //   enableSorting: false,
  // },
  {
    accessorKey: 'is_connected',
    header: () => <div className="text-center">Kết nối</div>,
    cell: ({ row }) => {
      const isConnected = Boolean(row.getValue('is_connected'))
      return (
        <StatusBadge
          text={isConnected ? 'Kết nối' : 'Mất kết nối'}
          color={isConnected ? 'text-green-600' : 'text-gray-500'}
        />
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'is_active',
    header: () => <div className="whitespace-nowrap">Trạng thái</div>,
    cell: ({ row }) => {
      const isActive = Boolean(row.getValue('is_active'))
      return (
        <StatusBadge
          text={isActive ? 'Hoạt động' : 'Tạm dừng'}
          color={isActive ? '#4264DF' : '#F37B38'}
        />
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'device_area',
    header: () => <p className="whitespace-nowrap">Khu vực</p>,
    cell: ({ row }) => {
      const deviceArea: DeviceArea | undefined = row.getValue('device_area')

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="text-sm truncate">
              {String(deviceArea?.area_name)}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-sm font-semibold">
              <p>{deviceArea?.area_name}</p>
            </div>
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
]

// Actions cho encoding devices
export const getEncodingDeviceActions = (
  onDelete?: (deviceId: string) => void,
  onEdit?: (device: EncodingDevice) => void,
  onTestConnection?: (deviceId: string) => void,
  onConfig?: (device: EncodingDevice) => void, // Thêm handler cho cấu hình
): ((device: EncodingDevice) => Array<TableAction<EncodingDevice>>) => {
  return (device: EncodingDevice): Array<TableAction<EncodingDevice>> => {
    const actions: Array<TableAction<EncodingDevice>> = []

    if (onEdit) {
      actions.push({
        label: 'Chỉnh sửa',
        icon: <Edit className="h-4 w-4" />,
        variant: 'ghost',
        size: 'icon',
        onClick: () => onEdit(device),
      })
    }

    actions.push({
      label: 'Cấu hình',
      icon: <Settings className="h-4 w-4" />,
      variant: 'ghost',
      size: 'icon',
      onClick: () => {
        // Sử dụng onConfig handler nếu có, nếu không thì dùng onEdit với device
        if (onConfig) {
          onConfig(device)
        } else {
          console.warn('onConfig handler chưa được cung cấp')
        }
      },
    })

    actions.push({
      label: 'Test kết nối',
      icon: <Zap className="h-4 w-4" />,
      variant: 'ghost',
      size: 'icon',
      onClick: () => {
        // Sử dụng onTestConnection handler thay vì console.log
        if (onTestConnection) {
          onTestConnection(device.id)
        }
      },
    })

    if (onDelete) {
      actions.push({
        label: 'Xóa thiết bị',
        icon: <Trash2 className="h-4 w-4" />,
        variant: 'destructive',
        size: 'icon',
        onClick: () => onDelete(device.id),
        confirmation: {
          title: 'Xác nhận xóa thiết bị',
          description: `Bạn có chắc chắn muốn xóa thiết bị "${device.device_name}" không? Hành động này không thể hoàn tác.`,
          confirmText: 'Xóa',
          cancelText: 'Hủy',
        },
      })
    }

    return actions
  }
}
