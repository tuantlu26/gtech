import { useCallback, useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import type { FilterState } from '@/types/date-range-picker.types'
import { Card } from '@/components/ui/card'
import EmptyState from '@/components/diary/people-faces/EmptyState'
import FilterControls from '@/components/diary/people-faces/FilterControls'
import SearchByImageCard from '@/components/diary/people-faces/SearchByImageCard'
import DataTable from '@/components/diary/people-faces/DataTable'
import Pagination from '@/components/diary/people-faces/Pagination'

export const Route = createFileRoute('/diary/people-faces/')({
  component: PeopleFace,
})

function PeopleFace() {
  // State cho filters - sử dụng một object thay vì nhiều useState
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    cameraId: '',
    dateRange: undefined,
    alertType: '',
  })

  // State cho search image - thêm để track việc tìm kiếm bằng ảnh
  const [searchImage, setSearchImage] = useState<File | null>(null)

  // State cho pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Callback để update filters - memoized để tránh re-render không cần thiết
  const handleFiltersChange = useCallback(
    (newFilters: Partial<FilterState>) => {
      setFilters((prev) => ({ ...prev, ...newFilters }))
      setCurrentPage(1) // Reset về trang đầu khi filter thay đổi
    },
    [],
  )

  // Callback để xử lý search image từ FilterControls
  const handleImageSearch = useCallback((file: File | null) => {
    setSearchImage(file)
    setCurrentPage(1) // Reset về trang đầu khi search bằng ảnh
  }, [])

  // Callback để thay đổi trang
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page)
  }, [])

  // Mock data - trong thực tế sẽ lấy từ API
  const mockData = useMemo(() => {
    return Array.from({ length: 60 }, (_, index) => ({
      id: index + 1,
      stt: index + 1,
      imageUrl: `https://lh3.googleusercontent.com/juxSjE6MUZztTw56x8QpR0E6ZaVS2jLQqdLNSxha_Ds2FvezwnBPIdbPmnwVFzspUvsbkXc7ek3v1Ui2ID_TXBO7CEjaVmK5LLGA9pjj=w622`,
      matchPercentage: Math.floor(Math.random() * 40) + 55, // 55-95%
      eventName: `Nhận diện người lạ, Ngã tư Hoè Nhai - Quán Thánh`,
      timestamp: '30/06/2025 12:22:11',
    }))
  }, [])

  // Logic phân trang
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return mockData.slice(startIndex, endIndex)
  }, [mockData, currentPage, itemsPerPage])

  const totalPages = useMemo(() => {
    return Math.ceil(mockData.length / itemsPerPage)
  }, [mockData.length, itemsPerPage])

  // Logic kiểm tra có data hay không - chỉ hiển thị khi có search
  const hasData = useMemo(() => {
    // Chỉ hiển thị data khi có search query (text) hoặc search image
    const hasTextSearch = filters.searchQuery.trim() !== ''
    const hasImageSearch = searchImage !== null

    return (hasTextSearch || hasImageSearch) && mockData.length > 0
  }, [filters.searchQuery, searchImage, mockData.length])

  return (
    <div className="relative size-full rounded-xl bg-white">
      <div className="relative size-full">
        {/* Main content container */}
        <div className="flex size-full flex-col gap-5 p-5">
          {/* Header Section */}
          <div className="flex w-full flex-row items-center justify-start gap-5">
            <h1 className="whitespace-nowrap text-2xl font-extrabold leading-[30px] text-gray-900">
              Người và gương mặt
            </h1>
          </div>

          {/* Content Section */}
          <div className="flex w-full h-full flex-row items-start justify-start gap-5">
            <Card className="min-h-px min-w-px grow self-stretch rounded-xl bg-white overflow-x-auto">
              <div className="relative size-full">
                <div className="flex size-full flex-col gap-3 p-4">
                  {/* Filter Controls */}
                  <FilterControls
                    filters={filters}
                    onFiltersChange={handleFiltersChange}
                    onImageSearch={handleImageSearch}
                    searchImage={searchImage}
                  />

                  {/* Data Content hoặc Empty State */}
                  <div className="flex h-full w-full flex-col gap-3">
                    <div className="w-full bg-white h-full">
                      {hasData ? (
                        // Layout với SearchByImageCard bên trái và DataTable bên phải
                        <div className="flex h-full gap-3">
                          {/* SearchByImageCard bên trái - chỉ hiển thị khi có search bằng ảnh */}
                          {searchImage && (
                            <SearchByImageCard
                              searchImage={searchImage}
                              onRemove={() => setSearchImage(null)}
                            />
                          )}

                          {/* DataTable và Pagination bên phải */}
                          <div className="flex flex-col gap-3 w-full min-w-0">
                            {/* Container cho DataTable với scroll ngang */}
                            <div className="overflow-x-auto h-[calc(100vh-250px)]">
                              <DataTable data={paginatedData} />
                            </div>

                            {/* Pagination */}
                            <Pagination
                              currentPage={currentPage}
                              totalPages={totalPages}
                              onPageChange={handlePageChange}
                            />
                          </div>
                        </div>
                      ) : (
                        // EmptyState với message khác nhau tùy theo trạng thái
                        <EmptyState />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
