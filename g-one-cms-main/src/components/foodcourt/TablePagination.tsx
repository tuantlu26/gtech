// Pagination component for foodcourt tables
import React, { useCallback } from 'react';
import { Button } from '../ui/button';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { TablesListResponse } from '../../types/foodcourt';

interface TablePaginationProps {
  pagination: Pick<TablesListResponse, 'page' | 'pages' | 'total' | 'limit'>;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

const TablePagination: React.FC<TablePaginationProps> = React.memo(
  ({ pagination, onPageChange, isLoading = false }) => {
    const { page, pages, total, limit } = pagination;

    // Calculate display range
    const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
    const endItem = total === 0 ? 0 : Math.min(page * limit, total);

    // Handle page navigation
    const handleFirstPage = useCallback(() => {
      if (page > 1) onPageChange(1);
    }, [page, onPageChange]);

    const handlePreviousPage = useCallback(() => {
      if (page > 1) onPageChange(page - 1);
    }, [page, onPageChange]);

    const handleNextPage = useCallback(() => {
      if (page < pages) onPageChange(page + 1);
    }, [page, pages, onPageChange]);

    const handleLastPage = useCallback(() => {
      if (page < pages) onPageChange(pages);
    }, [page, pages, onPageChange]);

    // Generate visible page numbers
    const getVisiblePages = useCallback(() => {
      const visiblePages: number[] = [];
      const maxVisible = 5;

      if (pages <= maxVisible) {
        for (let i = 1; i <= pages; i++) {
          visiblePages.push(i);
        }
      } else {
        let start = Math.max(1, page - 2);
        const end = Math.min(pages, start + maxVisible - 1);

        if (end - start < maxVisible - 1) {
          start = Math.max(1, end - maxVisible + 1);
        }

        for (let i = start; i <= end; i++) {
          visiblePages.push(i);
        }
      }

      return visiblePages;
    }, [page, pages]);

    // Don't render if no data
    if (total === 0) {
      return null;
    }

    const visiblePages = getVisiblePages();

    return (
      <div className="flex items-center justify-between px-2 py-4">
        <div className="text-sm text-muted-foreground">
          Hiển thị {startItem} đến {endItem} trong tổng số {total} bàn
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
            disabled={page === pages || isLoading}
            className="h-8 w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          {/* Last Page */}
          <Button
            variant="outline"
            size="icon"
            onClick={handleLastPage}
            disabled={page === pages || isLoading}
            className="h-8 w-8"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  },
);

TablePagination.displayName = 'TablePagination';

export default TablePagination;
