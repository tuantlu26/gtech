import React from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/table'

// Generic wrapper để làm việc với typed data objects
interface TypedDataTableProps<T> {
  readonly data: Array<T>
  readonly columns: Array<ColumnDef<T>>
  readonly isLoading?: boolean
  readonly emptyMessage?: string | React.ReactNode
  readonly enableSelection?: boolean
  readonly rowActions?: (item: T) => Array<any>
  readonly getRowId?: (item: T) => string
  readonly heightContent?: string
  readonly widthContent?: number
  readonly pagination?: {
    current: number
    total: number
    pageSize: number
    onPageChange: (page: number) => void
    showTotal?: boolean
    showSizeChanger?: boolean
    pageSizeOptions?: Array<number>
    onPageSizeChange?: (size: number) => void
  }
}

export function TypedDataTable<T extends Record<string, any>>({
  data,
  columns,
  isLoading,
  emptyMessage,
  enableSelection,
  rowActions,
  getRowId,
  heightContent,
  pagination,
}: TypedDataTableProps<T>) {
  // Cast data và columns để match DataTable expectations
  const typedData = data as Array<Record<string, unknown>>
  const typedColumns = columns as Array<ColumnDef<Record<string, unknown>>>
  const typedRowActions = rowActions as
    | ((item: Record<string, unknown>) => Array<any>)
    | undefined
  const typedGetRowId = getRowId as
    | ((item: Record<string, unknown>) => string)
    | undefined

  return (
    <DataTable
      data={typedData}
      columns={typedColumns}
      isLoading={isLoading}
      emptyMessage={
        typeof emptyMessage === 'string' ? emptyMessage : 'Không có dữ liệu'
      }
      enableSelection={enableSelection}
      rowActions={typedRowActions}
      getRowId={typedGetRowId}
      heightContent={heightContent}
      pagination={pagination}
    />
  )
}
