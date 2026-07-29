import { CheckCircle2, Edit, Lock, Trash, Unlock, XCircle } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import type {
  Vehicle,
  VehicleTableActions,
} from '@/lib/parking-service/types/vehicle.types'
import {
  formatDateShort,
  formatDateTime,
  formatTime,
} from '@/utils/dateFormatter'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

// Tạo mapping rõ ràng cho vehicleType số
export const getVehicleTypeLabel = (type: number) => {
  switch (type) {
    case 0:
      return 'Ô tô'
    case 1:
      return 'Xe máy'
    case 2:
      return 'Xe đạp'
    default:
      return type
  }
}

// Tạo mapping màu sắc cho từng loại xe
export const getVehicleTypeColor = (type: number) => {
  switch (type) {
    case 0:
      return 'text-orange-600' // Ô tô - màu xanh dương
    case 1:
      return 'text-teal-500' // Xe máy - màu xanh lá
    case 2:
      return 'text-[#00b8d9]' // Xe đạp - màu cam
    default:
      return 'text-gray-500' // Mặc định
  }
}

/**
 * Hook để tạo columns cho vehicle table theo web demo
 */
export function useVehicleTableColumns(
  actions: VehicleTableActions,
  currentPage: number,
  pageSize: number,
): Array<ColumnDef<Vehicle>> {
  return [
    {
      accessorKey: 'select',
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
      header: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold">Tên</div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">Tên</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      cell: ({ row }) =>
        row.original.name ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="font-medium text-sm truncate ">
                  {row.original.name}
                </div>
              </TooltipTrigger>
              <TooltipContent className="text-sm font-medium">
                {row.original.name}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          '-'
        ),
      enableSorting: false,
    },
    {
      accessorKey: 'code',
      header: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold">Biển số</div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              Biển số
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      cell: ({ row }) => {
        const vehicleType = row.original.collection?.vehicleType

        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="space-y-1">
                  <div className="font-bold text-sm truncate text-gray-800">
                    {row.original.code}
                  </div>
                  <div
                    className={`text-xs text-semibold ${getVehicleTypeColor(Number(vehicleType))}`}
                  >
                    {getVehicleTypeLabel(Number(vehicleType))}
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent className="text-sm font-medium">
                {row.original.code}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'collection',
      header: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold line-clamp-2 text-gray-500">
                Nhóm định danh
              </div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              Nhóm định danh
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      cell: ({ row }) => {
        const collection = row.original.collection
        return collection?.name ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="font-semibold text-sm text-gray-600 line-clamp-2">
                  {collection.name}
                </div>
              </TooltipTrigger>
              <TooltipContent className="text-sm font-medium">
                {collection.name}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          '-'
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'customer',
      header: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold">Khách hàng</div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              Khách hàng
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      cell: ({ row }) => {
        const customer = row.original.customer
        return customer?.name ? (
          <div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    className="text-sm truncate font-bold text-[#0c68e9] hover:underline cursor-pointer text-left"
                    onClick={() => actions.onCustomerClick(customer.id)}
                  >
                    {customer.name}
                  </button>
                </TooltipTrigger>
                <TooltipContent className="text-sm font-medium">
                  {customer.name}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <p className="font-semibold text-sm">
                    {customer.collection?.code}
                  </p>
                </TooltipTrigger>
                <TooltipContent className="text-sm font-medium">
                  {customer.collection?.code}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        ) : (
          <div className="font-semibold text-sm">-</div>
        )
      },
      enableSorting: false,
    },
    {
      id: 'customer-address',
      accessorKey: 'customer',
      header: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold">Địa chỉ/SĐT</div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              Địa chỉ/SĐT
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      cell: ({ row }) => {
        const customer = row.original.customer
        return customer?.address && customer.phoneNumber ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="text-sm font-semibold text-gray-700">
                  <div className="text-sm truncate">{customer.address}</div>
                  <div className="text-sm">{customer.phoneNumber}</div>
                </div>
              </TooltipTrigger>
              <TooltipContent className="text-sm font-medium">
                <p>Địa chỉ: {customer.address}</p>
                <p>SĐT: {customer.phoneNumber}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          '-'
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'metrics',
      header: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold">Định danh</div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              Định danh
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      cell: ({ row }) => {
        const metrics = row.original.metrics

        return metrics?.[0] ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="font-semibold text-sm truncate text-gray-700 flex items-center">
                  <div
                    className={`min-w-2 h-2 rounded-full mr-2 ${
                      metrics[0].status === 1 ? 'bg-green-500' : 'bg-red-500'
                    }`}
                    title={
                      metrics[0].status === 1 ? 'Hoạt động' : 'Không hoạt động'
                    }
                  />

                  <p className="line-clamp-2">{metrics[0].name}</p>
                </div>
              </TooltipTrigger>
              <TooltipContent className="text-sm font-medium">
                {metrics[0].name}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          '-'
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'activateUtc',
      header: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold line-clamp-2">
                Ngày hoạt động
              </div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              Ngày hoạt động
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      cell: ({ row }) => {
        const date = row.original.activateUtc
        return date ? (
          <div className="text-sm font-semibold text-gray-700">
            <p className="truncate">{formatDateShort(date)}</p>
            <p>{formatTime(date, 'HH:mm')}</p>
          </div>
        ) : (
          '-'
        )
      },
    },
    {
      accessorKey: 'expiredUtc',
      header: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold line-clamp-2">Ngày hết hạn</div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              Ngày hết hạn
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      cell: ({ row }) => {
        const date = row.original.expiredUtc
        if (!date) return '-'

        const now = new Date()
        const expiry = new Date(date)

        const daysDiff = Math.ceil(
          (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24) - 1,
        )

        // Function để format thời gian theo dạng "X tháng Y ngày"
        const formatTimeRemaining = (days: number): string => {
          if (days <= 0) return 'Hết hạn'

          const months = Math.floor(days / 30)
          const remainingDays = days % 30

          if (months >= 1) {
            if (remainingDays === 0) {
              return `${months} tháng`
            }
            return `${months} tháng ${remainingDays} ngày`
          }

          return `${days} ngày`
        }

        return (
          <div className="text-sm">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <p
                    className={`${
                      daysDiff > 0
                        ? 'font-normal'
                        : 'font-semibold text-red-500'
                    } truncate`}
                  >
                    {formatDateShort(date)} {formatTime(date)}
                  </p>
                </TooltipTrigger>
                <TooltipContent className="text-sm font-medium">
                  {formatDateTime(date)}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className={`font-semibold ${daysDiff > 0 ? 'text-green-500 text-xs' : 'text-red-500 text-xs px-3 py-1 bg-red-500/10 rounded-md w-fit'}`}
                  >
                    <p className="align-middle">
                      {formatTimeRemaining(daysDiff)}
                    </p>
                  </div>
                </TooltipTrigger>
                <TooltipContent className="text-sm font-medium" side="right">
                  {formatTimeRemaining(daysDiff)}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'note',
      header: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold">Ghi chú</div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              Ghi chú
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      cell: ({ row }) => {
        const note = row.original.note
        return note ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="text-sm font-medium truncate">{note}</div>
              </TooltipTrigger>
              <TooltipContent className="text-sm font-medium">
                {note}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          '-'
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'updatedUtc',
      header: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold line-clamp-2">
                Cập nhật lần cuối
              </div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              Cập nhật lần cuối
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      cell: ({ row }) => {
        const date = row.original.updatedUtc
        return date ? (
          <div className="text-sm font-semibold text-gray-700">
            <p>{formatDateShort(date)}</p>
            <p>{formatTime(date, 'HH:mm')}</p>
          </div>
        ) : (
          '-'
        )
      },
    },
    {
      id: 'select',
      accessorKey: 'status',
      header: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold w-full text-center">TT</div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              Trạng thái
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      cell: ({ row }) => {
        const status = row.original.status

        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex justify-center">
                  {status === 1 ? (
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                </div>
              </TooltipTrigger>
              <TooltipContent className="text-sm font-medium">
                {status === 1 ? 'Đang sử dụng' : 'Đã khóa'}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'status',
      id: 'buttons-actions',
      meta: { size: 160 },
      header: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-bold"></div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              Hành động
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      cell: ({ row }) => {
        const vehicle = row.original
        const isActive = vehicle.status === 1

        return (
          <div className="flex gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => actions.onEdit(vehicle)}
                    variant="outline"
                    size="sm"
                    className="cursor-pointer"
                  >
                    <Edit className="size-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="text-sm font-medium">
                  Cập nhật hoặc xem chi tiết
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => actions.onDelete(vehicle)}
                    className="cursor-pointer"
                  >
                    <Trash className="size-4 " />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="text-sm font-medium">
                  Xoá
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {isActive ? (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => actions.onDeactivate(vehicle.id)}
                      disabled={actions.isDeactivating}
                      className="cursor-pointer"
                    >
                      <Lock className="size-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="text-sm font-medium">
                    Khóa
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ) : (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => actions.onActivate(vehicle.id)}
                      disabled={actions.isActivating}
                      className="cursor-pointer"
                    >
                      <Unlock className="size-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="text-sm font-medium">
                    Kích hoạt
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        )
      },
      enableSorting: false,
    },
  ]
}
