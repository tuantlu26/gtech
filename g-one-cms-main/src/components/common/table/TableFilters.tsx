import React from 'react';
import { Input } from '~/components/ui/input';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { Calendar } from '~/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover';
import { Card, CardContent } from '~/components/ui/card';
import { CalendarIcon, X, RotateCcw, Search } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { cn } from '~/lib/utils';
import { DateRange } from 'react-day-picker';
import {
  TableFiltersProps,
  FilterConfig,
  TextFilterConfig,
  SelectFilterConfig,
  DateFilterConfig,
  NumberFilterConfig,
} from './types';

export const TableFilters: React.FC<TableFiltersProps> = ({
  filters,
  values,
  onChange,
  onReset,
  showReset = true,
}) => {
  // Local state để lưu trữ values tạm thời trước khi apply
  const [localValues, setLocalValues] = React.useState<Record<string, unknown>>(values);

  // Sync local values với props values khi có thay đổi từ parent
  React.useEffect(() => {
    setLocalValues(values);
  }, [values]);

  // Đếm số filter đang active (dựa trên actual values, không phải local)
  const activeFiltersCount = React.useMemo(() => {
    return Object.entries(values).filter(([, value]) => {
      if (Array.isArray(value)) return value.length > 0;
      return value !== undefined && value !== null && value !== '';
    }).length;
  }, [values]);

  // Check if có thay đổi so với values hiện tại
  const hasChanges = React.useMemo(() => {
    return JSON.stringify(localValues) !== JSON.stringify(values);
  }, [localValues, values]);

  // Handle local value change
  const handleLocalChange = (key: string, value: unknown) => {
    setLocalValues((prev) => {
      const newValues = { ...prev };

      if (value === '' || value === undefined) {
        delete newValues[key];
      } else {
        newValues[key] = value;
      }

      return newValues;
    });
  };

  // Apply filters
  const handleApplyFilters = () => {
    // Apply từng filter từ localValues
    Object.keys(localValues).forEach((key) => {
      if (localValues[key] !== values[key]) {
        onChange(key, localValues[key]);
      }
    });

    // Remove filters không còn trong localValues
    Object.keys(values).forEach((key) => {
      if (!(key in localValues)) {
        onChange(key, undefined);
      }
    });
  };

  // Reset filters
  const handleReset = () => {
    setLocalValues({});
    if (onReset) {
      onReset();
    } else {
      // Reset tất cả filters về giá trị mặc định
      filters.forEach((filter) => {
        onChange(filter.key, undefined);
      });
    }
  };

  const renderFilter = (filter: FilterConfig) => {
    switch (filter.type) {
      case 'text':
      case 'search':
        return (
          <TextFilter
            key={filter.key}
            config={filter as TextFilterConfig}
            value={(localValues[filter.key] as string) || ''}
            onChange={(value) => handleLocalChange(filter.key, value)}
          />
        );

      case 'select':
        return (
          <SelectFilter
            key={filter.key}
            config={filter as SelectFilterConfig}
            value={localValues[filter.key]}
            onChange={(value) => handleLocalChange(filter.key, value)}
          />
        );

      case 'date':
        return (
          <DateFilter
            key={filter.key}
            config={filter as DateFilterConfig}
            value={localValues[filter.key] as Date}
            onChange={(value) => handleLocalChange(filter.key, value)}
          />
        );

      case 'daterange':
        return (
          <DateRangeFilter
            key={filter.key}
            config={filter as DateFilterConfig}
            value={localValues[filter.key] as { from?: Date; to?: Date }}
            onChange={(value) => handleLocalChange(filter.key, value)}
          />
        );

      case 'number':
        return (
          <NumberFilter
            key={filter.key}
            config={filter as NumberFilterConfig}
            value={localValues[filter.key] as number}
            onChange={(value) => handleLocalChange(filter.key, value)}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        {/* Filters grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
          {filters.map(renderFilter)}
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-between">
          <Button
            onClick={handleApplyFilters}
            disabled={!hasChanges}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Search className="h-4 w-4" />
            Áp dụng bộ lọc
          </Button>

          {showReset && activeFiltersCount > 0 && (
            <Button
              variant="outline"
              onClick={handleReset}
              className="flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Xóa bộ lọc
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// Component con cho các loại filter
const TextFilter: React.FC<{
  config: TextFilterConfig;
  value: string;
  onChange: (value: string) => void;
}> = ({ config, value, onChange }) => (
  <div className="space-y-2">
    <label className="text-sm font-medium">{config.label}</label>
    <Input
      placeholder={config.placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

const SelectFilter: React.FC<{
  config: SelectFilterConfig;
  value: unknown;
  onChange: (value: unknown) => void;
}> = ({ config, value, onChange }) => {
  // Chuyển đổi value thành string để so sánh
  const stringValue = value !== undefined && value !== null ? String(value) : '';

  const handleChange = (newValue: string) => {
    // Tìm option tương ứng để lấy kiểu dữ liệu gốc
    const option = config.options.find((opt) => String(opt.value) === newValue);
    onChange(option ? option.value : newValue);
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">{config.label}</label>
      <Select value={stringValue} onValueChange={handleChange}>
        <SelectTrigger className="cursor-pointer">
          <SelectValue placeholder={config.placeholder} />
        </SelectTrigger>
        <SelectContent>
          {config.options.map((option) => (
            <SelectItem key={option.value} value={String(option.value)} className="cursor-pointer">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

const DateFilter: React.FC<{
  config: DateFilterConfig;
  value: Date | undefined;
  onChange: (value: Date | undefined) => void;
}> = ({ config, value, onChange }) => (
  <div className="space-y-2">
    <label className="text-sm font-medium">{config.label}</label>
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-start text-left font-normal',
            !value && 'text-muted-foreground',
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value ? format(value, 'dd/MM/yyyy', { locale: vi }) : config.placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar mode="single" selected={value} onSelect={onChange} initialFocus />
      </PopoverContent>
    </Popover>
  </div>
);

const DateRangeFilter: React.FC<{
  config: DateFilterConfig;
  value: { from?: Date; to?: Date } | undefined;
  onChange: (value: { from?: Date; to?: Date } | undefined) => void;
}> = ({ config, value, onChange }) => {
  // Convert value để compatible với DateRange type
  const dateRange: DateRange | undefined = value
    ? {
        from: value.from,
        to: value.to,
      }
    : undefined;

  const handleChange = (range: DateRange | undefined) => {
    onChange(range ? { from: range.from, to: range.to } : undefined);
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">{config.label}</label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              'w-full justify-start text-left font-normal',
              !value?.from && 'text-muted-foreground',
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {value?.from ? (
              value.to ? (
                <>
                  {format(value.from, 'dd/MM/yyyy', { locale: vi })} -{' '}
                  {format(value.to, 'dd/MM/yyyy', { locale: vi })}
                </>
              ) : (
                format(value.from, 'dd/MM/yyyy', { locale: vi })
              )
            ) : (
              config.placeholder
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <Calendar mode="range" selected={dateRange} onSelect={handleChange} initialFocus />
        </PopoverContent>
      </Popover>
    </div>
  );
};

const NumberFilter: React.FC<{
  config: NumberFilterConfig;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}> = ({ config, value, onChange }) => (
  <div className="space-y-2">
    <label className="text-sm font-medium">{config.label}</label>
    <Input
      type="number"
      placeholder={config.placeholder}
      value={value || ''}
      min={config.min}
      max={config.max}
      onChange={(e) => onChange(e.target.value ? Number(e.target.value) : undefined)}
    />
  </div>
);

const ActiveFilterTag: React.FC<{
  filter: FilterConfig;
  value: unknown;
  onRemove: () => void;
}> = ({ filter, value, onRemove }) => {
  const getDisplayValue = (): string => {
    switch (filter.type) {
      case 'select': {
        const selectConfig = filter as SelectFilterConfig;
        const option = selectConfig.options.find((opt) => opt.value === value);
        return String(option?.label || value || '');
      }

      case 'date':
        return value instanceof Date
          ? format(value, 'dd/MM/yyyy', { locale: vi })
          : String(value || '');

      case 'daterange': {
        const range = value as { from?: Date; to?: Date };
        if (range?.from && range?.to) {
          return `${format(range.from, 'dd/MM/yyyy', { locale: vi })} - ${format(range.to, 'dd/MM/yyyy', { locale: vi })}`;
        }
        return range?.from ? format(range.from, 'dd/MM/yyyy', { locale: vi }) : String(value || '');
      }

      default:
        return String(value || '');
    }
  };

  return (
    <Badge variant="secondary" className="flex items-center gap-1">
      <span className="text-xs">{filter.label}:</span>
      <span>{getDisplayValue()}</span>
      <Button
        variant="ghost"
        size="sm"
        className="h-4 w-4 p-0 ml-1 cursor-pointer"
        onClick={onRemove}
      >
        <X className="h-3 w-3" />
      </Button>
    </Badge>
  );
};
