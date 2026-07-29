// Component for searching and filtering foodcourt tables
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent } from '../ui/card';
import { Search, Filter, X } from 'lucide-react';
import { TableQueryParams } from '../../types/foodcourt';

interface TableSearchFiltersProps {
  onFiltersChange: (filters: TableQueryParams) => void;
  isLoading?: boolean;
}

const TableSearchFilters: React.FC<TableSearchFiltersProps> = React.memo(
  ({ onFiltersChange, isLoading = false }) => {
    // Local filter state
    const [filters, setFilters] = useState<TableQueryParams>({
      search: '',
      isActive: undefined,
      page: 1,
      limit: 10,
    });

    // Debounced search to avoid too many API calls
    const [searchTerm, setSearchTerm] = useState('');

    // Ref để track xem có phải là thay đổi từ user hay không
    const isUserInteraction = useRef(false);
    const isMounted = useRef(false);

    // Debounce search input - chỉ khi có user interaction
    useEffect(() => {
      if (!isMounted.current) {
        isMounted.current = true;
        return; // Skip lần đầu mount
      }

      const timer = setTimeout(() => {
        setFilters((prev) => ({ ...prev, search: searchTerm, page: 1 }));
        isUserInteraction.current = true; // Đánh dấu là user interaction
      }, 500);

      return () => clearTimeout(timer);
    }, [searchTerm]);

    // Emit filters change - chỉ khi có user interaction thực sự
    useEffect(() => {
      if (!isUserInteraction.current) {
        return; // Không gọi nếu không phải user interaction
      }

      onFiltersChange(filters);
      isUserInteraction.current = false; // Reset flag
    }, [filters, onFiltersChange]);

    // Handle search input change
    const handleSearchChange = useCallback((value: string) => {
      setSearchTerm(value);
    }, []);

    // Handle status filter change
    const handleStatusFilterChange = useCallback((value: string) => {
      let isActive: boolean | undefined;
      if (value === 'active') {
        isActive = true;
      } else if (value === 'inactive') {
        isActive = false;
      } else {
        isActive = undefined;
      }

      setFilters((prev) => ({ ...prev, isActive, page: 1 }));
      isUserInteraction.current = true; // Đánh dấu user interaction
    }, []);

    // Handle limit change
    const handleLimitChange = useCallback((value: string) => {
      const limit = parseInt(value, 10);
      setFilters((prev) => ({ ...prev, limit, page: 1 }));
      isUserInteraction.current = true; // Đánh dấu user interaction
    }, []);

    // Clear all filters
    const handleClearFilters = useCallback(() => {
      setSearchTerm('');
      setFilters({
        search: '',
        isActive: undefined,
        page: 1,
        limit: 10,
      });
      isUserInteraction.current = true; // Đánh dấu user interaction
    }, []);

    // Check if any filters are active
    const hasActiveFilters = searchTerm.length > 0 || filters.isActive !== undefined;

    return (
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            {/* Search Input */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Tìm kiếm theo số bàn hoặc mã QR..."
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-8"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="w-full md:w-48">
              <Select
                value={
                  filters.isActive === true
                    ? 'active'
                    : filters.isActive === false
                      ? 'inactive'
                      : 'all'
                }
                onValueChange={handleStatusFilterChange}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Lọc theo trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="active">Chỉ hoạt động</SelectItem>
                  <SelectItem value="inactive">Chỉ không hoạt động</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Items Per Page */}
            <div className="w-full md:w-32">
              <Select
                value={filters.limit?.toString() || '10'}
                onValueChange={handleLimitChange}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 bàn/trang</SelectItem>
                  <SelectItem value="20">20 bàn/trang</SelectItem>
                  <SelectItem value="50">50 bàn/trang</SelectItem>
                  <SelectItem value="100">100 bàn/trang</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <Button
                variant="outline"
                size="icon"
                onClick={handleClearFilters}
                disabled={isLoading}
                title="Xóa tất cả bộ lọc"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
              <span className="text-sm font-medium">Bộ lọc đang áp dụng:</span>
              {searchTerm && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                  Tìm kiếm: "{searchTerm}"
                </span>
              )}
              {filters.isActive !== undefined && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                  Trạng thái: {filters.isActive ? 'Hoạt động' : 'Không hoạt động'}
                </span>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  },
);

TableSearchFilters.displayName = 'TableSearchFilters';

export default TableSearchFilters;
