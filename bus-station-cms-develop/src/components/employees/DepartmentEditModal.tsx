import React, { useState } from 'react'
import type { Department } from '@/lib/device-service'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import TreeViewV2 from '@/components/ui/tree-view-v2'

interface DepartmentEditModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: Partial<Department>) => void
  editingDepartment: Department
  parentDepartments: Array<any>
}

export const DepartmentEditModal: React.FC<DepartmentEditModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingDepartment,
  parentDepartments,
}) => {
  const [name, setName] = useState(editingDepartment.name)
  const [parentId, setParentId] = useState<string | null>(
    editingDepartment.parentId || null,
  )

  // Reset form khi mở modal hoặc đổi editingDepartment
  React.useEffect(() => {
    if (isOpen) {
      setName(editingDepartment.name)
      setParentId(editingDepartment.parentId || null)
    }
  }, [isOpen, editingDepartment])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ name, parentId })
    onClose()
  }

  // Tree selector cho phòng ban cha sử dụng TreeViewV2
  const DepartmentTreeSelector: React.FC<{
    departments: Array<any>
    selectedDepartmentId: string | null
    onSelectDepartment: (id: string | null) => void
  }> = ({ departments, selectedDepartmentId, onSelectDepartment }) => {
    return (
      <TreeViewV2
        data={departments}
        initialSelectedId={selectedDepartmentId}
        onSelectionChange={onSelectDepartment}
        showSearch={true}
        initialExpandedIds={new Set([...departments.map((node) => node.id)])}
        searchPlaceholder="Tìm kiếm phòng ban..."
        maxHeightContent="max-h-[400px]"
      />
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sửa phòng ban</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Tên phòng ban</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nhập tên phòng ban"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="parentId">Phòng ban cha</Label>
              <DepartmentTreeSelector
                departments={parentDepartments}
                selectedDepartmentId={parentId}
                onSelectDepartment={setParentId}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="cursor-pointer"
            >
              Huỷ
            </Button>
            <Button type="submit" className="cursor-pointer">
              Cập nhật
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
