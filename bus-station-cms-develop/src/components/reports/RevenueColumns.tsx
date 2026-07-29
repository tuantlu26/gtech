import { CalendarPlus, Copy, Eye, HandCoins, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import type { Transaction } from '@/lib/parking-service/types'
import StatusBadge from '@/components/ui/StatusBadge'
import { formatDateTime } from '@/utils/dateFormatter'
import { formatCurrency } from '@/utils/currencyFormatter'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'

interface RevenueColumnsOptions {
  onRenewalClick?: (transaction: Transaction) => void
  onViewDetail?: (transaction: Transaction) => void
}

// Function tạo columns cho bảng Revenue Transactions với callback options
export const createRevenueColumns = (
  options: RevenueColumnsOptions = {},
  currentPage: number = 1,
  pageSize: number = 10,
): Array<ColumnDef<Transaction>> => [
  {
    id: 'select',
    header: '#',
    cell: ({ row }) => {
      const index = row.index
      return (
        <p className="text-sm font-semibold text-gray-900">
          {(currentPage - 1) * pageSize + index + 1}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'code',
    header: 'Mã',
    cell: ({ row }) => {
      const code = row.getValue('code')
      const targetType = row.original.targetType

      const getDescription = (_targetType: number) => {
        switch (_targetType) {
          case 0:
            return `Thanh toán trước`
          case 1:
            return `Thanh toán khi ra`
          case 2:
            return `Gia hạn phương tiện`
          default:
            return null
        }
      }
      return (
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <>
                {targetType === 0 && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HandCoins className="size-6" />
                    </TooltipTrigger>
                    <TooltipContent className="text-sm font-medium">
                      Thanh toán trước
                    </TooltipContent>
                  </Tooltip>
                )}
                {targetType === 1 && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HandCoins className="size-6" />
                    </TooltipTrigger>
                    <TooltipContent className="text-sm font-medium">
                      Thanh toán khi ra
                    </TooltipContent>
                  </Tooltip>
                )}
                {targetType === 2 && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <CalendarPlus className="size-5" />
                    </TooltipTrigger>
                    <TooltipContent className="text-sm font-medium">
                      Gia hạn phương tiện
                    </TooltipContent>
                  </Tooltip>
                )}
              </>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              {getDescription(Number(targetType))}
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-sm font-semibold truncate text-gray-900">
                {String(code)}
              </div>
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              {String(code)}
            </TooltipContent>
          </Tooltip>
        </div>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'method',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="line-clamp-1 w-full text-center">
            Phương thức thanh toán
          </p>
        </TooltipTrigger>
        <TooltipContent className="text-sm font-semibold">
          Phương thức thanh toán
        </TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const method = row.getValue('method')

      const getPaymentMethodText = (method: string | number) => {
        const methodStr = String(method)
        switch (methodStr) {
          // Format mới (số)
          case '0':
            return 'Tiền mặt'
          case '1':
            return 'Quét QR Vimo'
          case '2':
            return 'Thẻ ngân hàng'
          case '3':
            return 'Epass'
          // Format cũ (string) - để tương thích ngược
          case 'CASH':
            return 'Tiền mặt'
          case 'QR':
            return 'Quét QR Vimo'
          case 'CARD':
            return 'Thẻ ngân hàng'
          case 'WALLET':
            return 'Ví điện tử'
          default:
            return methodStr || 'N/A'
        }
      }

      const getPaymentMethodColor = (method: string | number) => {
        const methodStr = String(method)
        switch (methodStr) {
          // Format mới (số)
          case '0':
          case 'CASH':
            return 'text-green-800'
          case '1':
          case 'QR':
            return 'text-purple-800'
          case '2':
          case 'CARD':
            return 'text-blue-800'
          case '3':
          case 'WALLET':
            return 'text-orange-800'
          default:
            return 'text-gray-800'
        }
      }

      return (
        <StatusBadge
          text={getPaymentMethodText(String(method))}
          color={getPaymentMethodColor(String(method))}
        />
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'amount',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="w-full text-center">Tổng tiền</p>
        </TooltipTrigger>
        <TooltipContent className="text-sm font-medium">
          Tổng tiền
        </TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const amount = row.getValue('amount')
      const isPositive = Number(amount) > 0
      return (
        <div className="flex justify-center">
          <p className="text-sm font-semibold text-[#118d57]">
            {isPositive ? '+' : ''} {formatCurrency(Number(amount))}
          </p>
        </div>
      )
    },
  },
  {
    accessorKey: 'status',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="line-clamp-1">Trạng thái giao dịch</p>
        </TooltipTrigger>
        <TooltipContent className="text-sm font-medium">
          Trạng thái giao dịch
        </TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const status = row.getValue('status')

      const getStatusColor = (status: string | number) => {
        const statusStr = String(status)
        switch (statusStr) {
          case '0':
          case 'SUCCESS':
            return 'text-green-800'
          case '1':
          case 'PENDING':
            return 'text-yellow-800'
          case '2':
            return 'text-orange-800'
          case '3':
          case 'FAILED':
            return 'text-red-800'
          default:
            return 'text-gray-800'
        }
      }
      const getStatusText = (status: string | number) => {
        const statusStr = String(status)
        switch (statusStr) {
          // Format mới (số)
          case '0':
          case 'SUCCESS':
            return 'Thành công'
          case '1':
          case 'PENDING':
            return 'Đang chờ'
          case '2':
            return 'Đã huỷ'
          case '3':
          case 'FAILED':
            return 'Thất bại'
          default:
            return statusStr || 'N/A'
        }
      }
      return (
        <StatusBadge
          text={getStatusText(String(status))}
          color={getStatusColor(String(status))}
        />
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'createdBy',
    header: 'Người tạo',
    cell: ({ row }) => {
      // Tạm thời sử dụng field có sẵn hoặc default value
      const createdBy = (row.original as any).createdBy || 'admin'
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="text-sm font-semibold line-clamp-2 text-gray-700">
              {createdBy}
            </div>
          </TooltipTrigger>
          <TooltipContent className="text-sm font-medium">
            {createdBy}
          </TooltipContent>
        </Tooltip>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'createdUtc',
    header: 'Thời gian giao dịch',
    cell: ({ row }) => {
      const createdUtc = row.getValue('createdUtc')
      return (
        <p className="text-sm font-semibold text-gray-700">
          {formatDateTime(String(createdUtc))}
        </p>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'description',
    header: 'Mô tả',
    cell: ({ row }) => {
      // Tạo mô tả dựa trên targetType
      // const getDescription = (targetType: string, amount: number) => {
      //   switch (targetType) {
      //     case '0':
      //       return `Thanh toán trước ${formatCurrency(amount)}`
      //     case '1':
      //       return ``
      //     case '2':
      //       return `Gia hạn ${row.original.code}: 20/07/2025 14:38:09 -> 27/07/2025 00:00:00`
      //     case 'Entry':
      //       return `Thanh toán xe vào ${formatCurrency(amount)}`
      //     case 'Exit':
      //       return `Thanh toán xe ra ${formatCurrency(amount)}`
      //     default:
      //       return `Giao dịch ${formatCurrency(amount)}`
      //   }
      // }

      // Hàm copy description vào clipboard
      const handleCopyDescription = async () => {
        try {
          await navigator.clipboard.writeText(row.original.description || '')
          toast.success('Đã sao chép mô tả', {
            description: 'Mô tả giao dịch đã được sao chép vào clipboard',
          })
        } catch (error) {
          console.error('Copy failed:', error)
          toast.error('Không thể sao chép', {
            description: 'Vui lòng thử lại sau',
          })
        }
      }

      return (
        <div className="flex items-end">
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="text-sm font-semibold text-gray-600 line-clamp-2">
                {row.original.description}
              </p>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs">
              <p className="text-sm font-medium">{row.original.description}</p>
            </TooltipContent>
          </Tooltip>
          {row.original.description && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="w-fit cursor-pointer hover:bg-gray-100 p-1 rounded"
                  onClick={handleCopyDescription}
                >
                  <Copy className="size-4 text-blue-500" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="text-sm font-medium">
                Sao chép mô tả
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      )
    },
    enableSorting: false,
  },
  {
    id: 'actions',
    header: '',
    cell: ({ row }) => {
      const targetType = row.original.targetType

      return Number(targetType) !== 2 ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              className="size-8 cursor-pointer"
              onClick={() => options.onViewDetail?.(row.original)}
            >
              <Eye className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="text-sm font-medium">
            Xem thông tin sự kiện gửi xe
          </TooltipContent>
        </Tooltip>
      ) : (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              className="size-8 cursor-pointer"
              onClick={() => options.onRenewalClick?.(row.original)}
            >
              <RotateCcw className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="text-sm font-medium">
            Gia hạn lại
          </TooltipContent>
        </Tooltip>
      )
    },
  },
]

// Export backward compatibility
export const revenueColumns = createRevenueColumns()
