import React from 'react'
import { useNavigate } from '@tanstack/react-router'
import { TableFilters } from '@/components/table/TableFilters'
import { DataTable } from '@/components/table/DataTable'
import type { ColumnDef } from '@tanstack/react-table'
import type { FilterConfig } from '@/components/table/types'

// Fake data for security warnings
type SecurityWarningItem = {
  id: number
  camera: string
  location: string
  area: string
  time: string
  type: string
  [key: string]: string | number // Fix: allow string index for filter access
}

const fakeData: SecurityWarningItem[] = [
  {
    id: 1,
    camera: 'Camera 1',
    location: 'Sảnh chính',
    area: 'Sảnh chính',
    time: 'hh:mm, dd/mm/yyyy',
    type: 'Hành vi nghi vấn',
  },
  {
    id: 2,
    camera: 'Camera 2',
    location: 'Sảnh chính',
    area: 'Sảnh chính',
    time: 'hh:mm, dd/mm/yyyy',
    type: 'Hành vi nghi vấn',
  },
  {
    id: 3,
    camera: 'Camera 3',
    location: 'Sảnh phụ',
    area: 'Sảnh phụ',
    time: 'hh:mm, dd/mm/yyyy',
    type: 'Xâm nhập trái phép',
  },
  {
    id: 4,
    camera: 'Camera 4',
    location: 'Sảnh phụ',
    area: 'Sảnh phụ',
    time: 'hh:mm, dd/mm/yyyy',
    type: 'Hành vi nghi vấn',
  },
  {
    id: 5,
    camera: 'Camera 5',
    location: 'Sảnh phụ',
    area: 'Sảnh phụ',
    time: 'hh:mm, dd/mm/yyyy',
    type: 'Xâm nhập trái phép',
  },
  {
    id: 6,
    camera: 'Camera 6',
    location: 'Cổng vào 1',
    area: 'Cổng vào 1',
    time: 'hh:mm, dd/mm/yyyy',
    type: 'Hành vi nghi vấn',
  },
  {
    id: 7,
    camera: 'Camera 7',
    location: 'Cổng vào 2',
    area: 'Cổng vào 2',
    time: 'hh:mm, dd/mm/yyyy',
    type: 'Hành vi nghi vấn',
  },
  {
    id: 8,
    camera: 'Camera 8',
    location: 'Cổng vào 3',
    area: 'Cổng vào 3',
    time: 'hh:mm, dd/mm/yyyy',
    type: 'Hành vi nghi vấn',
  },
  {
    id: 9,
    camera: 'Camera 9',
    location: 'Cổng ra 4',
    area: 'Cổng ra 4',
    time: 'hh:mm, dd/mm/yyyy',
    type: 'Hành vi nghi vấn',
  },
  {
    id: 10,
    camera: 'Camera 10',
    location: 'Cổng ra 1',
    area: 'Cổng ra 1',
    time: 'hh:mm, dd/mm/yyyy',
    type: 'Hành vi nghi vấn',
  },
]

// Filter configs for TableFilters
const filterConfigs: FilterConfig[] = [
  {
    key: 'search',
    label: 'Tìm kiếm theo tên camera, vị trí, khu vực',
    type: 'search' as const,
    placeholder: 'Tìm kiếm theo tên camera, vị trí, khu vực',
  },
  {
    key: 'type',
    label: 'Loại vi phạm',
    type: 'select' as const,
    options: [
      { value: 'Hành vi nghi vấn', label: 'Hành vi nghi vấn' },
      { value: 'Xâm nhập trái phép', label: 'Xâm nhập trái phép' },
    ],
    placeholder: 'Tất cả loại vi phạm',
  },
  {
    key: 'camera',
    label: 'Camera',
    type: 'select' as const,
    options: [
      { value: 'Camera 1', label: 'Camera 1' },
      { value: 'Camera 2', label: 'Camera 2' },
      { value: 'Camera 3', label: 'Camera 3' },
      { value: 'Camera 4', label: 'Camera 4' },
      { value: 'Camera 5', label: 'Camera 5' },
      { value: 'Camera 6', label: 'Camera 6' },
      { value: 'Camera 7', label: 'Camera 7' },
      { value: 'Camera 8', label: 'Camera 8' },
      { value: 'Camera 9', label: 'Camera 9' },
      { value: 'Camera 10', label: 'Camera 10' },
    ],
    placeholder: 'Tất cả camera',
  },
  {
    key: 'location',
    label: 'Vị trí',
    type: 'select' as const,
    options: [
      { value: 'Sảnh chính', label: 'Sảnh chính' },
      { value: 'Sảnh phụ', label: 'Sảnh phụ' },
      { value: 'Cổng vào 1', label: 'Cổng vào 1' },
      { value: 'Cổng vào 2', label: 'Cổng vào 2' },
      { value: 'Cổng vào 3', label: 'Cổng vào 3' },
      { value: 'Cổng ra 1', label: 'Cổng ra 1' },
      { value: 'Cổng ra 2', label: 'Cổng ra 2' },
    ],
    placeholder: 'Tất cả vị trí',
  },
  {
    key: 'area',
    label: 'Khu vực',
    type: 'select' as const,
    options: [
      { value: 'Sảnh chính', label: 'Sảnh chính' },
      { value: 'Sảnh phụ', label: 'Sảnh phụ' },
      { value: 'Cổng vào 1', label: 'Cổng vào 1' },
      { value: 'Cổng vào 2', label: 'Cổng vào 2' },
      { value: 'Cổng vào 3', label: 'Cổng vào 3' },
      { value: 'Cổng ra 1', label: 'Cổng ra 1' },
      { value: 'Cổng ra 2', label: 'Cổng ra 2' },
    ],
    placeholder: 'Tất cả khu vực',
  },
]

// Table columns definition
const columns: ColumnDef<any>[] = [
  {
    accessorKey: 'id',
    header: 'STT',
    cell: ({ row }) => row.index + 1,
    size: 50,
    meta: { contentDisplay: 'single-line' },
  },
  {
    accessorKey: 'camera',
    header: 'Tên camera',
    meta: { contentDisplay: 'single-line' },
  },
  {
    accessorKey: 'location',
    header: 'Vị trí',
    meta: { contentDisplay: 'single-line' },
  },
  {
    accessorKey: 'area',
    header: 'Khu vực',
    meta: { contentDisplay: 'single-line' },
  },
  {
    accessorKey: 'time',
    header: 'Thời gian sự kiện',
    meta: { contentDisplay: 'single-line' },
  },
  {
    accessorKey: 'type',
    header: 'Loại vi phạm',
    meta: { contentDisplay: 'single-line' },
  },
  {
    id: 'actions',
    header: 'Thao tác',
    cell: ({ row }) => {
      const navigate = useNavigate()
      return (
        <button
          className="text-primary hover:underline"
          onClick={() =>
            navigate({ to: `/security-warning/${row.original.id}` })
          }
        >
          Xem thông tin
        </button>
      )
    },
    enableSorting: false,
    enableHiding: false,
    size: 120,
    meta: { sticky: 'right' },
  },
]

export default function SecurityWarning() {
  // State for filter values
  const [filters, setFilters] = React.useState<Record<string, unknown>>({})

  // Lọc dữ liệu theo filter (giả lập, chỉ filter search và select)
  const filteredData = React.useMemo(() => {
    return fakeData.filter((item) => {
      // Search filter
      if (filters.search) {
        const search = String(filters.search).toLowerCase()
        if (
          !(
            item.camera.toLowerCase().includes(search) ||
            item.location.toLowerCase().includes(search) ||
            item.area.toLowerCase().includes(search)
          )
        )
          return false
      }
      // Select filters
      for (const key of ['type', 'camera', 'location', 'area']) {
        if (filters[key] && filters[key] !== '') {
          if (item[key] !== filters[key]) return false
        }
      }
      return true
    })
  }, [filters])

  return (
    <div className="p-6">
      <div className="flex items-center justify-between pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Cảnh báo an ninh</h1>
      </div>
      {/* Bộ lọc */}
      <TableFilters
        filters={filterConfigs}
        values={filters}
        onChange={(key, value) =>
          setFilters((prev) => ({ ...prev, [key]: value }))
        }
        onReset={() => setFilters({})}
      />
      {/* Bảng dữ liệu */}
      <DataTable
        data={filteredData}
        columns={columns}
        emptyMessage="Không có dữ liệu"
      />
    </div>
  )
}
