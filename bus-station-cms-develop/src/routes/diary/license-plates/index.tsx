import { createFileRoute } from '@tanstack/react-router'
import React, { useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TableFilters } from '@/components/table'
import type { FilterConfig } from '@/components/table/types'

// Mock data cho nhật ký biển số xe
const mockLicensePlatesData = [
  {
    id: 1,
    licensePlate: '30A-12345',
    vehicleImage:
      'https://static.luatvietnam.vn/uploaded/Images/Original/2019/01/04/bien-so-xe_0401085240.jpg',
    timestamp: '2024-01-15 08:30:25',
    location: 'Cổng vào chính',
    confidence: 95.2,
    status: 'Đã xác định',
    device: 'Camera 01',
    vehicleType: 'Xe máy',
  },
  {
    id: 2,
    licensePlate: 'Không xác định',
    vehicleImage:
      'https://tapchigiaothong.qltns.mediacdn.vn/tapchigiaothong.vn/files/minh.phuong/2017/08/12/su-dung-xe-co-bien-so-mo-bi-phat-bao-tien-1416.jpg',
    timestamp: '2024-01-15 08:32:10',
    location: 'Khu vực đợi xe',
    confidence: 45.8,
    status: 'Chưa xác định',
    device: 'Camera 03',
    vehicleType: 'Ô tô',
  },
  {
    id: 3,
    licensePlate: '51B-67890',
    vehicleImage:
      'https://static.luatvietnam.vn/uploaded/Images/Original/2019/01/04/bien-so-xe_0401085240.jpg',
    timestamp: '2024-01-15 08:35:42',
    location: 'Quầy bán vé',
    confidence: 92.7,
    status: 'Đã xác định',
    device: 'Camera 02',
    vehicleType: 'Xe máy',
  },
  {
    id: 4,
    licensePlate: '29C-11111',
    vehicleImage:
      'https://static.luatvietnam.vn/uploaded/Images/Original/2019/01/04/bien-so-xe_0401085240.jpg',
    timestamp: '2024-01-15 08:40:15',
    location: 'Cổng ra',
    confidence: 88.9,
    status: 'Đã xác định',
    device: 'Camera 04',
    vehicleType: 'Ô tô',
  },
]

// Mock data cho tab Thống kê
const mockStatsData = [
  {
    id: 1,
    licensePlate: '29MD101353',
    vehicleImage:
      'https://static.luatvietnam.vn/uploaded/Images/Original/2019/01/04/bien-so-xe_0401085240.jpg',
    color: 'Trắng',
    count: 112,
    locations: 32,
    warning: true,
    badge: 'Hết hạn đăng kiểm',
  },
  {
    id: 2,
    licensePlate: '99H77060',
    vehicleImage:
      'https://static.luatvietnam.vn/uploaded/Images/Original/2019/01/04/bien-so-xe_0401085240.jpg',
    color: 'Trắng',
    count: 12,
    locations: 4,
    warning: false,
  },
  {
    id: 3,
    licensePlate: '89-E118896',
    vehicleImage:
      'https://static.luatvietnam.vn/uploaded/Images/Original/2019/01/04/bien-so-xe_0401085240.jpg',
    color: 'Trắng',
    count: 12,
    locations: 4,
    warning: false,
  },
  {
    id: 4,
    licensePlate: '29D01245',
    vehicleImage:
      'https://static.luatvietnam.vn/uploaded/Images/Original/2019/01/04/bien-so-xe_0401085240.jpg',
    color: 'Vàng',
    count: 12,
    locations: 4,
    warning: true,
    badge: 'Phương tiện gây tai nạn',
  },
  {
    id: 5,
    licensePlate: '60B688888',
    vehicleImage:
      'https://static.luatvietnam.vn/uploaded/Images/Original/2019/01/04/bien-so-xe_0401085240.jpg',
    color: 'Trắng',
    count: 12,
    locations: 4,
    warning: true,
    badge: 'Phương tiện gây tai nạn',
  },
  {
    id: 6,
    licensePlate: '29C199999',
    vehicleImage:
      'https://static.luatvietnam.vn/uploaded/Images/Original/2019/01/04/bien-so-xe_0401085240.jpg',
    color: 'Trắng',
    count: 12,
    locations: 4,
    warning: false,
  },
]

export const Route = createFileRoute('/diary/license-plates/')({
  component: LicensePlatesPage,
})

function LicensePlatesPage() {
  const vehicleTypeFilter = 'all'

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateRange, setDateRange] = useState({})

  // Lọc dữ liệu dựa trên search và filter
  const filteredData = useMemo(() => {
    return mockLicensePlatesData.filter((item) => {
      const matchesSearch =
        item.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.location.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus =
        statusFilter === 'all' || item.status === statusFilter
      const matchesVehicleType =
        vehicleTypeFilter === 'all' || item.vehicleType === vehicleTypeFilter

      return matchesSearch && matchesStatus && matchesVehicleType
    })
  }, [searchTerm, statusFilter, vehicleTypeFilter])

  // Thống kê

  // Card hiển thị thông tin 1 biển số xe (UI giống ảnh mẫu)
  const LicensePlateCard = React.memo(function LicensePlateCard({
    item,
  }: {
    item: (typeof mockLicensePlatesData)[0]
  }) {
    // Xác định có cảnh báo không
    const warning = item.confidence < 60 || item.status !== 'Đã xác định'
    // Border màu đỏ nếu cảnh báo, xám nếu thường
    const borderColor = warning ? 'border-red-400' : 'border-gray-200'
    // Badge cảnh báo
    const badgeText =
      item.status !== 'Đã xác định'
        ? 'Hết hạn đăng kiểm'
        : item.confidence < 60
          ? 'Phương tiện gây tai nạn'
          : ''

    return (
      <Card
        className={`relative flex flex-col p-0 rounded-xl border-2 ${borderColor} bg-white`}
      >
        {/* Ảnh biển số chiếm toàn bộ chiều ngang trên cùng */}
        <img
          src={item.vehicleImage}
          alt={item.licensePlate}
          loading="lazy"
          className="w-full h-28 object-cover rounded-t-xl border-b border-gray-100 bg-white"
        />
        {/* Nội dung dưới ảnh */}
        <div className="flex flex-col gap-1 px-3 pt-2 pb-3 flex-1">
          {/* Biển số xe */}
          <div className="font-bold text-base font-mono tracking-widest text-black leading-tight">
            {item.licensePlate}
            <span className="font-normal text-sm ml-1">
              -{' '}
              {item.vehicleType === 'Xe máy'
                ? 'Trắng'
                : item.vehicleType === 'Ô tô'
                  ? 'Trắng'
                  : item.vehicleType}
            </span>
          </div>
          {/* Thời gian, vị trí */}
          <div className="text-xs text-gray-500 leading-tight">
            {item.timestamp}
          </div>
          <div className="text-xs text-gray-500 leading-tight truncate">
            {item.location}
          </div>
          {/* Badge cảnh báo nếu có */}
          {warning && (
            <div className="mt-2">
              <Badge
                variant="destructive"
                className="w-full justify-center text-xs py-1 bg-red-50 border border-red-300 text-red-700"
              >
                {badgeText}
              </Badge>
            </div>
          )}
        </div>
      </Card>
    )
  })

  // Card thống kê biển số xe (UI giống card ghi nhận)
  const LicensePlateStatsCard = React.memo(function LicensePlateStatsCard({
    item,
  }: {
    item: (typeof mockStatsData)[0]
  }) {
    // Border màu đỏ nếu cảnh báo, xám nếu thường
    const borderColor = item.warning ? 'border-red-400' : 'border-gray-200'
    return (
      <Card
        className={`relative flex flex-col p-0 rounded-xl border-2 ${borderColor} bg-white`}
      >
        {/* Ảnh biển số chiếm toàn bộ chiều ngang trên cùng */}
        <img
          src={item.vehicleImage}
          alt={item.licensePlate}
          loading="lazy"
          className="w-full h-28 object-cover rounded-t-xl border-b border-gray-100 bg-white"
        />
        {/* Nội dung dưới ảnh */}
        <div className="flex flex-col gap-1 px-3 pt-2 pb-3 flex-1">
          {/* Biển số xe */}
          <div className="font-bold text-base font-mono tracking-widest text-black leading-tight">
            {item.licensePlate}
            <span className="font-normal text-sm ml-1">
              - {item.color || 'Trắng'}
            </span>
          </div>
          {/* Số lần ghi nhận, số vị trí xuất hiện */}
          <div className="text-xs text-gray-700 leading-tight">
            Số lần ghi nhận <span className="font-bold ml-1">{item.count}</span>
          </div>
          <div className="text-xs text-gray-700 leading-tight">
            Số vị trí xuất hiện{' '}
            <span className="font-bold ml-1">{item.locations}</span>
          </div>
          {/* Badge cảnh báo nếu có */}
          {item.warning && (
            <div className="mt-2">
              <Badge
                variant="destructive"
                className="w-full justify-center text-xs py-1 bg-red-50 border border-red-300 text-red-700"
              >
                {item.badge || 'Cảnh báo'}
              </Badge>
            </div>
          )}
        </div>
      </Card>
    )
  })

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-gray-900">
          Nhật ký biển số xe
        </h1>
      </div>

      {/* Filter dùng chung cho cả 2 tab */}
      <TableFilters
        filters={
          [
            {
              key: 'search',
              label: 'Tìm kiếm biển số xe',
              type: 'search',
              placeholder: 'Tìm kiếm biển số xe',
            },
            {
              key: 'camera',
              label: 'Camera ghi nhận',
              type: 'select',
              options: [
                { value: 'all', label: 'Camera ghi nhận' },
                { value: 'Đã xác định', label: 'Camera 01' },
                { value: 'Chưa xác định', label: 'Camera 02' },
              ],
            },
            {
              key: 'dateRange',
              label: 'Thời gian',
              type: 'daterange',
            },
          ] as FilterConfig[]
        }
        values={{
          search: searchTerm,
          camera: statusFilter,
          dateRange: dateRange,
        }}
        onChange={(key, value) => {
          if (key === 'search') setSearchTerm((value as string) || '')
          if (key === 'camera') setStatusFilter((value as string) || 'all')
          if (key === 'dateRange')
            setDateRange(value as { from?: Date; to?: Date })
        }}
        onApply={(localValues) => {
          setSearchTerm((localValues.search as string) || '')
          setStatusFilter((localValues.camera as string) || 'all')
          setDateRange(localValues.dateRange as { from?: Date; to?: Date })
        }}
        onReset={() => {
          setSearchTerm('')
          setStatusFilter('all')
          setDateRange({})
        }}
      />

      {/* Tabs UI */}
      <Tabs defaultValue="record" className="w-full">
        <TabsList className="mb-2 border-b border-gray-200 bg-transparent flex gap-6 px-0">
          <TabsTrigger
            value="record"
            className="relative px-0 pb-2 text-lg font-semibold data-[state=active]:text-[#233876] data-[state=active]:border-b-2 data-[state=inactive]:text-gray-400 rounded-none bg-transparent"
          >
            Ghi nhận
          </TabsTrigger>
          <TabsTrigger
            value="stats"
            className="relative px-0 pb-2 text-lg font-semibold data-[state=active]:text-[#233876] data-[state=active]:border-b-2 data-[state=inactive]:text-gray-400 rounded-none bg-transparent"
          >
            Thống kê
          </TabsTrigger>
        </TabsList>
        <TabsContent value="record" className="pt-2">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="font-semibold text-base">
                {filteredData.length} sự kiện
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredData.map((item) => (
                <LicensePlateCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </TabsContent>
        <TabsContent value="stats" className="pt-2">
          <div className="font-semibold text-base mb-2">
            {mockStatsData.length} Phương tiện
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {mockStatsData.map((item) => (
              <LicensePlateStatsCard key={item.id} item={item} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
