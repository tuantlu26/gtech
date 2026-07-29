import { Link, useParams } from '@tanstack/react-router'
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Edit,
  Info,
  Plus,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { FleetDetailSidebar } from './FleetDetailSidebar'
import { BusInfoTab } from './BusInfoTab'
import { FleetModal } from './FleetModal'
import { BusModal } from './BusModal'
import type { Bus } from '@/types/fleet-bus.types'
import { PolicyDisplay } from '@/components/PolicyDisplay'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useFleetById } from '@/hooks/useFleets'
import { BusScheduleManagement } from '@/components/bus-schedules/BusScheduleManagement'
import { useFleetBuses } from '@/hooks/useFleetBuses'
import { fleetBusesService } from '@/lib/fleet-buses-service'

export const UnionIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="12"
    height="14"
    viewBox="0 0 12 14"
    fill="none"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M1.93846 0C0.867879 0 0 0.81252 0 1.81481V12.1852C0 13.1875 0.867877 14 1.93846 14H10.0615C11.1321 14 12 13.1875 12 12.1852V1.81481C12 0.812521 11.1321 0 10.0615 0H1.93846ZM1.66154 1.81481C1.66154 1.67163 1.78552 1.55556 1.93846 1.55556H10.0615C10.2145 1.55556 10.3385 1.67163 10.3385 1.81481V12.1852C10.3385 12.3284 10.2145 12.4444 10.0615 12.4444H1.93846C1.78552 12.4444 1.66154 12.3284 1.66154 12.1852V1.81481ZM3.78462 3.45679C3.32579 3.45679 2.95385 3.80501 2.95385 4.23457C2.95385 4.66412 3.32579 5.01235 3.78462 5.01235H5.26154C5.72036 5.01235 6.09231 4.66412 6.09231 4.23457C6.09231 3.80501 5.72036 3.45679 5.26154 3.45679H3.78462ZM2.95385 7C2.95385 6.57045 3.32579 6.22222 3.78462 6.22222H6.73846C7.19728 6.22222 7.56923 6.57045 7.56923 7C7.56923 7.42955 7.19728 7.77778 6.73846 7.77778H3.78462C3.32579 7.77778 2.95385 7.42955 2.95385 7ZM3.78462 8.98765C3.32579 8.98765 2.95385 9.33588 2.95385 9.76543C2.95385 10.195 3.32579 10.5432 3.78462 10.5432H8.21538C8.6742 10.5432 9.04615 10.195 9.04615 9.76543C9.04615 9.33588 8.6742 8.98765 8.21538 8.98765H3.78462Z"
      fill="#2D5BFF"
    />
  </svg>
)
export function FleetDetail() {
  const { fleetId } = useParams({ from: '/fleets/$fleetId' })
  const {
    data: fleet,
    isLoading,
    isError,
    error,
    refetch: refetchFleet,
  } = useFleetById(fleetId)
  const { data: buses = [], refetch: refetchBuses } = useFleetBuses(fleetId)
  // State cho việc chọn xe
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null)
  const [activeTab, setActiveTab] = useState('info')

  // State cho modal
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [addBusModalOpen, setAddBusModalOpen] = useState(false)
  const [editBusModalOpen, setEditBusModalOpen] = useState(false)
  const [policyModalOpen, setPolicyModalOpen] = useState(false)
  const [busToEdit, setBusToEdit] = useState<Bus | null>(null)
  // const [loading, setLoading] = useState(false)

  // Xử lý thêm xe mới
  const handleAddBus = async (data: {
    bus: any
    images?: Array<File>
    imagesToDelete?: Array<string>
  }) => {
    // setLoading(true)
    // eslint-disable-next-line no-useless-catch
    try {
      const bus = await fleetBusesService.createBus(fleetId, data.bus)

      if (data.images && data.images.length > 0) {
        for (const image of data.images) {
          await fleetBusesService.uploadBusImage(fleetId, bus.id, image)
        }
      }
      setAddBusModalOpen(false)
      refetchBuses()
      toast.success('Thêm xe mới thành công')
    } catch (error) {
      throw error
    }
  }

  // Xử lý mở modal sửa xe
  const handleEditBus = (bus: Bus) => {
    console.log('🚀 ===== bus:', bus)
    setBusToEdit(bus)
    setEditBusModalOpen(true)
  }

  // Xử lý sửa thông tin xe
  const handleUpdateBus = async (data: {
    bus: any
    images?: Array<File>
    imagesToDelete?: Array<string>
  }) => {
    if (!busToEdit) return

    // eslint-disable-next-line no-useless-catch
    try {
      await fleetBusesService.updateBus(fleetId, busToEdit.id, data.bus)

      // Xoá ảnh cũ nếu có
      if (data.imagesToDelete && data.imagesToDelete.length > 0) {
        for (const imageId of data.imagesToDelete) {
          await fleetBusesService.deleteBusImage(fleetId, busToEdit.id, imageId)
        }
      }

      // Upload ảnh mới nếu có
      if (data.images && data.images.length > 0) {
        for (const image of data.images) {
          await fleetBusesService.uploadBusImage(fleetId, busToEdit.id, image)
        }
      }

      setEditBusModalOpen(false)
      setBusToEdit(null)
      refetchBuses()

      // Cập nhật xe đang được chọn nếu đó là xe vừa sửa
      if (selectedBus?.id === busToEdit.id) {
        const updatedBuses = await fleetBusesService.getBuses(fleetId)
        const updatedBus = updatedBuses.find((bus) => bus.id === busToEdit.id)
        if (updatedBus) {
          setSelectedBus(updatedBus)
        }
      }

      toast.success('Cập nhật thông tin xe thành công')
    } catch (error) {
      throw error
    }
  }

  // Format ngày tháng
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN')
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link to="/fleets">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lại danh sách nhà xe
            </Button>
          </Link>
        </div>
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">
                Đang tải thông tin nhà xe...
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Error state
  if (isError || !fleet) {
    return (
      <div className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link to="/fleets">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lại danh sách nhà xe
            </Button>
          </Link>
        </div>
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold">Không tìm thấy nhà xe</h3>
              <p className="text-muted-foreground">
                {error
                  ? `Lỗi: ${error.message}`
                  : 'Không thể tìm thấy nhà xe được yêu cầu.'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-[#F8F8F8]">
      {/* Header theo thiết kế Figma */}
      <div className="flex items-center gap-2 p-2 bg-white rounded-lg border">
        {/* Nút quay lại */}
        <Link to="/fleets">
          <Button variant="ghost" size="sm" className="p-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>

        {/* Thông tin nhà xe */}
        <div className="flex-1">
          <div className="flex items-center gap-6 text-sm text-gray-600">
            <h1 className="text-xl font-semibold text-gray-900 mb-1">
              {fleet.name} ({buses.length} xe)
            </h1>
          </div>

          <div className="flex flex-row gap-8">
            {/* <div>
              <span className="font-medium">Số lượng đầu xe:</span>{' '}
              {buses.length}
            </div> */}
            <div>
              <span className="font-medium">Ngày tạo:</span>{' '}
              {formatDate(fleet.created_at || new Date().toISOString())}
            </div>
            <div>
              <span className="font-medium">Ngày cập nhật cuối:</span>{' '}
              {formatDate(fleet.updated_at || new Date().toISOString())}
            </div>
            <button
              type="button"
              className="cursor-pointer flex items-center gap-x-1 font-bold text-[#2D5BFF]"
              onClick={() => setPolicyModalOpen(true)}
            >
              <UnionIcon /> Quy định nhà xe
            </button>
          </div>
        </div>

        {/* Các nút hành động */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setAddBusModalOpen(true)}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Thêm xe mới
          </Button>

          <Button
            variant="outline"
            onClick={() => setEditModalOpen(true)}
            className="flex items-center gap-2"
          >
            <Edit className="h-4 w-4" />
            Sửa thông tin
          </Button>
        </div>
      </div>

      {/* Layout 2 cột */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar bên trái - Danh sách xe */}
        <div className="flex-shrink-0 bg-white h-[calc(100vh-100px)] overflow-hidden">
          <FleetDetailSidebar
            fleetId={fleetId}
            selectedBusId={selectedBus?.id}
            onSelectBus={(bus) => {
              setSelectedBus(bus)
              setActiveTab('info') // Reset về tab thông tin chung
            }}
            onEditBus={handleEditBus}
          />
        </div>

        {/* Content bên phải */}
        <div className="flex-1 p-2 overflow-hidden">
          {selectedBus ? (
            <div className="space-y-6 h-full rounded-xl flex flex-col">
              {/* Tabs cho xe được chọn */}
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="w-full bg-white rounded-xl h-full flex flex-col"
              >
                <div className="sticky top-0 bg-white z-10">
                  <TabsList className="w-full bg-white rounded-none p-0 h-auto border-b">
                    <TabsTrigger
                      value="info"
                      className="flex-1 justify-center py-3 px-4 rounded-none border-b-2 border-transparent data-[state=active]:border-b-blue-500 data-[state=active]:bg-white data-[state=active]:text-blue-600 bg-transparent hover:bg-gray-50"
                    >
                      <Info className="h-4 w-4 mr-2" />
                      Thông tin chung
                    </TabsTrigger>
                    <TabsTrigger
                      value="schedules"
                      className="flex-1 justify-center py-3 px-4 rounded-none border-b-2 border-transparent data-[state=active]:border-b-blue-500 data-[state=active]:bg-white data-[state=active]:text-blue-600 bg-transparent hover:bg-gray-50"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Quản lý lịch trình & điểm dừng
                    </TabsTrigger>
                  </TabsList>
                </div>

                <div className="flex-1 overflow-hidden">
                  <TabsContent value="info" className="px-4 h-full">
                    <BusInfoTab bus={selectedBus} />
                  </TabsContent>

                  <TabsContent
                    value="schedules"
                    className="px-4 h-full overflow-hidden"
                  >
                    <BusScheduleManagement busId={selectedBus.id} />
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          ) : (
            /* Trạng thái chưa chọn xe */
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-12 h-12 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Chọn một xe để xem thông tin
                </h3>
                <p className="text-gray-500">
                  Nhấp vào một xe trong danh sách bên trái để xem chi tiết
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal sửa thông tin nhà xe */}
      <FleetModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        fleet={fleet}
        onSuccess={refetchFleet}
      />

      {/* Modal thêm xe mới */}
      <BusModal
        open={addBusModalOpen}
        onOpenChange={setAddBusModalOpen}
        mode="create"
        bus={null}
        fleetId={fleetId}
        onSubmit={handleAddBus}
      />

      {/* Modal sửa thông tin xe */}
      <BusModal
        open={editBusModalOpen}
        onOpenChange={(open) => {
          setEditBusModalOpen(open)
          // Không reset busToEdit khi modal đóng để giữ dữ liệu cho lần mở tiếp theo
          // Chỉ reset khi submit thành công hoặc khi edit xe khác
        }}
        mode="edit"
        bus={busToEdit}
        fleetId={fleetId}
        onSubmit={handleUpdateBus}
      />

      {/* Modal chính sách nhà xe */}
      <Dialog open={policyModalOpen} onOpenChange={setPolicyModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              Chính sách của nhà xe {fleet.name}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            <PolicyDisplay
              content={fleet.policy || ''}
              className="max-h-[60vh] overflow-y-auto"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
