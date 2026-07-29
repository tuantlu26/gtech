import { memo, useCallback } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

interface DataRow {
  id: number
  stt: number
  imageUrl: string
  matchPercentage: number
  eventName: string
  timestamp: string
}

interface DataTableProps {
  data: Array<DataRow>
}

// Component hiển thị một dòng dữ liệu
const DataTableRow = memo(({ row }: { row: DataRow }) => {
  const navigate = useNavigate()

  // Memoize function điều hướng để tránh tạo function mới mỗi lần render
  const handleTraceClick = useCallback(() => {
    navigate({ to: `/diary/people-faces/${row.id}` })
  }, [navigate, row.id])

  return (
    <div className="bg-white rounded-lg border border-[#ededed] mb-2">
      <div className="flex items-center px-3 py-1.5 gap-5">
        {/* STT */}
        <div className="w-[27px] text-[#181818] text-base font-normal leading-5">
          {row.stt}
        </div>

        {/* Đối tượng - Avatar */}
        <div className="w-[66px] h-[66px] rounded overflow-hidden bg-gray-100">
          <img
            src={row.imageUrl}
            alt="Đối tượng"
            className="w-full h-full object-center"
          />
        </div>

        {/* Trùng khớp */}
        <div className="w-[76px]">
          <div className="bg-white border border-[#2d5bff] rounded px-1.5 py-1 flex items-center gap-2">
            <div className="w-1 h-full bg-[#2d5bff] rounded">|</div>
            <span className="text-sm font-normal text-[#181818] leading-[18px]">
              {row.matchPercentage}%
            </span>
          </div>
        </div>

        {/* Tên sự kiện */}
        <div className="flex-1 min-w-[400px]">
          <p className="text-base font-normal text-[#181818] leading-5 truncate">
            {row.eventName}
          </p>
        </div>

        {/* Thời gian ghi nhận */}
        <div className="w-40">
          <p className="text-base font-normal text-[#181818] leading-5">
            {row.timestamp}
          </p>
        </div>

        {/* Thao tác */}
        <div className="w-[97px]">
          <Button
            onClick={handleTraceClick}
            className="bg-[#ecf0ff] hover:bg-[#dde7ff] text-[#2d5bff] font-extrabold text-sm leading-4 tracking-[0.28px] px-5 py-1.5 rounded-lg"
          >
            Truy vết
          </Button>
        </div>
      </div>
    </div>
  )
})

DataTableRow.displayName = 'DataTableRow'

// Component bảng dữ liệu chính
const DataTable = memo(({ data }: DataTableProps) => {
  return (
    <div className="flex flex-col gap-3 min-w-[1200px]">
      {/* Header */}
      <div className="bg-white rounded-lg border border-[#ededed]">
        <div className="flex items-center px-3 py-2 gap-5">
          <div className="w-[27px] text-sm font-bold text-[#5c5c5c] leading-[18px]">
            STT
          </div>
          <div className="w-[66px] whitespace-nowrap text-sm font-bold text-[#5c5c5c] leading-[18px]">
            Đối tượng
          </div>
          <div className="w-[76px] whitespace-nowrap text-sm font-bold text-[#5c5c5c] leading-[18px]">
            Trùng khớp
          </div>
          <div className="flex-1 min-w-[400px] text-sm font-bold text-[#5c5c5c] leading-[18px]">
            Tên sự kiện
          </div>
          <div className="w-40 text-sm font-bold text-[#5c5c5c] leading-[18px]">
            Thời gian ghi nhận
          </div>
          <div className="w-[97px] text-sm font-bold text-[#5c5c5c] leading-[18px]">
            Thao tác
          </div>
        </div>
      </div>

      {/* Data Rows */}
      <div className="flex flex-col gap-2">
        {data.map((row) => (
          <DataTableRow key={row.id} row={row} />
        ))}
      </div>
    </div>
  )
})

DataTable.displayName = 'DataTable'

export default DataTable
