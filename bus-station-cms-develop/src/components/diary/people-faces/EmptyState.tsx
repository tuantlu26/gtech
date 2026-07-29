import { Users } from 'lucide-react'

const EmptyState = () => {
  return (
    <div className="flex min-h-[620px] w-full items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-center">
        {/* Icon container với styling giống Figma */}
        <div className="flex size-20 items-center justify-center rounded-full bg-gray-100 p-2.5">
          <Users className="size-8 text-gray-600" />
        </div>

        {/* Text mô tả */}
        <p className="w-80 text-base font-normal leading-5 text-gray-900">
          Tìm kiếm thông tin người để xem chi tiết
        </p>
      </div>
    </div>
  )
}

export default EmptyState
