import React from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '../ui/form'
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

interface DepartmentCreateModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: {
    department_name: string
    description: string
    parent_department_id: string | null
    sequence_index: number
  }) => void
  parentDepartments: Array<any>
  defaultParentId?: string | null
}

interface FormValues {
  department_name: string
  description: string
  parent_department_id: string | null
  sequence_index: number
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
      initialExpandedIds={
        new Set([
          // Expand first level by default
          ...departments.map((node) => node.id),
        ])
      }
      searchPlaceholder="Tìm kiếm phòng ban..."
      maxHeightContent="max-h-[300px]"
    />
  )
}

export const DepartmentCreateModal: React.FC<DepartmentCreateModalProps> = ({
  isOpen,
  onClose,
  onSave,
  parentDepartments,
  defaultParentId,
}) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      department_name: '',
      description: '',
      parent_department_id: defaultParentId || null,
      sequence_index: 1,
    },
  })

  // Reset form khi mở modal
  React.useEffect(() => {
    if (isOpen) {
      reset({
        department_name: '',
        description: '',
        parent_department_id: defaultParentId || null,
        sequence_index: 0,
      })
    }
  }, [isOpen, reset, defaultParentId])

  const onSubmit = (values: FormValues) => {
    onSave(values)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Thêm phòng ban mới</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="department_name">Tên phòng ban</Label>
              <FormField
                name="department_name"
                control={control}
                rules={{ required: 'Vui lòng nhập tên phòng ban' }}
                render={({ field }) => (
                  <Input
                    id="department_name"
                    placeholder="Nhập tên phòng ban"
                    {...field}
                  />
                )}
              />
              {errors.department_name && (
                <span className="text-xs text-red-500">
                  {errors.department_name.message}
                </span>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Mô tả</Label>
              <FormField
                name="description"
                control={control}
                rules={{ required: 'Vui lòng nhập mô tả' }}
                render={({ field }) => (
                  <Input
                    id="description"
                    placeholder="Nhập mô tả phòng ban"
                    {...field}
                  />
                )}
              />
              {errors.description && (
                <span className="text-xs text-red-500">
                  {errors.description.message}
                </span>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="parent_department_id">Phòng ban cha</Label>
              <FormField
                name="parent_department_id"
                control={control}
                render={({ field }) => (
                  <DepartmentTreeSelector
                    departments={parentDepartments}
                    selectedDepartmentId={field.value || null}
                    onSelectDepartment={(id: string | null) =>
                      field.onChange(id)
                    }
                  />
                )}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sequence_index">Thứ tự</Label>
              <FormField
                name="sequence_index"
                control={control}
                // rules={{
                //   required: 'Vui lòng nhập thứ tự',
                //   min: { value: 1, message: 'Thứ tự phải >= 1' },
                // }}
                render={({ field }) => (
                  <Input
                    id="sequence_index"
                    type="number"
                    min={1}
                    step={1}
                    placeholder="Thứ tự hiển thị"
                    {...field}
                  />
                )}
              />
              {errors.sequence_index && (
                <span className="text-xs text-red-500">
                  {errors.sequence_index.message}
                </span>
              )}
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
              Thêm mới
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
