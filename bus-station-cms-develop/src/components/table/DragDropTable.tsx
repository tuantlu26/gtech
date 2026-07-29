import React from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  restrictToParentElement,
  restrictToVerticalAxis,
  restrictToWindowEdges,
} from '@dnd-kit/modifiers'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { GripVertical } from 'lucide-react'
import type { DragEndEvent } from '@dnd-kit/core'
import type { ColumnDef } from '@tanstack/react-table'

import { cn } from '@/lib/utils'

interface DragDropTableProps<T> {
  data: Array<T>
  columns: Array<ColumnDef<T>>
  onReorder: (items: Array<T>) => void
  getRowId: (item: T) => string
  emptyMessage?: string
  tableStyle?: string
  tableHeaderStyle?: string
  getRowClassName?: (item: T) => string
  disableDrag?: boolean // Disable drag hoàn toàn
  disableHorizontalDrag?: boolean // Chỉ disable drag horizontal
  restrictToContainer?: boolean // Giới hạn drag trong phạm vi container
}

// Component cho sortable row
function SortableRow<T>({
  row,
  children,
  className,
  isDragDisabled,
}: {
  row: T
  children: React.ReactNode
  className?: string
  isDragDisabled?: boolean
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: String((row as any).id || Math.random()),
    disabled: isDragDisabled,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative' as const,
  }

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={cn(
        'hover:bg-muted/50 transition-colors group',
        isDragging && 'bg-muted shadow-lg z-50',
        className,
      )}
    >
      {children}
      {/* Drag handle */}
      {!isDragDisabled && (
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-muted absolute right-2 top-1/2 -translate-y-1/2 bg-white shadow-sm border border-border opacity-60 hover:opacity-100 transition-opacity"
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>
      )}
    </tr>
  )
}

export function DragDropTable<T>({
  data,
  columns,
  onReorder,
  getRowId,
  emptyMessage = 'Không có dữ liệu',
  tableStyle,
  tableHeaderStyle,
  getRowClassName,
  disableDrag = false,
  disableHorizontalDrag = false,
  restrictToContainer = false,
}: DragDropTableProps<T>) {
  // Tự động disable drag khi chỉ có 1 item hoặc ít hơn
  const shouldDisableDrag = disableDrag || data.length <= 1

  // Sensors cho drag and drop với config hạn chế horizontal drag
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Cần kéo ít nhất 8px để kích hoạt drag
        ...(disableHorizontalDrag && {
          // Chỉ cho phép drag theo trục Y (vertical)
          tolerance: 5,
          delay: 100,
        }),
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  // Table configuration
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => getRowId(row),
  })

  // Handle drag start - để kiểm soát drag direction
  const handleDragStart = () => {
    // Logic có thể mở rộng thêm nếu cần
  }

  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (active.id !== over?.id && !shouldDisableDrag) {
      const oldIndex = data.findIndex((item) => getRowId(item) === active.id)
      const newIndex = data.findIndex((item) => getRowId(item) === over?.id)

      const reorderedData = arrayMove(data, oldIndex, newIndex)
      onReorder(reorderedData)
    }
  }

  // Tạo danh sách modifiers dựa trên props
  const getModifiers = () => {
    const modifiers = []

    if (disableHorizontalDrag) {
      modifiers.push(restrictToVerticalAxis)
    }

    if (restrictToContainer) {
      modifiers.push(restrictToParentElement)
      modifiers.push(restrictToWindowEdges)
    }

    return modifiers.length > 0 ? modifiers : undefined
  }

  return (
    <DndContext
      sensors={shouldDisableDrag ? [] : sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      modifiers={getModifiers()}
    >
      <div
        className={cn('rounded-md border overflow-hidden w-full', tableStyle)}
      >
        <div className="w-full overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead className={cn('bg-gray-100', tableHeaderStyle)}>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="w-full">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="text-foreground h-10 px-4 py-2 text-left align-middle font-medium whitespace-nowrap border-b"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.length ? (
                <SortableContext
                  items={data.map((item) => getRowId(item))}
                  strategy={verticalListSortingStrategy}
                >
                  {table.getRowModel().rows.map((row) => (
                    <SortableRow
                      key={row.id}
                      row={row.original}
                      className={cn(
                        getRowClassName?.(row.original),
                        row.index % 2 === 0 ? 'bg-white' : 'bg-gray-100',
                      )}
                      isDragDisabled={shouldDisableDrag}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td
                          key={cell.id}
                          className="p-2 align-middle whitespace-nowrap border-b"
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </td>
                      ))}
                    </SortableRow>
                  ))}
                </SortableContext>
              ) : (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="h-24 text-center p-2 align-middle whitespace-nowrap"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DndContext>
  )
}
