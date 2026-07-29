import {
  STATUS_OPTIONS,
  TYPE_OPTIONS,
} from './IdentityClassificationFormDialog'

export interface FilterConfig {
  key: string
  label: string
  type: 'search' | 'select'
  placeholder: string
  options?: Array<{ value: string; label: string }>
}

export const createFilterConfigs = (
  groupOptions: Array<{ value: string; label: string }>,
): Array<FilterConfig> => [
  {
    key: 'search',
    label: 'Tìm kiếm',
    type: 'search',
    placeholder: 'Nhập tên, mã hoặc mô tả...',
  },
  {
    key: 'status',
    label: 'Trạng thái',
    type: 'select',
    options: STATUS_OPTIONS.map((opt) => ({
      value: opt.value.toString(),
      label: opt.label,
    })),
    placeholder: 'Chọn trạng thái',
  },
  {
    key: 'type',
    label: 'Loại',
    type: 'select',
    options: TYPE_OPTIONS.map((opt) => ({
      value: opt.value.toString(),
      label: opt.label,
    })),
    placeholder: 'Chọn loại',
  },
  {
    key: 'collectionId',
    label: 'Nhóm định danh',
    type: 'select',
    options: groupOptions,
    placeholder: 'Chọn nhóm định danh',
  },
]
