import React from 'react'
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { ArrowUpDown, ChevronDown, ChevronRight, Loader2 } from 'lucide-react'
import { TableBulkActions, TableRowActions } from './TableActions'
import { TablePagination } from './TablePagination'
import type {
  ColumnDef,
  ColumnFiltersState,
  ExpandedState,
  RowSelectionState,
  SortingState,
  VisibilityState,
} from '@tanstack/react-table'
import type {
  ContentDisplayOption,
  DataTableProps,
  TableColumnMeta,
} from './types'

import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const getContentDisplayClasses = (
  contentDisplay: ContentDisplayOption = 'single-line',
) => {
  switch (contentDisplay) {
    case 'single-line':
      return 'truncate whitespace-nowrap'
    case 'multi-line':
      return 'line-clamp-2 whitespace-normal break-words'
    case 'wrap':
      return 'whitespace-normal break-words'
    default:
      return 'truncate whitespace-nowrap'
  }
}

// const getColumnSize = (header: any, defaultSize: number): number => {
//   const columnMeta = header.column.columnDef.meta as TableColumnMeta | undefined
//   const customSize = columnMeta?.size
//   if (typeof customSize === 'number') return customSize
//   switch (customSize) {
//     case 'auto':
//       return defaultSize
//     case 'min':
//       return Math.min(defaultSize, 100)
//     case 'max':
//       return Math.max(defaultSize, 250)
//     default:
//       return defaultSize
//   }
// }

export const DataTable = <T extends Record<string, unknown>>({
  data,
  columns,
  isLoading = false,
  emptyMessage = 'Không có dữ liệu',
  rowActions,
  enableSelection = false,
  bulkActions = [],
  onSelectionChange,
  pagination,
  getRowId,
  onRowClick,
  getRowClassName,
  getRowCanExpand,
  renderSubComponent,
  enableExpanding = false,
  expandedState,
  onExpandedChange,
  renderExpandButton,
  expandedCellClassName,
  tableStyle,
  tableBodyStyle,
  manualPagination = false,
  heightContent = 'flex-1 min-h-0 overflow-auto',
  heightTable,
  getRowStyle, // Thêm prop getRowStyle
}: DataTableProps<T>) => {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  )
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})
  const [expanded, setExpanded] = React.useState<ExpandedState>(
    expandedState || {},
  )

  React.useEffect(() => {
    if (expandedState !== undefined) setExpanded(expandedState)
  }, [expandedState])

  const tableColumns = React.useMemo(() => {
    const cols: Array<ColumnDef<T>> = []

    // Thêm cột selection nếu được bật
    if (enableSelection) {
      cols.push({
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(!!value)
            }
            className="h-6 w-6"
            aria-label="Chọn tất cả"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Chọn dòng"
            className="h-6 w-6"
          />
        ),
        enableSorting: false,
        enableHiding: false,
        size: 50,
      })
    }

    // Thêm cột expand nếu được bật
    if (enableExpanding) {
      cols.push({
        id: 'expand',
        header: '',
        cell: ({ row }) => {
          if (!row.getCanExpand()) return null
          return renderExpandButton ? (
            <div
              onClick={() => row.toggleExpanded()}
              className="cursor-pointer"
            >
              {renderExpandButton(row.getIsExpanded(), row.original)}
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => row.toggleExpanded()}
              className="p-1 h-8 w-8"
            >
              {row.getIsExpanded() ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          )
        },
        enableSorting: false,
        enableHiding: false,
        size: 50,
      })
    }

    // Thêm cột thao tác trước các cột chính
    if (rowActions) {
      cols.push({
        id: 'actions',
        header: 'Thao tác',
        cell: ({ row }) => (
          <TableRowActions
            item={row.original}
            actions={rowActions(row.original)}
          />
        ),
        enableSorting: false,
        enableHiding: false,
        size: 90,
      })
    }

    // Thêm các cột chính
    cols.push(...columns)

    return cols
  }, [
    columns,
    enableSelection,
    enableExpanding,
    rowActions,
    renderExpandButton,
  ])

  const table = useReactTable({
    data,
    columns: tableColumns,
    state: { sorting, columnFilters, columnVisibility, rowSelection, expanded },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onExpandedChange: (updater) => {
      const newExpanded =
        typeof updater === 'function' ? updater(expanded) : updater
      setExpanded(newExpanded)
      onExpandedChange?.(newExpanded as Record<string, boolean>)
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getExpandedRowModel: enableExpanding ? getExpandedRowModel() : undefined,
    getRowCanExpand: getRowCanExpand
      ? (row) => getRowCanExpand(row.original)
      : undefined,
    getRowId: getRowId
      ? (row) => String(getRowId(row))
      : (row) => String(row.id || Math.random()),
    manualPagination: !!pagination || manualPagination,
  })

  React.useEffect(() => {
    if (onSelectionChange) {
      const selectedRows = table.getFilteredSelectedRowModel().rows
      const selectedData = selectedRows.map((row) => row.original)
      onSelectionChange(selectedData)
    }
  }, [rowSelection, onSelectionChange, table])

  const clearSelection = () => table.resetRowSelection()
  const selectedItems = table
    .getFilteredSelectedRowModel()
    .rows.map((row) => row.original)

  return (
    <div className={`flex overflow-auto flex-col ${heightTable}`}>
      {enableSelection &&
        bulkActions.length > 0 &&
        selectedItems.length > 0 && (
          <TableBulkActions
            selectedItems={selectedItems}
            actions={bulkActions}
            onSelectionClear={clearSelection}
          />
        )}

      <div
        className={cn(
          'flex flex-col justify-between h-full',
          tableStyle,
          heightContent,
        )}
      >
        {/* Wrapper cho scroll ngang */}
        {/* Đảm bảo table scroll ngang khi overflow, không fix cứng width */}
        <div className="mt-3 overflow-x-auto">
          <div className="w-full h-full min-w-min">
            <div className="min-w-min h-full w-full">
              <div className="flex flex-col w-full h-full">
                {/* Header */}
                <div className="rounded-lg border mb-3 border-[#EDEDED] sticky top-0 z-10 bg-white">
                  <div className="flex flex-row items-center">
                    <div className="box-border flex flex-row gap-5 items-center justify-start px-3 py-2 w-full min-w-min">
                      {table.getHeaderGroups().map((headerGroup) =>
                        headerGroup.headers.map((header) => {
                          const columnMeta = header.column.columnDef.meta as
                            | TableColumnMeta
                            | undefined
                          const isSelectColumn = header.id === 'select'
                          const isActionsColumn = header.id === 'actions'
                          const isExpandColumn = header.id === 'expand'

                          // Hỗ trợ custom width từ meta
                          let width = 'flex-1 min-w-[80px]'
                          if (isSelectColumn) width = 'min-w-[40px]'
                          else if (isActionsColumn) width = 'min-w-[90px]'
                          else if (isExpandColumn) width = 'min-w-[40px]'
                          else if (columnMeta?.width) {
                            // Sử dụng custom width nếu có
                            width = columnMeta.width
                          } else if (columnMeta?.size) {
                            // Fallback về size cũ
                            if (typeof columnMeta.size === 'number') {
                              width = `min-w-[${columnMeta.size}px] flex-1`
                            } else {
                              width = `min-w-[${columnMeta.size}] flex-1`
                            }
                          }

                          // Thêm text alignment từ meta
                          const textAlign = columnMeta?.align || 'left'

                          return (
                            <div
                              key={header.id}
                              className={cn(
                                'font-mulish font-bold text-sm text-[#5C5C5C]',
                                width,
                                header.column.getCanSort() && 'cursor-pointer',
                                isExpandColumn && 'opacity-0', // Ẩn header cho cột expand
                                `text-${textAlign}`,
                              )}
                              onClick={header.column.getToggleSortingHandler()}
                            >
                              <div
                                className={cn(
                                  'flex items-center gap-2',
                                  textAlign === 'center' && 'justify-center',
                                  textAlign === 'right' && 'justify-end',
                                )}
                              >
                                {!header.isPlaceholder &&
                                  flexRender(
                                    header.column.columnDef.header,
                                    header.getContext(),
                                  )}
                                {header.column.getCanSort() && (
                                  <ArrowUpDown className="h-4 w-4 opacity-50" />
                                )}
                              </div>
                            </div>
                          )
                        }),
                      )}
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div
                  className={cn(
                    'flex flex-col w-full rounded-lg border border-[#ededed] min-w-min',
                    tableBodyStyle,
                  )}
                >
                  {isLoading ? (
                    <div className="text-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin inline mr-2" />{' '}
                      Đang tải...
                    </div>
                  ) : table.getRowModel().rows.length ? (
                    table.getRowModel().rows.map((row) => (
                      <React.Fragment key={row.id}>
                        <div
                          className={cn(
                            'bg-white h-fit rounded-lg px-3 transition-colors',
                            !row.getIsSelected() && 'hover:bg-[#F8F9FB]',
                            'font-mulish',
                            onRowClick && 'cursor-pointer',
                            getRowClassName?.(row.original),
                          )}
                          // Nếu có getRowStyle thì set style cho row
                          style={getRowStyle?.(row.original)}
                          onClick={
                            onRowClick
                              ? () => onRowClick(row.original)
                              : undefined
                          }
                          data-state={row.getIsSelected() && 'selected'}
                        >
                          <div className="flex flex-row items-center py-2 h-full border-b">
                            <div className="flex flex-row gap-5 text-sm text-[#181818] items-center justify-start w-full h-fit min-w-min">
                              {row.getVisibleCells().map((cell) => {
                                const columnMeta = cell.column.columnDef
                                  .meta as TableColumnMeta | undefined
                                const contentDisplay =
                                  columnMeta?.contentDisplay ?? 'single-line'
                                const isSelectColumn =
                                  cell.column.id === 'select'
                                const isActionsColumn =
                                  cell.column.id === 'actions'
                                const isExpandColumn =
                                  cell.column.id === 'expand'

                                // Hỗ trợ custom width từ meta
                                let width = 'flex-1 min-w-[80px]'
                                if (isSelectColumn) width = 'min-w-[40px]'
                                else if (isActionsColumn) width = 'min-w-[90px]'
                                else if (isExpandColumn) width = 'min-w-[40px]'
                                else if (columnMeta?.width) {
                                  // Sử dụng custom width nếu có
                                  width = columnMeta.width
                                } else if (columnMeta?.size) {
                                  // Fallback về size cũ
                                  if (typeof columnMeta.size === 'number') {
                                    width = `min-w-[${columnMeta.size}px] flex-1`
                                  } else {
                                    width = `min-w-[${columnMeta.size}] flex-1`
                                  }
                                }

                                // Thêm text alignment từ meta
                                const textAlign = columnMeta?.align || 'left'

                                return (
                                  <div
                                    key={cell.id}
                                    className={cn(
                                      'flex flex-col justify-center min-h-0',
                                      width,
                                      !isSelectColumn &&
                                        !isActionsColumn &&
                                        !isExpandColumn &&
                                        getContentDisplayClasses(
                                          contentDisplay,
                                        ),
                                      `text-${textAlign}`,
                                    )}
                                  >
                                    {flexRender(
                                      cell.column.columnDef.cell,
                                      cell.getContext(),
                                    )}
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                        {row.getIsExpanded() && renderSubComponent && (
                          <div className={cn('py-4', expandedCellClassName)}>
                            {renderSubComponent(row.original)}
                          </div>
                        )}
                      </React.Fragment>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <div className="text-muted-foreground">
                        {emptyMessage}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Pagination */}
        {pagination && (
          <div className="flex-shrink-0 mt-3 bg-white">
            <TablePagination
              current={pagination.current}
              total={pagination.total}
              pageSize={pagination.pageSize}
              onPageChange={pagination.onPageChange}
              showTotal={pagination.showTotal}
              showSizeChanger={pagination.showSizeChanger}
              pageSizeOptions={pagination.pageSizeOptions}
              onPageSizeChange={pagination.onPageSizeChange}
            />
          </div>
        )}
      </div>
    </div>
  )
}
