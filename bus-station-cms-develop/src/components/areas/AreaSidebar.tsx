import React, { useCallback, useState } from 'react'
import { Edit, Plus, Trash2 } from 'lucide-react'
import DeviceAreaModal from './DeviceAreaModal'
import type { DeviceArea } from '@/types/device-area.types'
import type { TreeNode } from '@/hooks/useTreeView'
import {
  useCreateDeviceArea,
  useDeleteDeviceArea,
  useDeviceAreas,
  useUpdateDeviceArea,
} from '@/hooks/useDeviceAreas'
import { Button } from '@/components/ui/button'
import TreeViewV2 from '@/components/ui/tree-view-v2'

interface AreaSidebarProps {
  onAreaSelect?: (areaId: string | null) => void
  selectedAreaId?: string | null
}

// Type for TreeNode compatible with DeviceArea
interface DeviceAreaTreeNode extends TreeNode {
  area_name: string
  parent_area_id?: string
  sequence_index: number
  is_active: boolean
  created_at: string
  updated_at: string
  description?: string
  hierarchy_path: Array<string>
}

const AreaSidebar: React.FC<AreaSidebarProps> = ({
  onAreaSelect,
  selectedAreaId: externalSelectedAreaId,
}) => {
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(
    externalSelectedAreaId || null,
  )

  // Sync với external selectedAreaId
  React.useEffect(() => {
    if (externalSelectedAreaId !== undefined) {
      setSelectedAreaId(externalSelectedAreaId)
    }
  }, [externalSelectedAreaId])

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingArea, setEditingArea] = useState<DeviceArea | null>(null)

  // React Query hooks
  const { data: areas = [], error } = useDeviceAreas()
  const createAreaMutation = useCreateDeviceArea()
  const updateAreaMutation = useUpdateDeviceArea()
  const deleteAreaMutation = useDeleteDeviceArea()

  const handleSelectArea = useCallback(
    (areaId: string | null) => {
      setSelectedAreaId(areaId)
      onAreaSelect?.(areaId)
    },
    [onAreaSelect],
  )

  const handleAddArea = useCallback(() => {
    setEditingArea(null)
    setIsModalOpen(true)
  }, [])

  const handleEditArea = useCallback(() => {
    if (!selectedAreaId || !areas.length) return

    // Tìm area trong flat structure
    const area = areas.find((area) => area.id === selectedAreaId)
    if (area) {
      setEditingArea(area)
      setIsModalOpen(true)
    }
  }, [selectedAreaId, areas])

  const handleDeleteArea = useCallback(async () => {
    if (!selectedAreaId) return

    if (confirm('Bạn có chắc chắn muốn xóa khu vực này?')) {
      try {
        await deleteAreaMutation.mutateAsync(selectedAreaId)
        setSelectedAreaId(null)
        onAreaSelect?.(null)
      } catch (error) {
        console.error('Lỗi khi xóa khu vực:', error)
      }
    }
  }, [selectedAreaId, deleteAreaMutation, onAreaSelect])

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false)
    setEditingArea(null)
  }, [])

  // Chuyển đổi DeviceArea thành TreeNode format để sử dụng với TreeView
  const treeNodes = React.useMemo((): Array<DeviceAreaTreeNode> => {
    // Tạo tree structure từ flat areas
    const buildTree = (
      parentId: string | null = null,
    ): Array<DeviceAreaTreeNode> => {
      return areas
        .filter((area) => (area.parent_area_id || null) === parentId)
        .sort((a, b) => a.sequence_index - b.sequence_index)
        .map((area) => ({
          id: area.id,
          name: area.area_name, // Map area_name to name for TreeNode
          children: buildTree(area.id),
          // Include all original DeviceArea properties
          area_name: area.area_name,
          parent_area_id: area.parent_area_id,
          sequence_index: area.sequence_index,
          is_active: area.is_active,
          created_at: area.created_at,
          updated_at: area.updated_at,
          description: area.description,
          hierarchy_path: area.hierarchy_path,
        }))
    }

    return buildTree()
  }, [areas])

  // Logic để xác định parentAreaId khi tạo khu vực mới
  const getParentAreaIdForNewArea = React.useCallback(() => {
    if (!selectedAreaId || !areas.length) return undefined

    // Tìm area hiện tại được chọn
    const selectedArea = areas.find((area) => area.id === selectedAreaId)
    if (!selectedArea) return undefined

    // Nếu area hiện tại có parent, thì dùng parent đó
    // Nếu không có parent (là root), thì dùng chính area hiện tại
    return selectedArea.parent_area_id || selectedAreaId
  }, [selectedAreaId, areas])

  if (error) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-red-500">
        <p>Lỗi khi tải dữ liệu khu vực</p>
        <p className="text-sm text-gray-500">{error.message}</p>
      </div>
    )
  }

  // Tạo key để force re-render TreeView khi data thay đổi
  const treeKey = React.useMemo(() => {
    return JSON.stringify(
      areas.map((area) => ({
        id: area.id,
        parent_area_id: area.parent_area_id,
        area_name: area.area_name,
      })),
    )
  }, [areas])

  return (
    <div className="flex flex-col h-full">
      <TreeViewV2
        key={treeKey}
        title="Danh sách khu vực"
        data={treeNodes}
        initialSelectedId={selectedAreaId}
        onSelectionChange={(nodeId) => handleSelectArea(nodeId)}
        showSearch={true}
        searchPlaceholder="Tìm kiếm khu vực..."
        initialExpandedIds={
          new Set([
            // Expand first level by default
            ...treeNodes.map((node) => node.id),
          ])
        }
        emptyStateText="Chưa có khu vực thiết bị nào"
        className="h-full"
        headerActions={
          <div className="flex items-center justify-around gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleAddArea}
              className="bg-[#ECF0FF] border-none w-7 h-7 cursor-pointer"
              disabled={createAreaMutation.isPending}
            >
              <Plus className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleEditArea}
              disabled={!selectedAreaId || updateAreaMutation.isPending}
              className="bg-[#ECF0FF] border-none w-7 h-7 cursor-pointer"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleDeleteArea}
              disabled={!selectedAreaId || deleteAreaMutation.isPending}
              className="bg-[#ECF0FF] border-none w-7 h-7 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        }
      />

      {/* Device Area Modal */}
      <DeviceAreaModal
        open={isModalOpen}
        onOpenChange={handleCloseModal}
        deviceArea={editingArea}
        parentAreaId={editingArea ? undefined : getParentAreaIdForNewArea()}
      />
    </div>
  )
}

export default React.memo(AreaSidebar)
