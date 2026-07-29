import React, { useCallback, useMemo, useState } from 'react'
import AreaSidebar from '@/components/areas/AreaSidebar'
import ContentManagementArea from '@/components/areas/ContentManagementArea'
import { useDeviceAreas } from '@/hooks/useDeviceAreas'

const AreaManagementPage: React.FC = () => {
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null)

  // Lấy danh sách areas để kiểm tra parent_area_id
  const { data: areas = [] } = useDeviceAreas()

  const handleAreaSelect = useCallback((areaId: string | null) => {
    setSelectedAreaId(areaId)
  }, [])

  // Tính toán xem có nên truyền selectedAreaId hay không
  // Chỉ truyền khi area có parent_area_id (tức là có khu vực cha)
  const selectedAreaIdToPass = useMemo(() => {
    if (!selectedAreaId) return null

    const selectedArea = areas.find((area) => area.id === selectedAreaId)
    // Chỉ truyền selectedAreaId khi area có parent_area_id
    return selectedArea?.parent_area_id ? selectedAreaId : null
  }, [selectedAreaId, areas])

  return (
    <div className="h-full w-full bg-white space-y-3 p-5 flex flex-col">
      <h1 className="text-2xl font-extrabold text-gray-900">Quản lý khu vực</h1>
      <div className="flex flex-1 gap-4">
        {/* Sidebar */}
        <div className="min-w-[300px]">
          <AreaSidebar
            onAreaSelect={handleAreaSelect}
            selectedAreaId={selectedAreaId}
          />
        </div>
        {/* Content */}
        <div className="w-full min-h-0 p-4 rounded-xl border overflow-auto">
          <ContentManagementArea selectedAreaId={selectedAreaIdToPass} />
        </div>
      </div>
    </div>
  )
}

export default React.memo(AreaManagementPage)
