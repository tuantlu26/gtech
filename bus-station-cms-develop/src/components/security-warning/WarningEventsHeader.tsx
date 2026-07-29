import React from 'react'
import { FileSpreadsheet, RefreshCw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface WarningEventsHeaderProps {
  totalItems: number
  isLoading: boolean
  onRefresh: () => void
  onResetFilters: () => void
  onExport?: () => void
  activeFiltersCount?: number
}

/**
 * Component header cho warning events page
 * Hiển thị tiêu đề, tổng số cảnh báo, và các button actions
 */
export const WarningEventsHeader = React.memo(
  ({
    isLoading,
    onRefresh,
    onResetFilters,
    onExport,
    activeFiltersCount = 0, // Add default value
  }: WarningEventsHeaderProps) => {
    return (
      <div className="flex items-center gap-2">
        {/* <Badge
          variant="outline"
          className="bg-blue-50 text-blue-700 border-blue-200"
        >
          Tổng số cảnh báo tìm thấy: {totalItems}
        </Badge> */}
        <Button
          variant="outline"
          size="sm"
          onClick={onResetFilters}
          disabled={isLoading}
          className="cursor-pointer relative font-bold text-sm"
        >
          <Trash2 className="h-4 w-4" />
          Xóa bộ lọc
          {activeFiltersCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-[#53c41a] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
              {activeFiltersCount}
            </span>
          )}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isLoading}
          className="cursor-pointer font-bold text-sm"
        >
          <RefreshCw className="h-4 w-4" />
          Tải lại
        </Button>
        {onExport && (
          <Button
            variant="outline"
            size="sm"
            onClick={onExport}
            className="cursor-pointer font-bold text-sm"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Xuất excel
          </Button>
        )}
      </div>
    )
  },
)

WarningEventsHeader.displayName = 'WarningEventsHeader'
