import React, { useMemo, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { TreeViewV2 } from '@/components/ui/tree-view-v2'
import { useDeviceDepartments } from '@/hooks/useDevices'
import { Button } from '@/components/ui/button'

interface DepartmentTreeSelectorProps {
  selectedDepartmentId?: string | null
  onSelect: (departmentId: string | null) => void
  placeholder?: string
  className?: string
}

const DepartmentTreeSelector: React.FC<DepartmentTreeSelectorProps> = ({
  selectedDepartmentId,
  onSelect,
  placeholder = 'Chọn phòng ban...',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false)

  // Lấy danh sách phòng ban từ API
  const {
    data: rawDepartments = [],
    isLoading: isDepartmentsLoading,
    error: departmentsError,
  } = useDeviceDepartments()

  // Build tree structure từ flat departments
  const treeNodes = useMemo(() => {
    if (!Array.isArray(rawDepartments)) return []
    // Đệ quy build tree
    const buildTree = (parentId: string | null = null): Array<any> => {
      return rawDepartments
        .filter((d: any) => (d.parent_department_id || null) === parentId)
        .sort(
          (a: any, b: any) => (a.sequence_index || 0) - (b.sequence_index || 0),
        )
        .map((d: any) => ({
          id: d.id,
          name: d.department_name,
          parentId: d.parent_department_id || null,
          children: buildTree(d.id),
          department_name: d.department_name,
          parent_department_id: d.parent_department_id,
          description: d.description,
          sequence_index: d.sequence_index,
          is_active: d.is_active,
        }))
    }
    return buildTree()
  }, [rawDepartments])

  // Tìm tên phòng ban đã chọn
  const selectedDepartmentName = useMemo(() => {
    if (treeNodes.length === 0 || !selectedDepartmentId) return null

    const findNodeById = (nodes: Array<any>, id: string): any | null => {
      for (const node of nodes) {
        if (node.id === id) return node
        if (node.children && node.children.length > 0) {
          const found = findNodeById(node.children, id)
          if (found) return found
        }
      }
      return null
    }

    const found = findNodeById(treeNodes, selectedDepartmentId)
    return found?.name || null
  }, [selectedDepartmentId, treeNodes])

  const handleSelectionChange = (departmentId: string | null) => {
    onSelect(departmentId)
    setIsOpen(false)
  }

  if (isDepartmentsLoading) {
    return <div className="text-sm text-gray-500">Đang tải phòng ban...</div>
  }

  if (departmentsError) {
    return <div className="text-sm text-red-500">Lỗi tải phòng ban</div>
  }

  return (
    <div className={`relative ${className}`}>
      {/* Button hiển thị phòng ban đã chọn */}
      <Button
        type="button"
        variant="outline"
        className="w-full justify-between h-10"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="truncate text-left">
          {selectedDepartmentName || placeholder}
        </span>
        <ChevronRight
          className={`h-4 w-4 transition-transform ${
            isOpen ? 'rotate-90' : ''
          }`}
        />
      </Button>

      {/* Dropdown chứa TreeView */}
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white border rounded-md shadow-lg">
          <div className="p-2">
            <TreeViewV2
              data={treeNodes}
              initialSelectedId={selectedDepartmentId}
              onSelectionChange={handleSelectionChange}
              searchPlaceholder="Tìm kiếm phòng ban..."
              showSearch={true}
              initialExpandedIds={
                new Set([
                  // Expand first level by default
                  ...treeNodes.map((node) => node.id),
                ])
              }
            />
          </div>
          {/* Nút xóa lựa chọn */}
          {selectedDepartmentId && (
            <div className="border-t p-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full text-red-600 cursor-pointer"
                onClick={() => handleSelectionChange(null)}
              >
                Xóa lựa chọn
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default React.memo(DepartmentTreeSelector)
