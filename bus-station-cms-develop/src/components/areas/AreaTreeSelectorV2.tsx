import React, { useMemo } from 'react'
import type { DeviceArea } from '@/types/device-area.types'
import type { TreeNode } from '@/hooks/useTreeView'
import TreeViewV2 from '@/components/ui/tree-view-v2'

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

interface AreaTreeSelectorV2Props {
  areas: Array<DeviceArea>
  selectedAreaId: string | null
  onSelectArea: (areaId: string | null) => void
  excludeAreaId?: string // Loại trừ area này và các descendants
  placeholder?: string
  clearOptionText?: string
  title?: string
  maxHeightContent?: string
}

const AreaTreeSelectorV2: React.FC<AreaTreeSelectorV2Props> = ({
  areas,
  selectedAreaId,
  onSelectArea,
  excludeAreaId,
  placeholder = 'Tìm kiếm khu vực...',
  clearOptionText = '-- Không có khu vực cha --',
  title = 'Chọn khu vực',
  maxHeightContent,
}) => {
  // Chuyển đổi DeviceArea thành TreeNode format và filter excluded areas
  const treeNodes = useMemo((): Array<DeviceAreaTreeNode> => {
    // Filter out excluded area and its descendants
    let filteredAreas = areas
    if (excludeAreaId) {
      filteredAreas = areas.filter((area) => {
        // Exclude the area itself
        if (area.id === excludeAreaId) return false

        // Exclude descendants (areas that have excludeAreaId in their hierarchy_path)
        if (area.hierarchy_path.includes(excludeAreaId)) {
          return false
        }

        return true
      })
    }

    // Tạo tree structure từ filtered areas
    const buildTree = (
      parentId: string | null = null,
    ): Array<DeviceAreaTreeNode> => {
      return filteredAreas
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
  }, [areas, excludeAreaId])

  // Custom render function để hiển thị area name với description
  const renderNode = (node: DeviceAreaTreeNode, isSelected: boolean) => (
    <div className="flex flex-col">
      <span className={`text-sm ${isSelected ? 'font-medium' : ''}`}>
        {node.area_name}
      </span>
    </div>
  )

  return (
    <TreeViewV2
      key={`tree-${selectedAreaId || 'none'}`} // Force re-mount khi selectedAreaId thay đổi
      data={treeNodes}
      initialSelectedId={selectedAreaId}
      onSelectionChange={(nodeId) => onSelectArea(nodeId)}
      searchPlaceholder={placeholder}
      showSearch={true}
      showClearOption={false}
      clearOptionText={clearOptionText}
      emptyStateText="Không có khu vực nào"
      title={title}
      renderNode={renderNode}
      initialExpandedIds={
        new Set([
          // Expand first level by default
          ...treeNodes.map((node) => node.id),
        ])
      }
      className="min-h-64 overflow-hidden"
      maxHeightContent={maxHeightContent}
    />
  )
}

export default React.memo(AreaTreeSelectorV2)
