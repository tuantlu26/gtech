import { FilterConfig } from '../common/table/types';

export const foodcourtTableFilterConfigs: FilterConfig[] = [
  {
    key: 'search',
    label: 'Tìm kiếm',
    type: 'search',
    placeholder: 'Số bàn hoặc mã QR...',
  },
  {
    key: 'isActive',
    label: 'Trạng thái',
    type: 'select',
    options: [
      { value: 'all', label: 'Tất cả' },
      { value: 'true', label: 'Chỉ hoạt động' },
      { value: 'false', label: 'Chỉ không hoạt động' },
    ],
    placeholder: 'Chọn trạng thái',
  },
];
