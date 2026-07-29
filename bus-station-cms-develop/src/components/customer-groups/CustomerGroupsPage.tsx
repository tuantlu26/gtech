import { useState } from 'react'
import { Plus, RefreshCcw } from 'lucide-react'
import { toast } from 'sonner'
import CustomerGroupTreeView from './CustomerGroupTreeView'
import CustomerGroupFormDialog from './CustomerGroupFormDialog'
import ConfirmDeleteDialog from './ConfirmDeleteDialog'
import type { CustomerCollection } from '@/lib/parking-service/types/customer.types'
import type { CustomerGroupFormValues } from './CustomerGroupFormDialog'
import { Button } from '@/components/ui/button'
import {
  useCreateCustomerGroup,
  useCustomerGroups,
  useDeleteCustomerGroup,
  useUpdateCustomerGroup,
} from '@/hooks/useCustomerGroups'
import { TablePageHeader } from '@/components/table/TablePageHeader'

export function CustomerGroupsPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedGroup, setSelectedGroup] = useState<CustomerCollection | null>(
    null,
  )

  const limit = 10

  // Query để lấy danh sách nhóm khách hàng - destructure refetch và isFetching
  const { data, isLoading, refetch, isFetching } = useCustomerGroups({
    page,
    limit,
    search: search.trim() || undefined,
  })

  // Mutations cho CRUD operations
  const createMutation = useCreateCustomerGroup()
  const updateMutation = useUpdateCustomerGroup()
  const deleteMutation = useDeleteCustomerGroup()

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1) // Reset về trang đầu khi search
  }

  // Xử lý tải lại dữ liệu
  const handleRefresh = async () => {
    try {
      await refetch()
      toast.success('Tải lại dữ liệu thành công!', {
        duration: 2000, // Chỉ hiển thị 2 giây
      })
    } catch (error) {
      toast.error('Có lỗi xảy ra khi tải lại dữ liệu!', {
        duration: 2000, // Toast này sẽ không tự động đóng
      })
    }
  }

  // const handleFormSuccess = () => {
  //   setIsFormDialogOpen(false)
  //   setSelectedGroup(null)
  //   toast.success(
  //     selectedGroup?.id
  //       ? 'Cập nhật nhóm khách hàng thành công!'
  //       : 'Tạo nhóm khách hàng thành công!',
  //   )
  // }

  const handleDeleteSuccess = () => {
    setIsDeleteDialogOpen(false)
    setSelectedGroup(null)
    toast.success('Xóa nhóm khách hàng thành công!')
  }

  // Xử lý tạo/cập nhật nhóm khách hàng
  const handleFormSubmit = async (_data: CustomerGroupFormValues) => {
    try {
      if (selectedGroup?.id) {
        // Cập nhật: cần truyền đủ code
        await updateMutation.mutateAsync({
          id: selectedGroup.id,
          name: _data.name,
          code: selectedGroup.code, // Giữ nguyên code cũ
          parentId: _data.parentId,
          autoRenewal: _data.autoRenewal || 0,
        })
        toast.success('Cập nhật nhóm khách hàng thành công!')
      } else {
        // Tạo mới - tự động set code = name
        const newGroup = await createMutation.mutateAsync({
          ..._data,
          code: _data.name, // Tự động set code bằng name
        } as any)
        toast.success('Tạo nhóm khách hàng thành công!')

        // Chuyển sang mode edit với group vừa tạo
        setSelectedGroup(newGroup)
      }
    } catch (error) {
      toast.error(
        selectedGroup?.id
          ? 'Có lỗi xảy ra khi cập nhật nhóm khách hàng!'
          : 'Có lỗi xảy ra khi tạo nhóm khách hàng!',
      )
      // Không để lại console.log trong production
    }
  }

  // Xử lý mở dialog edit
  const handleEdit = (item: CustomerCollection) => {
    setSelectedGroup(item)
    setIsFormDialogOpen(true)
  }

  // Xử lý mở dialog delete
  const handleDelete = (id: string) => {
    const group = data?.data.find((g) => g.id === id)
    if (group) {
      setSelectedGroup(group)
      setIsDeleteDialogOpen(true)
    }
  }

  // Xử lý xác nhận xóa
  const handleConfirmDelete = async () => {
    if (!selectedGroup?.id) return

    try {
      await deleteMutation.mutateAsync(selectedGroup.id)
      handleDeleteSuccess()
    } catch (error) {
      toast.error('Có lỗi xảy ra khi xóa nhóm khách hàng!')
      console.error('Delete customer group error:', error)
    }
  }

  return (
    <div className="p-4 space-y-4">
      <TablePageHeader
        title="Quản lý Nhóm khách hàng"
        subtitle="Quản lý các nhóm khách hàng trong hệ thống"
        searchPlaceholder="Từ khoá..."
        searchValue={search}
        onSearchChange={handleSearchChange}
        totalCount={data?.data.length || 0}
        totalCountLabel="Tổng số nhóm khách hàng tìm thấy"
        actions={
          <div className="flex items-center gap-x-3">
            <div className="pr-6 border-r border-gray-200">
              <Button
                size="sm"
                variant="outline"
                className="cursor-pointer font-bold text-sm"
                onClick={handleRefresh}
                disabled={isFetching}
              >
                <RefreshCcw
                  className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
                />
                {isFetching ? 'Đang tải...' : 'Tải lại'}
              </Button>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setSelectedGroup(null)
                setIsFormDialogOpen(true)
              }}
              className="cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Thêm mới
            </Button>
          </div>
        }
      />

      {/* Tree View */}
      <div className="flex-1 overflow-hidden">
        <CustomerGroupTreeView
          data={data?.data || []}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* Form Dialog */}
      <CustomerGroupFormDialog
        open={isFormDialogOpen}
        onOpenChange={setIsFormDialogOpen}
        initialData={selectedGroup || undefined}
        onSubmit={handleFormSubmit}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
        loading={deleteMutation.isPending}
        title="Xác nhận xóa nhóm khách hàng"
        description={`Bạn có chắc chắn muốn xóa nhóm khách hàng "${selectedGroup?.name}"? Hành động này không thể hoàn tác.`}
      />
    </div>
  )
}
