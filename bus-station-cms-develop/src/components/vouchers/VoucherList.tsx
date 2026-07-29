import React, { memo, useCallback, useMemo } from 'react'
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import { VoucherCard } from './VoucherCard'
import type { Voucher } from '@/types/voucher.types'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface VoucherListProps {
  data: Array<Voucher>
  isLoading?: boolean
  error?: Error | null
  onRetry?: () => void
  onEdit: (voucher: Voucher) => void
  onDelete: (id: string) => void
  onToggleStatus: (id: string, enabled: boolean) => void
  // Pagination props
  total?: number
  page?: number
  totalPages?: number
  onPageChange?: (page: number) => void
  pageSize?: number
  showSizeChanger?: boolean
  onPageSizeChange?: (pageSize: number) => void
  pageSizeOptions?: Array<number>
}

/**
 * Component hiển thị danh sách vouchers dưới dạng card list
 * Tối ưu hóa với React.memo để tránh re-render không cần thiết
 */
export const VoucherList: React.FC<VoucherListProps> = memo(
  ({
    data,
    isLoading = false,
    error,
    onRetry,
    onEdit,
    onDelete,
    onToggleStatus,
    total = 0,
    page = 1,
    totalPages = 1,
    onPageChange,
    pageSize = 10,
    showSizeChanger = false,
    onPageSizeChange,
    pageSizeOptions = [10, 20, 50, 100],
  }) => {
    // Memoized voucher cards
    const voucherCards = useMemo(() => {
      return data.map((voucher, index) => (
        <VoucherCard
          key={voucher.id}
          voucher={voucher}
          index={index}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleStatus={onToggleStatus}
        />
      ))
    }, [data, onEdit, onDelete, onToggleStatus])

    // Memoized page size change handler
    const handlePageSizeChange = useCallback(
      (value: string) => {
        const newPageSize = parseInt(value, 10)
        if (onPageSizeChange) {
          onPageSizeChange(newPageSize)
        }
      },
      [onPageSizeChange],
    )

    // Loading state
    if (isLoading) {
      return (
        <div className="flex justify-center items-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-muted-foreground">
              Đang tải danh sách vouchers...
            </p>
          </div>
        </div>
      )
    }

    // Error state
    if (error) {
      return (
        <Alert className="my-8">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>Có lỗi xảy ra khi tải dữ liệu vouchers.</span>
            {onRetry && (
              <Button onClick={onRetry} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Thử lại
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )
    }

    // Empty state
    if (data.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-muted-foreground">
            <AlertCircle className="h-12 w-12 mx-auto mb-4" />
            <p className="text-lg font-medium">Không có voucher nào</p>
            <p className="text-sm mt-2">Hãy tạo voucher mới để bắt đầu</p>
          </div>
        </div>
      )
    }

    // Enhanced Pagination component
    const PaginationComponent = () => {
      if (totalPages <= 1 && total === 0) return null

      const pageNumbers = []
      const maxVisiblePages = 5
      let startPage = Math.max(1, page - Math.floor(maxVisiblePages / 2))
      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)

      if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1)
      }

      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i)
      }

      return (
        <div className="flex justify-between items-center mt-8 pt-4 border-t">
          {/* Left side - Total count and page size changer */}
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground">Tổng: {total}</div>

            {/* Page size changer */}
            {showSizeChanger && onPageSizeChange && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Hiển thị:</span>
                <Select
                  value={pageSize.toString()}
                  onValueChange={handlePageSizeChange}
                >
                  <SelectTrigger className="w-20 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {pageSizeOptions.map((size) => (
                      <SelectItem key={size} value={size.toString()}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-sm text-muted-foreground">/ trang</span>
              </div>
            )}
          </div>

          {/* Right side - Pagination controls */}
          {onPageChange && (
            <div className="flex items-center gap-1">
              {/* First page */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(1)}
                disabled={page <= 1}
                className="w-8 h-8 p-0"
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>

              {/* Previous page */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1}
                className="w-8 h-8 p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {/* Page numbers */}
              {pageNumbers.map((pageNum) => (
                <Button
                  key={pageNum}
                  variant={page === pageNum ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onPageChange(pageNum)}
                  className="w-8 h-8 p-0"
                >
                  {pageNum}
                </Button>
              ))}

              {/* Next page */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages}
                className="w-8 h-8 p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>

              {/* Last page */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(totalPages)}
                disabled={page >= totalPages}
                className="w-8 h-8 p-0"
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )
    }

    return (
      <div>
        {/* Voucher cards grid */}
        <div className="grid grid-cols-1 gap-4">{voucherCards}</div>

        {/* Enhanced Pagination */}
        <PaginationComponent />
      </div>
    )
  },
)

VoucherList.displayName = 'VoucherList'
