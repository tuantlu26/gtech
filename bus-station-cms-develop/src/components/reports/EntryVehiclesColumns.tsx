import React, { useCallback, useState } from 'react'
import { toast } from 'sonner'
import {
  Image,
  MoreHorizontal,
  PenLine,
  SquareCheck,
  Trash2,
} from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import type { Entry } from '@/lib/parking-service/types/entry-exit.types'
import { VEHICLE_TYPE_LABELS } from '@/lib/parking-service/types/alarm.types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { formatDateTime } from '@/utils/dateFormatter'
import { useUpdateEntry } from '@/hooks/useEntryVehicles'
import StatusBadge from '@/components/ui/StatusBadge'

// Extend Entry type để tương thích với DataTable
type EntryTableRecord = Entry & Record<string, unknown>

/**
 * Helper function để render vehicle type
 */
export const renderVehicleType = (vehicleType: number | undefined): string => {
  if (!vehicleType) return 'Không xác định'

  return VEHICLE_TYPE_LABELS[vehicleType as keyof typeof VEHICLE_TYPE_LABELS]
}

/**
 * Shared columns được sử dụng cho cả parking và entry vehicles
 */
const createSharedColumns = (
  noteComponent?: React.ComponentType<{ entry: Entry }>, // Component type
  currentPage: number = 1,
  pageSize: number = 10,
): Array<ColumnDef<EntryTableRecord>> => [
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
    accessorKey: 'plateNumber',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p>Biển số</p>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-sm font-semibold">Biển số</p>
        </TooltipContent>
      </Tooltip>
    ),
    cell: ({ getValue }) => {
      const plateNumber = getValue<string>()

      return plateNumber ? (
        <Tooltip>
          <TooltipTrigger asChild className="truncate">
            <p className="font-medium text-sm truncate">{plateNumber}</p>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-sm font-semibold">Biển số: {plateNumber}</p>
          </TooltipContent>
        </Tooltip>
      ) : (
        <p className="text-sm">-</p>
      )
    },
    enableSorting: false,
  },
  {
    id: 'device',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p>Định danh</p>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-sm font-semibold">Định danh</p>
        </TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const entry = row.original as Entry
      const accessKeyName = entry.accessKey?.name || entry.accessKeyId || '-'
      const accessKeyCode = entry.accessKey?.code || entry.accessKey?.id || '-'

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="font-semibold text-sm">
              <p>{accessKeyName}</p>
              <p className="text-xs font-bold text-gray-500">{accessKeyCode}</p>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="space-y-1 text-sm font-semibold">
              <p>Tên: {accessKeyName === '-' ? 'Không có' : accessKeyName}</p>
              <p>Mã: {accessKeyCode === '-' ? 'Không có' : accessKeyCode}</p>
            </div>
          </TooltipContent>
        </Tooltip>
      )
    },
  },
  {
    id: 'accessKey',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p>Nhóm định danh</p>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-sm font-semibold">Nhóm định danh</p>
        </TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const entry = row.original as Entry
      const collectionName =
        entry.accessKey?.collection?.name || entry.accessKeyId || '-'
      const vehicleType = renderVehicleType(
        entry.accessKey?.collection?.vehicleType,
      )

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="font-semibold text-sm">
              {collectionName}
              <br />
              <span className="text-xs font-bold text-[#08979c]">
                {vehicleType}
              </span>
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <div className="space-y-1 text-sm font-semibold">
              <p>Nhóm: {collectionName}</p>
              <p>Loại xe: {vehicleType}</p>
            </div>
          </TooltipContent>
        </Tooltip>
      )
    },
  },
  {
    id: 'customer',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p>Khách hàng</p>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-sm font-semibold">Khách hàng</p>
        </TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => {
      const entry = row.original as Entry

      return entry.customer?.name ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="font-semibold text-sm">
              <p>{entry.customer.name}</p>
              <p className="text-gray-400 text-xs">
                {entry.customer?.collection?.code}
              </p>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-sm font-semibold">{entry.customer.name}</p>
          </TooltipContent>
        </Tooltip>
      ) : (
        <p className="text-sm">-</p>
      )
    },
  },
  {
    id: 'creator',
    header: 'Người tạo',
    cell: ({ row }) => {
      const entry = row.original as Entry

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="font-semibold text-sm">
              {entry.createdBy || 'Không có'}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-sm font-semibold">
              {entry.createdBy || 'Không có'}
            </p>
          </TooltipContent>
        </Tooltip>
      )
    },
  },
  {
    id: 'prepaid',
    header: () => <p className="text-center w-full">Trả trước</p>,
    cell: ({ row }) => {
      const entry = row.original as Entry

      return (
        <span className="font-bold text-sm text-center text-[#118d57]">
          {entry.amount || 0}
        </span>
      )
    },
  },
  {
    id: 'lane',
    header: () => <p>Làn vào</p>,
    cell: ({ row }) => {
      const entry = row.original as Entry
      const deviceName = entry.device?.name || entry.device?.code || '-'

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="font-bold text-sm text-[#35a200]">{deviceName}</p>
          </TooltipTrigger>
          <TooltipContent>
            <p className="font-semibold">Tên làn: {deviceName}</p>
          </TooltipContent>
        </Tooltip>
      )
    },
  },
  {
    accessorKey: 'createdUtc',
    header: 'Giờ vào',
    cell: ({ getValue }) => {
      const value = getValue<string>()
      return value ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="text-sm font-semibold truncate">
              {formatDateTime(value)}
            </p>
          </TooltipTrigger>
          <TooltipContent className="text-sm font-semibold">
            {formatDateTime(value)}
          </TooltipContent>
        </Tooltip>
      ) : (
        <p>-</p>
      )
    },
  },
  {
    accessorKey: 'exited',
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="text-center w-full">Trạng thái</p>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-sm font-semibold">Trạng thái</p>
        </TooltipContent>
      </Tooltip>
    ),
    cell: ({ getValue }) => {
      const exited = getValue<boolean>()

      return (
        <StatusBadge
          text={exited ? 'Đã ra' : 'Đang gửi'}
          color={exited ? '#ef4444' : '#2D5BFF'}
        />
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'note',
    header: 'Ghi chú',
    cell: ({ row }) => {
      const entry = row.original as Entry
      return noteComponent ? (
        React.createElement(noteComponent, { entry }) // Render dynamic component
      ) : (
        <ReadOnlyNote entry={entry} /> // Fallback component
      )
    },
    enableSorting: false,
  },
]

/**
 * Actions column factory - tạo column actions với các options khác nhau
 */
const createActionsColumn = (
  onViewDetail: (vehicle: Entry) => void,
  onDelete?: (vehicle: Entry) => void, // Thêm onDelete handler
  onCreateExit?: (vehicle: Entry) => void, // Thêm onCreateExit handler
  options: {
    showMoreHorizontal?: boolean
    showTooltipOnMoreHorizontal?: boolean
  } = {},
): ColumnDef<EntryTableRecord> => {
  const { showMoreHorizontal = true, showTooltipOnMoreHorizontal = false } =
    options

  return {
    id: 'actions',
    cell: ({ row }) => {
      const vehicle = row.original as Entry

      return (
        <div className="flex gap-x-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="default"
                size="sm"
                onClick={() => onViewDetail(vehicle)}
                className="bg-[#e6eaed] hover:bg-white cursor-pointer"
              >
                <Image className="h-4 w-4 text-black" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm font-semibold">Xem chi tiết</p>
            </TooltipContent>
          </Tooltip>

          {showMoreHorizontal && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                {showTooltipOnMoreHorizontal ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="default"
                        size="sm"
                        className="bg-[#e6eaed] hover:bg-white cursor-pointer"
                      >
                        <MoreHorizontal className="h-4 w-4 text-black" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-sm font-semibold">Thao tác</p>
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <Button
                    variant="default"
                    size="sm"
                    className="bg-[#e6eaed] hover:bg-white cursor-pointer"
                  >
                    <MoreHorizontal className="h-4 w-4 text-black" />
                  </Button>
                )}
              </DropdownMenuTrigger>
              {onDelete && (
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => onDelete(vehicle)}
                  >
                    <Trash2 className="mr-2 h-4 w-4 font-semibold" />
                    Xóa
                  </DropdownMenuItem>
                  {onCreateExit && (
                    <DropdownMenuItem
                      onClick={() => onCreateExit(vehicle)}
                      className="text-blue-500 font-semibold"
                    >
                      <SquareCheck className="mr-2 h-4 w-4 text-blue-500" />
                      Ghi vé ra
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              )}
            </DropdownMenu>
          )}
        </div>
      )
    },
    enableSorting: false,
  }
}

/**
 * Editable Note Component - for parking vehicles (xe đang gửi)
 */
const EditableNote = ({ entry }: { entry: Entry }) => {
  const note = entry.note || ''
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(note)
  const updateEntryMutation = useUpdateEntry()

  // Reset edit value when note changes
  const handleEditClick = useCallback(() => {
    setIsEditing(true)
    setEditValue(note)
  }, [note])

  const handleSave = useCallback(async () => {
    if (editValue.trim() === note) {
      setIsEditing(false)
      return
    }

    try {
      await updateEntryMutation.mutateAsync({
        entryId: entry.id!,
        note: editValue.trim(),
      })
      toast.success('Cập nhật ghi chú thành công')
      setIsEditing(false)
    } catch (error) {
      console.error('Update note error:', error)
      toast.error('Có lỗi xảy ra khi cập nhật ghi chú')
      setEditValue(note) // Reset to original value
    }
  }, [editValue, note, entry.id, updateEntryMutation])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleSave()
      } else if (e.key === 'Escape') {
        setIsEditing(false)
        setEditValue(note)
      }
    },
    [handleSave, note],
  )

  const handleBlur = useCallback(() => {
    handleSave()
  }, [handleSave])

  if (isEditing) {
    return (
      <div className="flex items-center gap-1 max-w-32 w-full">
        <Input
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          className="h-7 text-sm bg-white border-gray-300 text-left"
          autoFocus
        />
      </div>
    )
  }

  return (
    <div className="text-sm font-medium text-gray-700 max-w-32 w-full text-left">
      {note ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <div
              className="flex items-center gap-1 cursor-pointer group w-full"
              onClick={handleEditClick}
            >
              <p className="truncate flex-1 text-left">{note}</p>
              <PenLine className="h-3 w-3 text-gray-500 flex-shrink-0" />
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-sm max-w-xs break-words">{note}</p>
          </TooltipContent>
        </Tooltip>
      ) : (
        <div
          className="flex items-center gap-1 cursor-pointer group w-full"
          onClick={handleEditClick}
        >
          <PenLine className="size-4 text-blue-400 flex-shrink-0" />
        </div>
      )}
    </div>
  )
}

/**
 * Read-only Note Component - for entry vehicles (xe vào bãi)
 */
const ReadOnlyNote = ({ entry }: { entry: Entry }) => {
  const note = entry.note || ''

  return (
    <div className="text-sm font-medium text-gray-700 max-w-32 w-full text-left">
      {note ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="truncate cursor-pointer text-left">{note}</p>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-sm max-w-xs break-words">{note}</p>
          </TooltipContent>
        </Tooltip>
      ) : (
        <span className="text-gray-400 text-left">-</span>
      )}
    </div>
  )
}

// Cấu hình columns cho bảng xe đang gửi
export const createParkingVehiclesColumns = (
  onViewDetail: (vehicle: Entry) => void,
  onDelete?: (vehicle: Entry) => void,
  onCreateExit?: (vehicle: Entry) => void,
  currentPage: number = 1,
  pageSize: number = 10,
): Array<ColumnDef<EntryTableRecord>> => [
  ...createSharedColumns(EditableNote, currentPage, pageSize),
  createActionsColumn(onViewDetail, onDelete, onCreateExit, {
    showMoreHorizontal: true,
    showTooltipOnMoreHorizontal: false,
  }),
]

// Cấu hình columns cho bảng xe vào bãi
export const createEntryVehiclesColumns = (
  onViewDetail: (vehicle: Entry) => void,
  // onDelete?: (vehicle: Entry) => void,
  currentPage: number = 1,
  pageSize: number = 10,
): Array<ColumnDef<EntryTableRecord>> => [
  ...createSharedColumns(ReadOnlyNote, currentPage, pageSize),
  createActionsColumn(onViewDetail, undefined, undefined, {
    showMoreHorizontal: false,
    showTooltipOnMoreHorizontal: false,
  }),
]

export type { EntryTableRecord }
