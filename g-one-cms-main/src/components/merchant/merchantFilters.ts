import { FilterConfig } from '~/components/common/table/types';

/**
 * Cấu hình filters cho Merchant management
 * Tách riêng để dễ maintain và tái sử dụng
 */
export const merchantFilterConfigs: FilterConfig[] = [
  {
    key: 'name',
    label: 'Tên đối tác',
    type: 'text',
    placeholder: 'Nhập tên đối tác...',
  },
  {
    key: 'contact_email',
    label: 'Email',
    type: 'text',
    placeholder: 'Nhập email...',
  },
  {
    key: 'is_active',
    label: 'Trạng thái',
    type: 'select',
    options: [
      { value: 'all', label: 'Tất cả' },
      { value: 'true', label: 'Hoạt động' },
      { value: 'false', label: 'Không hoạt động' },
    ],
    placeholder: 'Chọn trạng thái',
  },
  {
    key: 'limit',
    label: 'Số lượng hiển thị',
    type: 'select',
    options: [
      { value: 10, label: '10' },
      { value: 20, label: '20' },
      { value: 50, label: '50' },
      { value: 100, label: '100' },
    ],
    placeholder: 'Chọn số lượng',
  },
];
