import React, { useCallback, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Camera, Search } from 'lucide-react'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import WhiteBlackListUpdateModal from './WhiteBlackListUpdateModal'
import type { ColumnDef } from '@tanstack/react-table'
import type { TableAction } from '../table/types'
import { TableFilters } from '@/components/table/TableFilters'
import { DataTable } from '@/components/table/DataTable'
import {
  BlackListIcon,
  DeleteIcon,
  DetailIcon,
  DropdownIcon,
  EditIcon,
} from '@/components/ui/icons'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

// Fake data type with index signature for filter
export type WhiteBlackListItem = {
  id: number
  image: string
  code: string
  name: string
  group: string
  time: string // Thời gian xuất hiện gần nhất
  location: string // Vị trí xuất hiện gần nhất
  count: number // Số lần xuất hiện
  type: 'customer' | 'white' | 'black'
  birthday: string
  phone: string
  email: string
  address: string
}
const fakeData: Array<WhiteBlackListItem> = [
  {
    id: 1,
    image: '/doi-tuong2.png',
    code: 'D77733478',
    name: 'Nguyễn Văn An',
    group: 'Danh sách trắng',
    time: '2020-05-01 06:05:46',
    location: 'Cam #2 - Cổng 1',
    count: 2,
    type: 'white',
    birthday: '2020-05-01',
    phone: '0999999999',
    email: 'linhnt@gmail.com',
    address: '123 Đường ABC, Quận XYZ, TP. HN',
  },
  {
    id: 2,
    image: '',
    code: 'D77733478',
    name: '',
    group: 'Danh sách trắng',
    time: '2020-05-01 06:05:46',
    location: 'Cam #11 - Cổng 12',
    count: 5,
    type: 'white',
    birthday: '2020-05-01',
    phone: '0999999999',
    email: 'linhnt@gmail.com',
    address: '123 Đường ABC, Quận XYZ, TP. HN',
  },
  {
    id: 3,
    image: '',
    code: 'D77733478',
    name: 'Hoàng Thanh',
    group: 'Danh sách trắng',
    time: '2020-05-05 10:21:13',
    location: 'Cam #1 - Cổng 44',
    count: 8,
    type: 'white',
    birthday: '2020-05-01',
    phone: '0999999999',
    email: 'linhnt@gmail.com',
    address: '123 Đường ABC, Quận XYZ, TP. HN',
  },
  {
    id: 4,
    image: '/doi-tuong3.png',
    code: 'D77733478',
    name: 'Nguyễn Hữu Thành',
    group: 'Danh sách đen',
    time: '2020-05-06 11:24:08',
    location: 'Cam #21 - Cổng 34',
    count: 12,
    type: 'white',
    birthday: '2020-05-01',
    phone: '0999999999',
    email: 'linhnt@gmail.com',
    address: '123 Đường ABC, Quận XYZ, TP. HN',
  },
  {
    id: 5,
    image: '/doi-tuong1.png',
    code: 'D77733478',
    name: 'Nguyễn Thị Lê',
    group: 'Danh sách trắng',
    time: '2020-05-02 07:10:15',
    location: 'Cam #41 - Cổng 20',
    count: 32,
    type: 'white',
    birthday: '2020-05-01',
    phone: '0999999999',
    email: 'linhnt@gmail.com',
    address: '123 Đường ABC, Quận XYZ, TP. HN',
  },
  {
    id: 6,
    image: '',
    code: 'D77733478',
    name: 'Nguyễn Thị Linh',
    group: 'Danh sách trắng',
    time: '2020-05-04 09:18:16',
    location: 'Cam #11 - Cổng 21',
    count: 1,
    type: 'white',
    birthday: '2020-05-01',
    phone: '0999999999',
    email: 'linhnt@gmail.com',
    address: '123 Đường ABC, Quận XYZ, TP. HN',
  },
  {
    id: 7,
    image: '/doi-tuong2.png',
    code: 'D77733478',
    name: 'Phạm Ngọc Quỳnh Anh',
    group: 'Danh sách trắng',
    time: '2020-05-03 08:14:01',
    location: 'Cam #1 - Cổng 24',
    count: 12,
    type: 'white',
    birthday: '2020-05-01',
    phone: '0999999999',
    email: 'linhnt@gmail.com',
    address: '123 Đường ABC, Quận XYZ, TP. HN',
  },
]

// Filter configs
const filterConfigs = [
  {
    key: 'time',
    label: 'Thời gian',
    type: 'daterange' as const,
    placeholder: 'Tất cả thời gian',
  },
]

// Số dòng mỗi trang mặc định
const DEFAULT_PAGE_SIZE = 5

export default function WhiteListPage() {
  const navigate = useNavigate()
  // State filter
  const [filters, setFilters] = React.useState<Record<string, unknown>>({})
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const inputRef = useRef<HTMLInputElement>(null)
  const [selectedItems, setSelectedItems] = React.useState<
    Array<WhiteBlackListItem>
  >([])
  const [showUpdateModal, setShowUpdateModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<WhiteBlackListItem | null>(
    null,
  )

  // Lọc dữ liệu theo filter (giả lập)
  const filteredData = React.useMemo(() => {
    return fakeData.filter((item) => {
      // Search filter
      if (filters.search) {
        const search = String(filters.search).toLowerCase()
        if (
          !(
            item.name.toLowerCase().includes(search) ||
            item.code.toLowerCase().includes(search)
          )
        )
          return false
      }
      // Select filters
      for (const key of ['group', 'status'] as const) {
        if (filters[key] && filters[key] !== '') {
          if (item[key as keyof WhiteBlackListItem] !== filters[key])
            return false
        }
      }
      return true
    })
  }, [filters])

  // Tính toán dữ liệu trang hiện tại
  const pagedData = React.useMemo(() => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return filteredData.slice(start, end)
  }, [filteredData, page, pageSize])

  // Định nghĩa columns bên trong function để access navigate
  const columns: Array<ColumnDef<any>> = [
    {
      accessorKey: 'image',
      header: 'Ảnh',
      cell: ({ row }) => (
        <img
          src={row.original.image || '/use-default.jpeg'}
          alt={row.original.name}
          className="w-15 h-15 rounded object-cover border"
          loading="lazy"
        />
      ),
      enableSorting: false,
    },
    {
      accessorKey: 'name',
      header: 'Tên khách',
      cell: ({ row }) => (
        <div>
          <div className="font-normal text-sm text-[#181818]">
            {row.original.name || 'Người lạ'}
          </div>
          <div className="text-sm font-normal text-[#5C5C5C]">
            Mã: {row.original.code}
          </div>
        </div>
      ),
      enableSorting: false,
    },

    {
      accessorKey: 'time',
      header: 'Thời gian',
      cell: ({ row }) => {
        const [date, time] = row.original.time.split(' ')
        return (
          <div className="flex flex-col items-start text-[13px] text-[#181818] font-normal">
            <span>{date}</span>
            <span>{time}</span>
          </div>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'location',
      header: 'Vị trí xuất hiện gần nhất',
      cell: ({ row }) => <div className="text-sm">{row.original.location}</div>,
      enableSorting: false,
    },
    {
      accessorKey: 'count',
      header: 'Số lần xuất hiện',
      cell: ({ row }) => <div className="text-sm">{row.original.count}</div>,
      enableSorting: false,
    },
  ]

  const getWhiteActions = (item: WhiteBlackListItem) => {
    return [
      {
        label: 'Xem chi tiết',
        icon: <DetailIcon />,
        variant: 'ghost',
        size: 'icon',
        onClick: () => {
          navigate({
            to: '/diary/white-black-list/$whiteBlackListId',
            params: {
              whiteBlackListId: item.id.toString(),
            },
          })
        },
      },
      {
        label: 'Cập nhật',
        icon: <EditIcon />,
        variant: 'ghost',
        size: 'icon',
        onClick: () => {
          setSelectedItem(item)
          setShowUpdateModal(true)
        },
      },
      {
        label: 'Chuyển sang DS đen',
        icon: <BlackListIcon />,
        variant: 'ghost',
        size: 'icon',
      },
      {
        label: 'Xóa khỏi danh sách',
        icon: <DeleteIcon />,
        variant: 'ghost',
        size: 'icon',
      },
    ]
  }

  const getRowActions = useCallback((item: WhiteBlackListItem) => {
    return getWhiteActions(item)
  }, [])

  return (
    <>
      <div className="flex justify-between">
        <div className="flex gap-3">
          <div className="relative h-fit flex w-[460px] items-center px-2 justify-between rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center gap-3">
              <Search className="size-6 text-gray-600" />
              <Input
                type="text"
                placeholder="Tìm kiếm"
                className="border-0 p-0 text-sm shadow-none w-[300px] font-normal text-gray-500 placeholder-gray-500 focus-visible:ring-0"
              />
            </div>
            {/* Camera icon với click handler và visual state */}
            <button type="button" onClick={() => inputRef.current?.click()}>
              <Camera
                className={`size-6 cursor-pointer transition-colors text-[#2D5BFF] `}
              />
              <input
                type="file"
                accept="image/*"
                ref={inputRef}
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    // Xử lý file ở đây, ví dụ:
                    console.log('File đã chọn:', file.name)
                  }
                }}
              />
            </button>
          </div>
          <TableFilters
            filters={filterConfigs}
            values={filters}
            onChange={(key, value) =>
              setFilters((prev) => ({ ...prev, [key]: value }))
            }
            onReset={() => setFilters({})}
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              className="w-fit bg-[#ECF0FF] text-[#2D5BFF] text-sm border-none font-extrabold rounded-lg"
              variant="outline"
              disabled={selectedItems.length === 0}
            >
              Thêm vào
              {selectedItems.length > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-[#2D5BFF] text-white text-xs font-bold">
                  {selectedItems.length}
                </span>
              )}
              <DropdownIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-[230px] rounded">
            <DropdownMenuItem className="flex items-center gap-3 py-3 px-4 text-base font-normal text-[#181818]">
              <BlackListIcon />
              <span>Chuyển sang DS đen</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center gap-3 py-3 px-4 text-base font-normal text-[#181818]">
              <DeleteIcon />
              <span>Xoá khỏi danh sách</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <DataTable
        data={pagedData}
        columns={columns as Array<ColumnDef<WhiteBlackListItem>>}
        emptyMessage="Không có dữ liệu"
        enableSelection={true}
        rowActions={
          getRowActions as unknown as (
            item: WhiteBlackListItem,
          ) => Array<TableAction<WhiteBlackListItem>>
        }
        pagination={{
          current: page,
          total: filteredData.length,
          pageSize,
          onPageChange: (p) => setPage(p),
          onPageSizeChange: (size) => {
            setPageSize(size)
            setPage(1)
          },
          pageSizeOptions: [5, 10, 20],
        }}
        heightContent="h-[calc(100vh-220px)]"
        onSelectionChange={setSelectedItems}
      />

      {/* Modal cập nhật */}
      <WhiteBlackListUpdateModal
        isOpen={showUpdateModal}
        onClose={() => {
          setShowUpdateModal(false)
          setSelectedItem(null)
        }}
        selectedCustomer={selectedItem}
      />
    </>
  )
}
