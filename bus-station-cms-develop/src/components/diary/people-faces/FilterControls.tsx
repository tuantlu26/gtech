import { useCallback, useState } from 'react'
import { Camera, Search } from 'lucide-react'
import type { FilterState } from '@/types/date-range-picker.types'
import type { DateRange } from 'react-day-picker'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import DateRangePicker from '@/components/diary/people-faces/DateRangePicker'
import SearchByImageModal from '@/components/diary/people-faces/SearchByImageModal'

const FilterControls = ({
  filters,
  onFiltersChange,
  onImageSearch,
  searchImage,
}: {
  filters: FilterState
  onFiltersChange: (filters: Partial<FilterState>) => void
  onImageSearch: (file: File | null) => void
  searchImage: File | null
}) => {
  // State cho modal search by image
  const [showSearchByImageModal, setShowSearchByImageModal] = useState(false)

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onFiltersChange({ searchQuery: e.target.value })
    },
    [onFiltersChange],
  )

  // Callback để update camera selection
  const handleCameraChange = useCallback(
    (value: string) => {
      onFiltersChange({ cameraId: value })
    },
    [onFiltersChange],
  )

  // Callback để update alert type
  const handleAlertTypeChange = useCallback(
    (value: string) => {
      onFiltersChange({ alertType: value })
    },
    [onFiltersChange],
  )

  // Callback để update date range
  const handleDateRangeChange = useCallback(
    (range: DateRange | undefined) => {
      onFiltersChange({ dateRange: range })
    },
    [onFiltersChange],
  )

  // Xử lý click camera icon để mở modal
  const handleCameraClick = useCallback(() => {
    setShowSearchByImageModal(true)
  }, [])

  // Xử lý khi chọn ảnh từ modal
  const handleImageSelected = useCallback(
    (file: File) => {
      // Pass ảnh về parent component để xử lý
      onImageSearch(file)
      console.log('Selected image file:', file)
    },
    [onImageSearch],
  )

  return (
    <>
      <div className="flex flex-row flex-wrap items-center gap-3">
        {/* Search Input với styling giống Figma */}
        <div className="flex items-center">
          <div className="flex w-[460px] items-center justify-between">
            <div className="relative flex w-full items-center rounded-xl border border-gray-200 bg-white">
              <div className="flex w-full flex-col justify-center px-3">
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Search className="size-6 text-gray-600" />
                    <Input
                      type="text"
                      placeholder="Tìm kiếm"
                      value={filters.searchQuery}
                      onChange={handleSearchChange}
                      className="border-0 p-0 text-sm shadow-none w-[300px] font-normal text-gray-500 placeholder-gray-500 focus-visible:ring-0"
                    />
                  </div>
                  {/* Camera icon với click handler và visual state */}
                  <Camera
                    className={`size-6 cursor-pointer transition-colors ${
                      searchImage
                        ? 'text-[#2d5bff]'
                        : 'text-gray-600 hover:text-[#2d5bff]'
                    }`}
                    onClick={handleCameraClick}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Camera Selection Dropdown - Updated theo Figma design */}
        <Select value={filters.cameraId} onValueChange={handleCameraChange}>
          <SelectTrigger>
            <div className="flex flex-col gap-1 text-left">
              <SelectValue
                placeholder="Camera ghi nhận"
                className="text-sm font-normal text-[#5C5C5C] leading-[18px]"
                style={{ fontFamily: 'Mulish' }}
              />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="camera-1">Camera tầng 1</SelectItem>
            <SelectItem value="camera-2">Camera tầng 2</SelectItem>
            <SelectItem value="camera-3">Camera sảnh chính</SelectItem>
            <SelectItem value="camera-4">Camera lối vào</SelectItem>
          </SelectContent>
        </Select>

        {/* Date Range Picker */}
        <DateRangePicker
          dateRange={filters.dateRange}
          onDateRangeChange={handleDateRangeChange}
        />

        {/* Alert Type Selection - Updated theo Figma design */}
        <Select value={filters.alertType} onValueChange={handleAlertTypeChange}>
          <SelectTrigger className="w-[190px]">
            <div className="flex flex-col gap-1 text-left">
              <SelectValue
                placeholder="Loại cảnh báo"
                className="text-sm font-normal text-[#5C5C5C] leading-[18px]"
                style={{ fontFamily: 'Mulish' }}
              />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="unauthorized">Người không được phép</SelectItem>
            <SelectItem value="suspicious">Hành vi đáng ngờ</SelectItem>
            <SelectItem value="crowd">Tập trung đông người</SelectItem>
            <SelectItem value="violence">Bạo lực</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Modal tìm kiếm bằng hình ảnh */}
      <SearchByImageModal
        open={showSearchByImageModal}
        onOpenChange={setShowSearchByImageModal}
        onImageSelected={handleImageSelected}
      />
    </>
  )
}

export default FilterControls
