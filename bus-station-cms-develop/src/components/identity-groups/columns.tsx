import { CheckCircle, XCircle } from 'lucide-react'
import StatusBadge from '../ui/StatusBadge'
import {
  BicycleIcon,
  CarIcon,
  MotorbikeIcon,
  TypeIdentityIcon,
} from '../ui/icons'
import type { Row } from '@tanstack/react-table'
import type { IdentityGroupSimple } from './IdentityGroupFormDialog'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export const getColumns = () => [
  {
    id: 'select',
    header: 'STT',
    cell: ({ row }: { row: Row<IdentityGroupSimple> }) => (
      <p className="text-sm font-semibold text-gray-900">{row.index + 1}</p>
    ),
    enableSorting: false,
    meta: {
      size: 60, // Cột STT nhỏ nhất
      align: 'left', // Thêm align để căn chỉnh
    },
  },
  {
    id: 'group_name',
    accessorKey: 'group_name',
    header: 'Tên',
    cell: ({ row }: { row: Row<IdentityGroupSimple> }) => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="text-sm font-semibold line-clamp-2 text-gray-900 cursor-default">
            {row.getValue('group_name')}
          </p>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-sm font-medium">
          {row.getValue('group_name')}
        </TooltipContent>
      </Tooltip>
    ),
    enableSorting: false,
    meta: {
      size: 250, // Cột tên rộng nhất vì chứa nhiều text
      align: 'left', // Thêm align để căn chỉnh
    },
  },
  {
    id: 'code',
    accessorKey: 'code',
    header: 'Mã',
    cell: ({ row }: { row: Row<IdentityGroupSimple> }) => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="text-sm font-medium text-gray-900 cursor-default">
            {row.getValue('code')}
          </p>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-sm font-medium">
          {row.getValue('code')}
        </TooltipContent>
      </Tooltip>
    ),
    enableSorting: false,
    meta: {
      size: 120, // Cột mã vừa phải
      align: 'left', // Thêm align để căn chỉnh
    },
  },
  {
    id: 'type',
    accessorKey: 'type',
    header: 'Loại',
    cell: ({ row }: { row: Row<IdentityGroupSimple> }) => {
      const type = row.getValue('type')

      // Chuyển đổi giá trị type thành tên hiển thị
      const getTypeDisplayName = (type: string) => {
        switch (type) {
          case 'MONTHLY':
            return (
              <div className="flex items-center gap-1">
                <span className="text-[#FF7F37]">
                  <TypeIdentityIcon />
                </span>
                Tháng
              </div>
            )
          case 'VIP':
            return (
              <div className="flex items-center gap-1">
                <span className="text-[#3AC922]">
                  <TypeIdentityIcon />
                </span>
                Vip
              </div>
            )
          case 'DAILY':
            return (
              <div className="flex items-center gap-1">
                <span className="text-[#2D5BFF]">
                  <TypeIdentityIcon />
                </span>
                Ngày
              </div>
            )
          default:
            return type
        }
      }

      return getTypeDisplayName(type as string)
    },
    enableSorting: false,
    meta: {
      size: 100, // Cột loại vừa đủ cho badge
      align: 'left', // Thêm align để căn chỉnh
    },
  },
  {
    accessorKey: 'vehicleType',
    header: 'Loại phương tiện',
    cell: ({ row }: { row: Row<IdentityGroupSimple> }) => {
      const vehicleType = row.original.vehicle_type

      // Chuyển đổi giá trị type thành tên hiển thị
      const getTypeDisplayName = (vehicleType: string) => {
        switch (vehicleType) {
          case '0':
            return (
              <div className="flex items-center gap-1">
                <CarIcon /> Ô tô
              </div>
            )
          case '1':
            return (
              <div className="flex items-center gap-1">
                <MotorbikeIcon /> Xe máy
              </div>
            )
          case '2':
            return (
              <div className="flex items-center gap-1">
                <BicycleIcon /> Xe đạp
              </div>
            )
          default:
            return vehicleType
        }
      }

      return getTypeDisplayName(vehicleType)
    },
    enableSorting: false,
    meta: {
      size: 140, // Cột loại phương tiện vừa đủ cho badge dài nhất
      align: 'left', // Thêm align để căn chỉnh
    },
  },
  {
    id: 'plate_comparison_level',
    accessorKey: 'plateComparisonLevel',
    header: 'Mức độ so sánh biển',
    cell: ({ row }: { row: Row<IdentityGroupSimple> }) => {
      const plateComparisonLevel = row.original.plate_comparison_level

      // Chuyển đổi giá trị thành tên hiển thị
      const getComparisonLevelDisplayName = (level: string) => {
        switch (level) {
          case 'EXACTLY':
            return 'Chính xác'
          case 'APPROXIMATELY':
            return 'Gần chính xác'
          case 'NONE':
            return 'Không Kiểm tra'
          default:
            return level
        }
      }

      // Lấy class CSS cho màu dot theo level
      const getComparisonLevelColor = (level: string) => {
        switch (level) {
          case 'EXACTLY':
            return 'text-green-600'
          case 'APPROXIMATELY':
            return '#4264DF'
          default:
            return 'text-gray-500'
        }
      }

      return (
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <StatusBadge
                text={getComparisonLevelDisplayName(plateComparisonLevel)}
                color={getComparisonLevelColor(plateComparisonLevel)}
              />
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              {getComparisonLevelDisplayName(plateComparisonLevel)}
            </TooltipContent>
          </Tooltip>
        </div>
      )
    },
    enableSorting: false,
    meta: {
      size: 160, // Cột mức độ so sánh biển vừa đủ cho text dài nhất
      align: 'left', // Thêm align để căn chỉnh
    },
  },
  {
    id: 'comparison_method',
    accessorKey: 'comparisonMethod',
    header: 'Cách thức so sánh',
    cell: ({ row }: { row: Row<IdentityGroupSimple> }) => {
      const comparisonMethod = row.original.comparison_method

      // Chuyển đổi giá trị thành tên hiển thị
      const getComparisonLevelDisplayName = (level: string) => {
        switch (level) {
          case 'BOTH':
            return 'So sánh tất cả'
          case 'ENTRY_PLATE_NUMBER':
            return 'Chỉ so sánh biển số vào'
          default:
            return level
        }
      }

      // Lấy class CSS cho màu dot theo level
      const getComparisonLevelColor = (level: string) => {
        switch (level) {
          case 'BOTH':
            return '#4264DF'
          case 'ENTRY_PLATE_NUMBER':
            return 'text-green-600'
          default:
            return 'text-gray-500'
        }
      }

      return (
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <StatusBadge
                text={getComparisonLevelDisplayName(comparisonMethod)}
                color={getComparisonLevelColor(comparisonMethod)}
              />
            </TooltipTrigger>
            <TooltipContent className="text-sm font-medium">
              {getComparisonLevelDisplayName(comparisonMethod)}
            </TooltipContent>
          </Tooltip>
        </div>
      )
    },
    enableSorting: false,
    meta: {
      size: 180, // Cột cách thức so sánh vừa đủ cho text dài nhất
      align: 'left', // Thêm align để căn chỉnh
    },
  },
  {
    accessorKey: 'is_active',
    id: 'select',
    header: 'TT',
    cell: ({ row }: { row: Row<IdentityGroupSimple> }) => {
      const isActive = row.original.is_active

      return (
        <div className="flex justify-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="cursor-default">
                {isActive ? (
                  <CheckCircle className="size-5 text-green-600" />
                ) : (
                  <XCircle className="size-5 text-red-600" />
                )}
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-sm font-medium">
              {isActive ? 'Hoạt động' : 'Không hoạt động'}
            </TooltipContent>
          </Tooltip>
        </div>
      )
    },
    enableSorting: false,
    meta: {
      size: 80, // Cột trạng thái vừa đủ cho icon
      align: 'center', // Thêm align để căn chỉnh
    },
  },
]
