import React, { useCallback, useMemo, useState } from 'react'
import { PenLine, Plus, Trash2 } from 'lucide-react'
import { DepartmentCreateModal } from './DepartmentCreateModal'
import { DepartmentEditModal } from './DepartmentEditModal'
import type { Department } from '@/lib/device-service'
import {
  useCreateDeviceDepartment,
  useDeleteDeviceDepartment,
  useDeviceDepartments,
  useUpdateDeviceDepartment,
} from '@/hooks/useDevices'
import { Button } from '@/components/ui/button'
import { TreeViewV2 } from '@/components/ui/tree-view-v2'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

// Component xác nhận xóa phòng ban
const ConfirmDeleteDepartmentDialog = ({
  open,
  onOpenChange,
  onConfirm,
  loading,
  departmentName,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onConfirm: () => void
  loading?: boolean
  departmentName?: string
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Xác nhận xóa phòng ban</DialogTitle>
        </DialogHeader>
        <div>
          Bạn có chắc chắn muốn xóa phòng ban <strong>{departmentName}</strong>{' '}
          không?
          <br />
          <span className="text-sm text-gray-600 mt-2 block">
            Hành động này không thể hoàn tác.
          </span>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="cursor-pointer"
          >
            Hủy
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={loading}
            className="cursor-pointer"
          >
            Xóa
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface EmployeeSidebarProps {
  onDepartmentSelect?: (departmentId: string | null) => void
  selectedDepartmentId?: string | null
}

const EmployeeSidebar: React.FC<EmployeeSidebarProps> = ({
  onDepartmentSelect,
  selectedDepartmentId: externalSelectedDepartmentId,
}) => {
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<
    string | null
  >(externalSelectedDepartmentId || null)

  // Sync với external selectedDepartmentId
  React.useEffect(() => {
    if (externalSelectedDepartmentId !== undefined) {
      setSelectedDepartmentId(externalSelectedDepartmentId)
    }
  }, [externalSelectedDepartmentId])

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(
    null,
  )
  // State cho confirm delete modal
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false)
  const [deletingDepartment, setDeletingDepartment] =
    useState<Department | null>(null)
  // State cho default parent id khi tạo mới
  const [defaultParentId, setDefaultParentId] = useState<string | null>(null)

  // Lấy danh sách phòng ban từ API
  const {
    data: rawDepartments = [],
    isLoading: isDepartmentsLoading,
    error: departmentsError,
  } = useDeviceDepartments()

  // Build tree structure từ flat departments (giống AreaSidebar, dùng buildTree đệ quy)
  const treeNodes = useMemo(() => {
    if (!rawDepartments.length) return []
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

  // Mutation hooks cho CRUD phòng ban
  const createDepartment = useCreateDeviceDepartment()
  const updateDepartment = useUpdateDeviceDepartment()
  const deleteDepartment = useDeleteDeviceDepartment()

  // Handle department selection change - TreeViewV2 sử dụng onSelectionChange callback
  const handleSelectionChange = useCallback(
    (departmentId: string | null) => {
      setSelectedDepartmentId(departmentId)
      onDepartmentSelect?.(departmentId)
    },
    [onDepartmentSelect],
  )

  // Đệ quy tìm node theo id trong tree
  const findDepartmentByIdInTree = (
    nodes: Array<any>,
    id: string | null,
  ): any | null => {
    if (id === null) return null
    for (const node of nodes) {
      if (node.id === id) return node
      if (node.children && node.children.length > 0) {
        const found = findDepartmentByIdInTree(node.children, id)
        if (found) return found
      }
    }
    return null
  }

  // Tìm phòng ban cha phù hợp để làm parent mặc định khi tạo mới
  const findSuitableParentDepartment = useCallback(
    (departmentId: string | null): string | null => {
      if (!departmentId) return null

      const department = findDepartmentByIdInTree(treeNodes, departmentId)
      if (!department) return null

      // Nếu phòng ban hiện tại có children (là phòng ban cha), dùng chính nó
      if (department.children && department.children.length > 0) {
        return department.id
      }

      // Nếu là phòng ban con, tìm parent của nó
      if (department.parent_department_id) {
        return department.parent_department_id
      }

      // Nếu không có parent (là root level), dùng chính nó
      return department.id
    },
    [treeNodes],
  )

  // Mở modal thêm phòng ban với parent department phù hợp
  const handleAddDepartment = useCallback(() => {
    const suitableParentId = findSuitableParentDepartment(selectedDepartmentId)
    setDefaultParentId(suitableParentId)
    setEditingDepartment(null)
    setIsCreateModalOpen(true)
  }, [selectedDepartmentId, findSuitableParentDepartment])

  // Mở modal sửa phòng ban
  const handleEditDepartmentModal = useCallback(() => {
    if (selectedDepartmentId === null) return
    const department = findDepartmentByIdInTree(treeNodes, selectedDepartmentId)
    if (department) {
      setEditingDepartment(department)
      setIsEditModalOpen(true)
    }
  }, [selectedDepartmentId, treeNodes])

  // Mở modal xác nhận xóa phòng ban
  const handleDeleteDepartment = useCallback(() => {
    if (!selectedDepartmentId) return
    const department = findDepartmentByIdInTree(treeNodes, selectedDepartmentId)
    if (department) {
      setDeletingDepartment(department)
      setIsConfirmDeleteOpen(true)
    }
  }, [selectedDepartmentId, treeNodes])

  // Xác nhận xóa phòng ban
  const handleConfirmDelete = useCallback(() => {
    if (!deletingDepartment) return
    deleteDepartment.mutate(deletingDepartment.id, {
      onSuccess: () => {
        setSelectedDepartmentId(null)
        setIsConfirmDeleteOpen(false)
        setDeletingDepartment(null)
      },
      onError: () => {
        // Error sẽ được handle bởi mutation
        setIsConfirmDeleteOpen(false)
        setDeletingDepartment(null)
      },
    })
  }, [deletingDepartment, deleteDepartment])

  // Lưu phòng ban mới
  const handleCreateDepartment = useCallback(
    (data: {
      department_name: string
      description: string
      parent_department_id: string | null
      sequence_index: number
    }) => {
      const body = {
        department_name: data.department_name,
        description: data.description,
        parent_department_id: data.parent_department_id || null,
        sequence_index: Number(data.sequence_index),
      }
      createDepartment.mutate(body, {
        onSuccess: () => {
          setIsCreateModalOpen(false)
        },
      })
    },
    [createDepartment],
  )

  // Lưu chỉnh sửa phòng ban
  const handleEditDepartment = useCallback(
    (departmentData: Partial<Department>) => {
      if (!editingDepartment) return
      updateDepartment.mutate(
        {
          id: editingDepartment.id,
          data: {
            name: departmentData.name,
            parentId: departmentData.parentId,
          },
        },
        {
          onSuccess: () => {
            setIsEditModalOpen(false)
          },
        },
      )
    },
    [editingDepartment, updateDepartment],
  )

  const treeKey = useMemo(() => {
    return JSON.stringify(
      rawDepartments.map((d: any) => ({
        id: d.id,
        parent_department_id: d.parent_department_id,
        department_name: d.department_name,
      })),
    )
  }, [rawDepartments])

  // Hiển thị loading/error nếu cần
  if (isDepartmentsLoading) {
    return <div className="p-4">Đang tải phòng ban...</div>
  }
  if (departmentsError) {
    return <div className="p-4 text-red-500">Lỗi tải phòng ban</div>
  }

  return (
    <div className="flex flex-col h-full">
      <TreeViewV2
        key={treeKey}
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
        headerActions={
          <div className="flex items-center justify-around gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-[#ECF0FF] border-none w-7 h-7 cursor-pointer"
                  onClick={handleAddDepartment}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="font-medium">Thêm phòng ban</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleEditDepartmentModal}
                  disabled={!selectedDepartmentId}
                  className="bg-[#ECF0FF] border-none w-7 h-7 cursor-pointer"
                >
                  <PenLine className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="font-medium">Sửa phòng ban</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDeleteDepartment}
                  disabled={!selectedDepartmentId}
                  className="bg-[#ECF0FF] border-none w-7 h-7 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="font-medium">Xóa phòng ban</p>
              </TooltipContent>
            </Tooltip>
          </div>
        }
        className="h-full"
      />

      {/* Modal xác nhận xóa phòng ban */}
      <ConfirmDeleteDepartmentDialog
        open={isConfirmDeleteOpen}
        onOpenChange={(open) => {
          setIsConfirmDeleteOpen(open)
          if (!open) {
            setDeletingDepartment(null)
          }
        }}
        onConfirm={handleConfirmDelete}
        loading={deleteDepartment.isPending}
        departmentName={deletingDepartment?.name}
      />

      <DepartmentEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleEditDepartment}
        editingDepartment={editingDepartment || ({} as Department)}
        parentDepartments={treeNodes}
      />
      <DepartmentCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={handleCreateDepartment}
        parentDepartments={treeNodes}
        defaultParentId={defaultParentId}
      />
    </div>
  )
}

export default React.memo(EmployeeSidebar)
