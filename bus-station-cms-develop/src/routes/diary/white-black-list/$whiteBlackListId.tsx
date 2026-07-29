import React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import type { WhiteBlackListItem } from '@/components/white-black-list/WhiteListPage'
import { Button } from '@/components/ui/button'
import { BackHomeIcon, EditIcon } from '@/components/ui/icons'
import { TableFilters } from '@/components/table/TableFilters'
import { TablePagination } from '@/components/table/TablePagination'
import WhiteBlackListUpdateModal from '@/components/white-black-list/WhiteBlackListUpdateModal'
import PeopleFaceTraceModal from '@/components/white-black-list/PeopleFaceTraceModal'

const fakeDetail = {
  id: 1,
  name: 'Nguyễn Thị Linh',
  code: 'D47374432',
  group: 'Danh sách trắng',
  count: 32,
  avatar: '/doi-tuong1.png',
  birthday: '01/01/2000',
  phone: '0909090909',
  email: 'linh@gmail.com',
  address: '123 Đường ABC, Quận XYZ, TP. HCM',
}
const fakeImages = Array.from({ length: 12 }).map((_, i) => ({
  url: '/doi-tuong1.png',
  camera: [
    'Camera #2 - Cổng 1',
    'Camera #11 - Cổng ra',
    'Camera #54 - Cổng 1',
    'Camera #74 - Cổng 1',
    'Camera #1 - Cổng 1',
    'Camera #2 - Cổng 5',
    'Camera #2 - Cổng 2',
    'Camera #2 - Cổng 7',
    'Camera #2 - Cổng 8',
    'Camera công 2 - Khu A',
    'Camera #1 - Cổng 1',
    'Camera #1 - Cổng 24',
  ][i % 12],
  time: '01/01/2025 09:00:00',
}))

const filterConfigs = [
  {
    key: 'camera',
    label: 'Camera ghi nhận',
    type: 'select' as const,
    options: fakeImages.map((img) => ({
      value: img.camera,
      label: img.camera,
    })),
  },
  {
    key: 'date',
    label: 'Thời gian',
    type: 'daterange' as const,
    placeholder: 'Chọn khoảng thời gian',
  },
]

const PAGE_SIZE_OPTIONS = [6, 12, 24]

const WhiteBlackListDetailPage = () => {
  const navigate = useNavigate()
  const [filters, setFilters] = React.useState<Record<string, unknown>>({})
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(12)
  const [showUpdateModal, setShowUpdateModal] = React.useState(false)
  const [showTraceModal, setShowTraceModal] = React.useState(false)
  // Tính toán dữ liệu trang hiện tại
  const pagedImages = React.useMemo(() => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return fakeImages.slice(start, end)
  }, [page, pageSize])

  const handleTraceClick = () => {
    setShowTraceModal(true)
  }

  return (
    <div className="w-full h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b mb-5">
        <div className="flex items-center gap-4">
          <button
            className="cursor-pointer hover:bg-gray-100 rounded"
            onClick={() => navigate({ to: '/diary/white-black-list' })}
          >
            <BackHomeIcon />
          </button>
          <p className="font-extrabold text-2xl">{fakeDetail.name}</p>
        </div>
        <Button
          size="lg"
          className="rounded-lg bg-[#ECF0FF] text-[#2D5BFF] font-extrabold text-base px-8 py-3 w-fit"
          onClick={() => setShowUpdateModal(true)}
        >
          <span>
            <EditIcon />
          </span>
          Cập nhật
        </Button>
      </div>
      <WhiteBlackListUpdateModal
        isOpen={showUpdateModal}
        onClose={() => setShowUpdateModal(false)}
        selectedCustomer={fakeDetail as unknown as WhiteBlackListItem}
      />
      {/* Info section */}
      <div className="flex gap-8 mb-4 px-5">
        {/* Avatar + Truy vết */}
        <div className="p-2 rounded bg-[#F5F5F5]">
          <img
            src={fakeDetail.avatar}
            alt={fakeDetail.name}
            className="w-40 h-28 mb-2 object-cover"
          />
          <Button
            onClick={handleTraceClick}
            className="w-full text-base font-extrabold"
          >
            Truy vết
          </Button>
        </div>
        <PeopleFaceTraceModal
          isOpen={showTraceModal}
          onClose={() => setShowTraceModal(false)}
        />
        {/* Info */}
        <div className="flex flex-col gap-2 mb-4 flex-1 justify-center">
          <div className="flex gap-8">
            <div className="w-40 text-[#5C5C5C] text-base font-bold">
              Họ và tên
            </div>
            <div className="font-bold text-[#181818] text-base">
              {fakeDetail.name || 'Người lạ'}
            </div>
          </div>
          <div className="flex gap-8">
            <div className="w-40 text-[#5C5C5C] text-base font-bold">
              Mã đối tượng
            </div>
            <div className="font-bold text-[#181818] text-base">
              {fakeDetail.code || '-'}
            </div>
          </div>
          <div className="flex gap-8">
            <div className="w-40 text-[#5C5C5C] text-base font-bold">Nhóm</div>
            <div className="font-bold text-[#181818] text-base">
              {fakeDetail.group}
            </div>
          </div>
          <div className="flex gap-8">
            <div className="w-40 text-[#5C5C5C] text-base font-bold">
              Số lần xuất hiện
            </div>
            <div className="font-bold text-[#181818] text-base">
              {fakeDetail.count}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 mb-4 flex-1 justify-center">
          <div className="flex gap-8">
            <div className="w-40 text-[#5C5C5C] text-base font-bold">
              Ngày sinh
            </div>
            <div className="font-bold text-[#181818] text-base">
              {fakeDetail.birthday || '-'}
            </div>
          </div>
          <div className="flex gap-8">
            <div className="w-40 text-[#5C5C5C] text-base font-bold">
              Điện thoại
            </div>
            <div className="font-bold text-[#181818] text-base">
              {fakeDetail.phone || '-'}
            </div>
          </div>
          <div className="flex gap-8">
            <div className="w-40 text-[#5C5C5C] text-base font-bold">Email</div>
            <div className="font-bold text-[#181818] text-base">
              {fakeDetail.email || '-'}
            </div>
          </div>
          <div className="flex gap-8">
            <div className="w-40 text-[#5C5C5C] text-base font-bold">
              Địa chỉ
            </div>
            <div className="font-bold text-[#181818] text-base">
              {fakeDetail.address || '-'}
            </div>
          </div>
        </div>
      </div>
      {/* Filter section dùng TableFilters */}
      <div className="flex gap-3 px-5">
        <TableFilters
          filters={filterConfigs}
          values={filters}
          onChange={(key, value) =>
            setFilters((prev) => ({ ...prev, [key]: value }))
          }
          onReset={() => setFilters({})}
        />
      </div>
      {/* Image grid */}
      <div className="grid grid-cols-6 gap-4 p-5">
        {pagedImages.map((img, idx) => (
          <div key={idx} className="rounded border border-[#E4E4E7] bg-white">
            <img
              src={img.url}
              alt=""
              className="w-full h-32 object-cover rounded-t mb-2"
              loading="lazy"
            />
            <div className="font-bold text-sm text-[#181818] mb-1 px-2">
              {img.camera}
            </div>
            <div className="text-xs font-bold text-[#747474] px-2 pb-2">
              {img.time}
            </div>
          </div>
        ))}
      </div>
      {/* Pagination TablePagination */}
      <div className="px-5 pb-4">
        <TablePagination
          current={page}
          total={fakeImages.length}
          pageSize={pageSize}
          onPageChange={setPage}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setPage(1)
          }}
        />
      </div>
    </div>
  )
}

export const Route = createFileRoute(
  '/diary/white-black-list/$whiteBlackListId',
)({
  component: WhiteBlackListDetailPage,
})
