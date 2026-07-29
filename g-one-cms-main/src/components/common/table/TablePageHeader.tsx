import React from 'react';
import { Input } from '~/components/ui/input';
import { Search } from 'lucide-react';
import { TablePageHeaderProps } from './types';

export const TablePageHeader: React.FC<TablePageHeaderProps> = ({
  title,
  subtitle,
  searchPlaceholder = 'Tìm kiếm...',
  searchValue = '',
  onSearchChange,
  actions,
  showSearch = true,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      {/* Title section */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>

      {/* Actions section */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
        {/* Search input */}
        {showSearch && onSearchChange && (
          <div className="relative min-w-[300px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        )}

        {/* Custom actions */}
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
};
