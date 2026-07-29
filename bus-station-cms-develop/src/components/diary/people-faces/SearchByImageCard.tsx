import { memo } from 'react'
import { X } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface SearchByImageCardProps {
  searchImage: File
  onRemove?: () => void
}

// Component hiển thị card tìm kiếm bằng hình ảnh
const SearchByImageCard = memo(
  ({ searchImage, onRemove }: SearchByImageCardProps) => {
    console.log('🚀 ===== searchImage:', searchImage)
    // Tạo URL để preview ảnh
    const imageUrl =
      'https://lh3.googleusercontent.com/juxSjE6MUZztTw56x8QpR0E6ZaVS2jLQqdLNSxha_Ds2FvezwnBPIdbPmnwVFzspUvsbkXc7ek3v1Ui2ID_TXBO7CEjaVmK5LLGA9pjj=w622'

    return (
      <Card className="min-w-[280px] bg-white p-4 border border-[#ededed] rounded-2xl">
        <div className="flex flex-col gap-5">
          {/* Title */}
          <div className="text-center">
            <h3 className="text-sm font-bold text-[#181818] leading-[18px]">
              Tìm kiếm bằng hình ảnh
            </h3>
          </div>

          {/* Image Block */}
          <div className="relative">
            <img
              alt="search-by-image"
              src={imageUrl}
              className="min-w-[248px] h-[228px] rounded-[14px] object-cover"
            />
            {/* Close button */}
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-2.5 right-2.5 w-7 h-7 p-2.5 bg-white/75 hover:bg-white/90 rounded-lg"
              onClick={onRemove}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Match Rate Field */}
          <div className="bg-[#f8f8f8] rounded-lg p-4 h-[50px] flex items-center">
            <div className="flex flex-col flex-1">
              <div className="text-xs font-bold text-[#5c5c5c] leading-4 mb-1">
                Tỷ lệ trùng khớp
              </div>
              <div className="text-sm font-bold text-[#181818] leading-[18px]">
                95%
              </div>
            </div>
            <div className="w-4 h-4 ml-3">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2 6L8 12L14 6"
                  stroke="#7C7B7B"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </Card>
    )
  },
)

SearchByImageCard.displayName = 'SearchByImageCard'

export default SearchByImageCard
