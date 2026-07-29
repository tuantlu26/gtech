import type { ColumnDef } from '@tanstack/react-table'
import type { ReactNode } from 'react'

// Content display options cho từng column
export type ContentDisplayOption = 'single-line' | 'multi-line' | 'wrap'

// Extended column meta để hỗ trợ content display và sizing
export interface TableColumnMeta {
  size?: number | string // Hỗ trợ cả number (px) và string (custom width)
  contentDisplay?: ContentDisplayOption
  align?: 'left' | 'center' | 'right'
  width?: string // Custom width CSS (vd: '200px', '50%', 'auto')
}

// Base filter types cho các loại filter khác nhau
export interface BaseFilterConfig {
  key: string
  label: string
  placeholder?: string
}

export interface TextFilterConfig extends BaseFilterConfig {
  type: 'text' | 'search'
}

export interface SelectFilterConfig extends BaseFilterConfig {
  type: 'select'
  options: Array<{ value: string | number; label: string }>
  multiple?: boolean
}

export interface DateFilterConfig extends BaseFilterConfig {
  type: 'date' | 'daterange'
}

export interface NumberFilterConfig extends BaseFilterConfig {
  type: 'number'
  min?: number
  max?: number
}

export type FilterConfig =
  | TextFilterConfig
  | SelectFilterConfig
  | DateFilterConfig
  | NumberFilterConfig

// Table action types
export interface TableAction<T = Record<string, unknown>> {
  label: string
  icon?: ReactNode
  variant?:
    | 'default'
    | 'destructive'
    | 'outline'
    | 'secondary'
    | 'ghost'
    | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  onClick?: (item: T) => void | Promise<void>
  disabled?: boolean | ((item: T) => boolean)
  loading?: boolean
  href?: string
  confirmation?: {
    title: string
    description: string
    confirmText?: string
    cancelText?: string
  }
}

// Bulk action types
export interface BulkAction<T = Record<string, unknown>> {
  label: string
  icon?: ReactNode
  variant?: 'default' | 'destructive' | 'outline' | 'secondary'
  onClick: (selectedItems: Array<T>) => void | Promise<void>
  disabled?: boolean
  loading?: boolean
  confirmation?: {
    title: string
    description: string
    confirmText?: string
    cancelText?: string
  }
}

// Main table props
export interface DataTableProps<T extends Record<string, unknown>> {
  data: Array<T>
  columns: Array<ColumnDef<T>>
  isLoading?: boolean
  emptyMessage?: string
  customHeaderButton?: React.ReactNode
  // Row actions
  rowActions?: (item: T) => Array<TableAction<T>>
  // Bulk selection
  enableSelection?: boolean
  bulkActions?: Array<BulkAction<T>>
  onSelectionChange?: (selectedItems: Array<T>) => void
  // Pagination
  pagination?: {
    current: number
    total: number
    pageSize: number
    onPageChange: (page: number) => void
    showTotal?: boolean
    showSizeChanger?: boolean
    pageSizeOptions?: Array<number>
    onPageSizeChange?: (size: number) => void
  }
  // Custom row key
  getRowId?: (item: T) => string
  // Click row
  onRowClick?: (item: T) => void
  // Custom row styling
  getRowClassName?: (item: T) => string | undefined
  // Custom row style (width, ...)
  getRowStyle?: (item: T) => React.CSSProperties | undefined
  // Expanding related props
  getRowCanExpand?: (row: T) => boolean
  renderSubComponent?: (row: T) => React.ReactNode
  enableExpanding?: boolean
  expandedState?: Record<string, boolean>
  onExpandedChange?: (expandedState: Record<string, boolean>) => void
  // Custom expand button renderer - nhận vào isExpanded state và row data
  renderExpandButton?: (isExpanded: boolean, row: T) => React.ReactNode
  // Custom expanded cell styling
  expandedCellClassName?: string
  // Custom table styling
  tableStyle?: string
  tableHeaderStyle?: string
  tableRowHeaderStyle?: string
  tableBodyStyle?: string
  manualPagination?: boolean
  heightContent?: string
  heightTable?: string
}

// Table header props
export interface TablePageHeaderProps {
  title: string
  subtitle?: string
  searchPlaceholder?: string
  searchValue?: string
  onSearchChange?: (value: string) => void
  actions?: ReactNode
  showSearch?: boolean
  // Props cho multi-select nhóm khách hàng
  showCustomerGroupSelect?: boolean
  customerGroupOptions?: Array<{ value: string | number; label: string }>
  customerGroupValue?: string | number | Array<string | number>
  onCustomerGroupChange?: (values: Array<string | number>) => void
  customerGroupPlaceholder?: string
  // Props cho total count
  totalCount?: number
  totalCountLabel?: string
}

// Table filters props
export interface TableFiltersProps {
  filters: Array<FilterConfig>
  values: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
  onReset?: () => void
  showReset?: boolean
  className?: string
}

// Table pagination props
export interface TablePaginationProps {
  current: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
  showTotal?: boolean
  showSizeChanger?: boolean
  pageSizeOptions?: Array<number>
  onPageSizeChange?: (size: number) => void
}

// Layout props
export interface TablePageLayoutProps {
  title: string
  subtitle?: string
  children: ReactNode
  className?: string
}
