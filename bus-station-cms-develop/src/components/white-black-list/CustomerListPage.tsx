import React, { useCallback, useRef, useState } from 'react'
import { Camera, Search } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { Input } from '../ui/input'
import WhiteBlackListUpdateModal from './WhiteBlackListUpdateModal'
import type { ColumnDef } from '@tanstack/react-table'
import type { TableAction } from '../table/types'
import { TableFilters } from '@/components/table/TableFilters'
import { DataTable } from '@/components/table/DataTable'
import {
  BlackListIcon,
  DetailIcon,
  DropdownIcon,
  EditIcon,
  WhiteListIcon,
} from '@/components/ui/icons'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

// Fake data type for customer list
// Không có group trắng/đen, chỉ là danh sách khách
// Có thể thêm các trường đặc trưng cho khách nếu cần

export type CustomerItem = {
  id: number
  image: string
  code: string
  name: string
  time: string
  location: string
  count: number
  type: 'customer' | 'white' | 'black'
  birthday: string
  phone: string
  email: string
  address: string
}
export const fakeData: Array<CustomerItem> = [
  {
    id: 1,
    image: '/doi-tuong2.png',
    code: 'D77733478',
    name: 'Nguyễn Văn An',
    time: '2020-05-01 06:05:46',
    location: 'Cam #2 - Cổng 1',
    count: 2,
    type: 'customer',
    birthday: '',
    phone: '0388193092',
    email: 'linhnt@gmail.com',
    address: '123 Đường ABC, Quận XYZ, TP. HN',
  },
  {
    id: 2,
    image: '',
    code: 'D77733433',
    name: 'Nguyễn Lê Trung',
    time: '2020-05-01 06:05:46',
    location: 'Cam #11 - Cổng 12',
    count: 5,
    type: 'customer',
    birthday: '',
    phone: '0388193096',
    email: 'linhnt@gmail.com',
    address: '123 Đường ABC, Quận XYZ, TP. HN',
  },
  {
    id: 3,
    image: '',
    code: 'D77733400',
    name: 'Hoàng Thanh',
    time: '2020-05-05 10:21:13',
    location: 'Cam #1 - Cổng 44',
    count: 8,
    type: 'customer',
    birthday: '',
    phone: '0388193099',
    email: 'linhnt@gmail.com',
    address: '123 Đường ABC, Quận XYZ, TP. HN',
  },
]

const filterConfigs = [
  {
    key: 'time',
    label: 'Thời gian',
    type: 'daterange' as const,
    placeholder: 'Tất cả thời gian',
  },
]

const DEFAULT_PAGE_SIZE = 5

export default function CustomerListPage() {
  const navigate = useNavigate()
  const [filters, setFilters] = React.useState<Record<string, unknown>>({})
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const inputRef = useRef<HTMLInputElement>(null)
  const [selectedItems, setSelectedItems] = React.useState<Array<CustomerItem>>(
    [],
  )
  const [showUpdateModal, setShowUpdateModal] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerItem | null>(
    null,
  )

  const filteredData = React.useMemo(() => {
    return fakeData.filter((item) => {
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
      return true
    })
  }, [filters])

  const pagedData = React.useMemo(() => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return filteredData.slice(start, end)
  }, [filteredData, page, pageSize])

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
      accessorKey: 'code',
      header: 'Mã khách',
      cell: ({ row }) => (
        <div className="text-sm font-normal text-[#5C5C5C]">
          {row.original.code}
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

  const getCustomerActions = (item: CustomerItem) => {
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
          setSelectedCustomer(item)
          setShowUpdateModal(true)
        },
      },
      {
        label: 'Chuyển sang DS ưu tiên',
        icon: <WhiteListIcon />, // hoặc icon khác nếu muốn
        variant: 'ghost',
        size: 'icon',
        onClick: () => {
          console.log('🚀 ===== item:', item)
        },
      },
      {
        label: 'Chuyển sang DS đen',
        icon: <BlackListIcon />, // hoặc icon khác nếu muốn
        variant: 'ghost',
        size: 'icon',
        onClick: () => {
          console.log('🚀 ===== item:', item)
        },
      },
    ]
  }

  const getRowActions = useCallback((item: CustomerItem) => {
    return getCustomerActions(item)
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
                    // Xử lý file ở đây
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
              <WhiteListIcon />
              <span>Chuyển sang DS ưu tiên</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center gap-3 py-3 px-4 text-base font-normal text-[#181818]">
              <BlackListIcon />
              <span>Chuyển sang DS đen</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <DataTable
        data={pagedData}
        columns={columns as Array<ColumnDef<CustomerItem>>}
        emptyMessage="Không có dữ liệu"
        enableSelection={true}
        rowActions={
          getRowActions as unknown as (
            item: CustomerItem,
          ) => Array<TableAction<CustomerItem>>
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
          setSelectedCustomer(null)
        }}
        selectedCustomer={selectedCustomer}
      />
    </>
  )
}
