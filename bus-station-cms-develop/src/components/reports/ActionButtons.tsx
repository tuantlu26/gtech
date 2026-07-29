import React from 'react'
import { FileSpreadsheet, RefreshCw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ActionButtonsProps {
  onResetFilters?: () => void
  onReload?: () => void
  onExportExcel?: () => void
  isLoading?: boolean
  isRefreshing?: boolean
  activeFiltersCount?: number // Thêm prop để hiển thị số lượng bộ lọc đang active
}

/**
 * Component chứa các action buttons: Reset, Reload, Export Excel
 * Sử dụng cho voucher report actions
 * Hiển thị số lượng bộ lọc đang active trên button reset
 */
export const ActionButtons: React.FC<ActionButtonsProps> = ({
  onResetFilters,
  onReload,
  onExportExcel,
  isLoading = false,
  isRefreshing = false,
  activeFiltersCount = 0,
}) => {
  return (
    <div className="flex items-center space-x-2">
      {/* Reset Filters */}
      <Button
        variant="outline"
        size="sm"
        onClick={onResetFilters}
        disabled={isLoading}
        className="cursor-pointer relative font-bold text-sm"
      >
        <Trash2 className="size-4" />
        Xóa bộ lọc
        {/* Badge hiển thị số lượng bộ lọc đang active */}
        {activeFiltersCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-[#53c41a] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
            {activeFiltersCount}
          </span>
        )}
      </Button>

      {/* Reload */}
      <Button
        variant="outline"
        size="sm"
        onClick={onReload}
        disabled={isLoading || isRefreshing}
        className="flex items-center cursor-pointer font-bold text-sm"
      >
        <RefreshCw className={cn('size-4', isRefreshing && 'animate-spin')} />
        Tải lại
      </Button>

      {/* Export Excel */}
      <Button
        variant="outline"
        size="sm"
        onClick={onExportExcel}
        disabled={isLoading}
        className="flex items-center cursor-pointer font-bold text-sm"
      >
        <FileSpreadsheet className="size-4" />
        Xuất excel
      </Button>
    </div>
  )
}
