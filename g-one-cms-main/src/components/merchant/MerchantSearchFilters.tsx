import React, { useState, useCallback } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Search, Filter, X } from 'lucide-react';
import { MerchantQueryParams } from '../../types/merchant';

interface MerchantSearchFiltersProps {
  onFiltersChange: (filters: MerchantQueryParams) => void;
  isLoading?: boolean;
}

const MerchantSearchFilters: React.FC<MerchantSearchFiltersProps> = ({
  onFiltersChange,
  isLoading = false,
}) => {
  const [filters, setFilters] = useState<MerchantQueryParams>({
    page: 1,
    limit: 10,
    search: '',
    name: '',
    email: '',
    isActive: undefined,
  });

  const handleFilterChange = useCallback((key: keyof MerchantQueryParams, value: unknown) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key !== 'page' ? 1 : prev.page,
    }));
  }, []);

  const applyFilters = useCallback(() => {
    onFiltersChange(filters);
  }, [filters, onFiltersChange]);

  const clearFilters = useCallback(() => {
    const clearedFilters: MerchantQueryParams = {
      page: 1,
      limit: filters.limit,
      search: '',
      name: '',
      email: '',
      isActive: undefined,
    };
    setFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  }, [filters.limit, onFiltersChange]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Filter className="h-5 w-5" />
          Bộ lọc tìm kiếm
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label htmlFor="search">Tìm kiếm chung</Label>
            <Input
              id="search"
              placeholder="Tìm theo tên, email..."
              value={filters.search || ''}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="isActive">Trạng thái</Label>
            <Select
              value={filters.isActive === undefined ? 'all' : filters.isActive.toString()}
              onValueChange={(value) =>
                handleFilterChange('isActive', value === 'all' ? undefined : value === 'true')
              }
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="true">Hoạt động</SelectItem>
                <SelectItem value="false">Không hoạt động</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="limit">Số lượng hiển thị</Label>
            <Select
              value={filters.limit?.toString() || '10'}
              onValueChange={(value) => handleFilterChange('limit', parseInt(value))}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <Button onClick={applyFilters} disabled={isLoading}>
            <Search className="h-4 w-4 mr-2" />
            Áp dụng bộ lọc
          </Button>
          <Button variant="outline" onClick={clearFilters} disabled={isLoading}>
            <X className="h-4 w-4 mr-2" />
            Xóa bộ lọc
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default MerchantSearchFilters;
