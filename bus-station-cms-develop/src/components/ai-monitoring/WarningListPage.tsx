import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { toast } from 'sonner'
import PeopleFaceTraceModal from '@/components/white-black-list/PeopleFaceTraceModal'
import WarningDetailModal from '@/components/ai-monitoring/WarningDetailModal'
import {
  BackHomeIcon,
  BlackWarningIcon,
  PlayListWarningIcon,
  TracingIcon,
  WhiteWarningIcon,
} from '@/components/ui/icons'
import { checkTypeIcon, warnings } from '@/components/ai-monitoring/waring'
import { DataTable } from '@/components/table/DataTable'
import { TableFilters } from '@/components/table/TableFilters'

// Định nghĩa type cho warning
interface Warning {
  id: number
  camera: string
  type: string
  typeColor: string
  color: string
  title: string
  desc: string
  icon: string
  typeIcon: string
  time: string
  image: string
  cameraId: number
  name?: string
}

export default function WarningListPage() {
  const navigate = useNavigate()

  const [traceOpen, setTraceOpen] = useState(false) // State mở modal truy vết
  const [detailModalOpen, setDetailModalOpen] = useState(false) // State mở modal chi tiết
  const [selectedWarning, setSelectedWarning] = useState<Warning | null>(null) // Warning được chọn
  const [filters, setFilters] = useState<Record<string, unknown>>({})

  // Định nghĩa columns cho DataTable
  const columns = [
    {
      is: 'select',
      accessorKey: 'id',
      header: 'STT',
      cell: ({ row }: { row: any }) => (
        <span className="text-sm">{row.index + 1}</span>
      ),
      meta: { width: 'w-[60px]' },
      enableSorting: false,
    },
    {
      accessorKey: 'image',
      header: 'Ảnh',
      cell: ({ row }: { row: any }) => (
        <div className="w-15 h-15 rounded overflow-hidden">
          <img
            src={row.original.image}
            alt={row.original.title}
            className="w-full h-full object-cover"
          />
        </div>
      ),
      meta: { width: 'w-[80px]' },
      enableSorting: false,
    },
    {
      accessorKey: 'title',
      header: 'Loại phát hiện',
      cell: ({ row }: { row: any }) => {
        const warning = row.original as Warning
        return (
          <div className="flex items-center w-full gap-2">
            <div
              style={{
                color: warning.color,
              }}
            >
              {checkTypeIcon(warning.typeIcon)}
            </div>
            <div>
              <div className="font-bold">{warning.name || warning.title}</div>
              <div className="text-xs text-[#5C5C5C]">{warning.type}</div>
            </div>
          </div>
        )
      },
      meta: { width: 'w-[200px]' },
      enableSorting: false,
    },
    {
      accessorKey: 'camera',
      header: 'Tên camera',
      cell: ({ row }: { row: any }) => (
        <span className="text-sm font-medium">{row.original.camera}</span>
      ),
      meta: { width: 'w-[180px]' },
      enableSorting: false,
    },
    {
      accessorKey: 'time',
      header: 'Thời gian',
      cell: ({ row }: { row: any }) => (
        <span className="text-sm">{row.original.time}</span>
      ),
      meta: { width: 'w-[180px]' },
      enableSorting: true,
    },
    {
      id: 'actions-button',
      header: 'Thao tác',
      cell: ({ row }: { row: any }) => {
        const warning = row.original as Warning
        return (
          <div
            className="flex items-center gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleFullCamera(warning.cameraId)
                }}
                className="cursor-pointer flex items-center justify-center h-7 w-7 rounded-lg bg-[#ECF0FF] hover:bg-blue-500"
              >
                <PlayListWarningIcon />
              </button>
              <p className="text-xs font-bold">Xem trực tiếp</p>
            </div>

            {warning.type === 'Người' && (
              <>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setTraceOpen(true)
                    }}
                    className="cursor-pointer flex items-center justify-center h-7 w-7 rounded-lg bg-[#ECF0FF] hover:bg-blue-500"
                  >
                    <TracingIcon />
                  </button>
                  <p className="text-xs font-bold">Truy vết</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleAddWhiteList()
                    }}
                    className="cursor-pointer flex items-center justify-center h-7 w-7 rounded-lg bg-[#ECF0FF] hover:bg-blue-500"
                  >
                    <WhiteWarningIcon />
                  </button>
                  <p className="text-xs font-bold">Thêm vào DS ưu tiên</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleAddBlackList()
                    }}
                    className="cursor-pointer flex items-center justify-center h-7 w-7 rounded-lg bg-[#ECF0FF] hover:bg-blue-500"
                  >
                    <BlackWarningIcon />
                  </button>
                  <p className="text-xs font-bold">Thêm vào DS đen</p>
                </div>
              </>
            )}
          </div>
        )
      },
      meta: { width: 'w-[600px]' },
      enableSorting: false,
    },
  ]

  const handleAddWhiteList = () => {
    toast.success('Thêm vào danh sách ưu tiên thành công')
  }

  const handleAddBlackList = () => {
    toast.success('Thêm vào danh sách đen thành công')
  }

  // Xử lý mở modal chi tiết
  const handleOpenDetailModal = (warning: Warning) => {
    setSelectedWarning(warning)
    setDetailModalOpen(true)
  }

  // Xử lý đóng modal chi tiết
  const handleCloseDetailModal = () => {
    setDetailModalOpen(false)
    setSelectedWarning(null)
  }

  // Xử lý phóng to camera
  const handleFullCamera = (cameraId: number) => {
    toast.success(`Đang mở camera ${cameraId} ở chế độ toàn màn hình`)
    // Navigate về trang ai-monitoring với cameraId
    navigate({
      to: '/ai-monitoring',
      search: { cameraId: cameraId.toString() },
    })
  }

  const filterConfigs = [
    {
      key: 'search',
      type: 'text' as const,
      label: 'Tìm kiếm',
      placeholder: 'Tìm kiếm',
      icon: <Search className="h-4 w-4" />,
    },
    {
      key: 'detectionType',
      type: 'select' as const,
      label: 'Loại phát hiện',
      placeholder: 'Loại phát hiện',
      options: [
        { value: 'all', label: 'Tất cả' },
        { value: 'fire', label: 'Cảnh báo khói cháy' },
        { value: 'crowd', label: 'Phát hiện đám đông' },
        { value: 'weapon', label: 'Phát hiện cầm vũ khí' },
        { value: 'fight', label: 'Phát hiện đánh nhau' },
        { value: 'intrusion', label: 'Phát hiện xâm nhập' },
        { value: 'forgot', label: 'Phát hiện đồ bỏ quên' },
        { value: 'face', label: 'Nhận diện người' },
        { value: 'slip', label: 'Phát hiện người bị ngã' },
      ],
    },
    {
      key: 'timeRange',
      type: 'daterange' as const,
      label: 'Khoảng thời gian',
      placeholder: 'Khoảng thời gian',
    },
  ]

  return (
    <div className="container mx-auto p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          className="cursor-pointer hover:bg-gray-100 rounded"
          onClick={() =>
            navigate({ to: '/ai-monitoring', search: { cameraId: '' } })
          }
        >
          <BackHomeIcon />
        </button>
        <p className="text-2xl font-extrabold">Danh sách phát hiện</p>
      </div>

      {/* Filters */}
      <div className="flex justify-start">
        <TableFilters
          filters={filterConfigs}
          values={filters}
          onChange={(key, value) =>
            setFilters((prev) => ({ ...prev, [key]: value }))
          }
          onReset={() => setFilters({})}
        />
      </div>

      {/* DataTable */}
      <DataTable
        data={warnings}
        columns={columns}
        pagination={{
          current: 1,
          total: warnings.length,
          pageSize: 10,
          onPageChange: (page) => console.log('Page changed:', page),
        }}
        manualPagination={false}
        onRowClick={handleOpenDetailModal}
      />

      {/* Modal truy vết */}
      <PeopleFaceTraceModal
        isOpen={traceOpen}
        onClose={() => setTraceOpen(false)}
      />

      {/* Modal chi tiết cảnh báo */}
      {selectedWarning && (
        <WarningDetailModal
          open={detailModalOpen}
          onClose={handleCloseDetailModal}
          warning={selectedWarning}
          onFullCamera={handleFullCamera}
        />
      )}
    </div>
  )
}
