import { ColumnDef } from '@tanstack/react-table';
import { ReactNode } from 'react';

// Base filter types cho các loại filter khác nhau
export interface BaseFilterConfig {
  key: string;
  label: string;
  placeholder?: string;
}

export interface TextFilterConfig extends BaseFilterConfig {
  type: 'text' | 'search';
}

export interface SelectFilterConfig extends BaseFilterConfig {
  type: 'select';
  options: Array<{ value: string | number; label: string }>;
  multiple?: boolean;
}

export interface DateFilterConfig extends BaseFilterConfig {
  type: 'date' | 'daterange';
}

export interface NumberFilterConfig extends BaseFilterConfig {
  type: 'number';
  min?: number;
  max?: number;
}

export type FilterConfig =
  | TextFilterConfig
  | SelectFilterConfig
  | DateFilterConfig
  | NumberFilterConfig;

// Table action types
export interface TableAction<T = Record<string, unknown>> {
  label: string;
  icon?: ReactNode;
  tooltip?: string; // Thêm trường tooltip
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  onClick?: (item: T) => void | Promise<void>;
  disabled?: boolean | ((item: T) => boolean);
  loading?: boolean;
  href?: string;
  confirmation?: {
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
  };
}

// Bulk action types
export interface BulkAction<T = Record<string, unknown>> {
  label: string;
  icon?: ReactNode;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary';
  onClick: (selectedItems: T[]) => void | Promise<void>;
  disabled?: boolean;
  loading?: boolean;
  confirmation?: {
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
  };
}

// Main table props
export interface DataTableProps<T extends Record<string, unknown>> {
  data: T[];
  columns: ColumnDef<T>[];
  isLoading?: boolean;
  emptyMessage?: string;
  // Row actions
  rowActions?: (item: T) => TableAction<T>[];
  // Bulk selection
  enableSelection?: boolean;
  bulkActions?: BulkAction<T>[];
  onSelectionChange?: (selectedItems: T[]) => void;
  // Pagination
  pagination?: {
    current: number;
    total: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    showTotal?: boolean;
  };
  // Custom row key
  getRowId?: (item: T) => string | number;
}

// Table header props
export interface TablePageHeaderProps {
  title: string;
  subtitle?: string;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  actions?: ReactNode;
  showSearch?: boolean;
}

// Table filters props
export interface TableFiltersProps {
  filters: FilterConfig[];
  values: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  onReset?: () => void;
  showReset?: boolean;
}

// Table pagination props
export interface TablePaginationProps {
  current: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  showTotal?: boolean;
  showSizeChanger?: boolean;
  pageSizeOptions?: number[];
  onPageSizeChange?: (size: number) => void;
}

// Layout props
export interface TablePageLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}
