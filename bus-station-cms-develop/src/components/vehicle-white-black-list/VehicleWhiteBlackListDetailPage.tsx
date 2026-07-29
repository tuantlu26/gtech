import React from 'react'
import { useParams } from '@tanstack/react-router'
import VehicleWhiteBlackListInfoTab from './VehicleWhiteBlackListInfoTab'
import VehicleWhiteBlackListImagesTab from './VehicleWhiteBlackListImagesTab'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useBlacklistedVehicleDetail } from '@/hooks/useBlacklistedVehicles'

const VehicleWhiteBlackListDetailPage: React.FC = () => {
  const { vehicleWhiteBlackListId } = useParams({ from: '/diary/vehicle-white-black-list/$vehicleWhiteBlackListId' })

  // Lấy data từ API
  const { data: vehicleDetail, isLoading, error } = useBlacklistedVehicleDetail(vehicleWhiteBlackListId)

  // Hiển thị loading state
  if (isLoading) {
    return (
      <div className="p-6 flex justify-center items-center h-64">
        <div className="text-center">
          <div className="mb-2">Đang tải chi tiết phương tiện...</div>
        </div>
      </div>
    )
  }

  // Hiển thị error state
  if (error) {
    return (
      <div className="p-6 flex justify-center items-center h-64">
        <div className="text-center text-red-500">
          <div className="mb-2">Có lỗi xảy ra khi tải chi tiết phương tiện</div>
          <div className="text-sm">{error.message}</div>
        </div>
      </div>
    )
  }

  // Hiển thị khi không tìm thấy data
  if (!vehicleDetail) {
    return (
      <div className="p-6 flex justify-center items-center h-64">
        <div className="text-center">
          <div className="mb-2">Không tìm thấy thông tin phương tiện</div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-xl font-bold mb-2">Chi tiết phương tiện bị cấm</h2>
      <Tabs defaultValue="info" className="w-full">
        <TabsList>
          <TabsTrigger value="info">Thông tin</TabsTrigger>
          <TabsTrigger value="images">Hình ảnh</TabsTrigger>
        </TabsList>
        <TabsContent value="info">
          <VehicleWhiteBlackListInfoTab vehicleDetail={vehicleDetail} />
        </TabsContent>
        <TabsContent value="images">
          <VehicleWhiteBlackListImagesTab vehicleDetail={vehicleDetail} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default VehicleWhiteBlackListDetailPage
