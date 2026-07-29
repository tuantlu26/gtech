import * as React from 'react';
import { Button } from '../ui/button';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface TicketOrderPaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

// Component phân trang cho ticket order, giống TablePagination.
export const OrderPagination: React.FC<TicketOrderPaginationProps> = React.memo(
  ({ page, total, limit, onPageChange, isLoading }) => {
    const totalPages = Math.ceil(total / limit);
    if (total === 0 || totalPages <= 1) return null;

    // Range hiển thị
    const startItem = (page - 1) * limit + 1;
    const endItem = Math.min(page * limit, total);

    // Nút chuyển trang
    const handleFirstPage = React.useCallback(() => {
      if (page > 1) onPageChange(1);
    }, [page, onPageChange]);
    const handlePreviousPage = React.useCallback(() => {
      if (page > 1) onPageChange(page - 1);
    }, [page, onPageChange]);
    const handleNextPage = React.useCallback(() => {
      if (page < totalPages) onPageChange(page + 1);
    }, [page, totalPages, onPageChange]);
    const handleLastPage = React.useCallback(() => {
      if (page < totalPages) onPageChange(totalPages);
    }, [page, totalPages, onPageChange]);

    // Hiển thị tối đa 5 số trang
    const getVisiblePages = React.useCallback(() => {
      const visiblePages: number[] = [];
      const maxVisible = 5;
      if (totalPages <= maxVisible) {
        for (let i = 1; i <= totalPages; i++) visiblePages.push(i);
      } else {
        let start = Math.max(1, page - 2);
        const end = Math.min(totalPages, start + maxVisible - 1);
        if (end - start < maxVisible - 1) {
          start = Math.max(1, end - maxVisible + 1);
        }
        for (let i = start; i <= end; i++) visiblePages.push(i);
      }
      return visiblePages;
    }, [page, totalPages]);
    const visiblePages = getVisiblePages();

    return (
      <div className="flex items-center justify-between px-2 py-4">
        <div className="text-sm text-muted-foreground">
          Hiển thị {startItem} đến {endItem} trong tổng số {total} đơn
        </div>
        <div className="flex items-center space-x-2">
          {/* First Page */}
          <Button
            variant="outline"
            size="icon"
            onClick={handleFirstPage}
            disabled={page === 1 || isLoading}
            className="h-8 w-8"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          {/* Previous Page */}
          <Button
            variant="outline"
            size="icon"
            onClick={handlePreviousPage}
            disabled={page === 1 || isLoading}
            className="h-8 w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          {/* Page Numbers */}
          {visiblePages.map((pageNumber) => (
            <Button
              key={pageNumber}
              variant={pageNumber === page ? 'default' : 'outline'}
              size="icon"
              onClick={() => onPageChange(pageNumber)}
              disabled={isLoading}
              className="h-8 w-8"
            >
              {pageNumber}
            </Button>
          ))}
          {/* Next Page */}
          <Button
            variant="outline"
            size="icon"
            onClick={handleNextPage}
            disabled={page === totalPages || isLoading}
            className="h-8 w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          {/* Last Page */}
          <Button
            variant="outline"
            size="icon"
            onClick={handleLastPage}
            disabled={page === totalPages || isLoading}
            className="h-8 w-8"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  },
);
// React.memo để tối ưu re-render, chỉ render lại khi props thay đổi.
