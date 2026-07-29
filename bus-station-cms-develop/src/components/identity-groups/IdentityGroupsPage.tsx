import * as React from 'react'
import { Edit, Lock, Plus, RefreshCw, Search, Trash2 } from 'lucide-react'
import { useIdentityGroupsPage } from './hooks/useIdentityGroupsPage'
import { getColumns } from './columns'
import IdentityGroupFormView from './IdentityGroupFormView'
import ConfirmDeleteDialog, { ConfirmLockDialog } from './ConfirmDeleteDialog'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/table/DataTable'
import { Input } from '@/components/ui/input'

export default function IdentityGroupsPage() {
  const {
    showForm,
    openDelete,
    openLock,
    lockingItem,
    search,
    currentPage,
    pageSize,
    isLoading,
    isLoadingDetail,
    createMutation,
    updateMutation,
    deleteMutation,
    identityGroupsSimple,
    totalCount,
    setShowForm,
    setEditingGroup,
    setEditingGroupId,
    setOpenDelete,
    setDeletingId,
    setOpenLock,
    setLockingItem,
    setSearch,
    setCurrentPage,
    setPageSize,
    refetch,
    getFormInitialData,
    handleSubmit,
    handleDelete,
    handleEdit,
    handleDeleteClick,
    handleLockClick,
    handleLockConfirm,
  } = useIdentityGroupsPage()

  // Columns definition
  const columns = React.useMemo(
    () => getColumns(),
    [handleEdit, handleDeleteClick, handleLockClick],
  )

  const getRowActions = (item: any) => {
    return [
      {
        label: 'Sửa',
        icon: <Edit className="size-4" />,
        variant: 'ghost',
        size: 'icon',
        onClick: () => {
          handleEdit(item)
        },
      },
      {
        label: 'Xóa',
        icon: <Trash2 />,
        variant: 'ghost',
        size: 'icon',
        onClick: () => {
          handleDeleteClick(item.id)
        },
      },
      {
        label: 'Khóa',
        icon: <Lock />,
        variant: 'ghost',
        size: 'icon',
        onClick: () => {
          handleLockClick(item)
        },
      },
    ]
  }

  // Hiển thị loading khi đang authenticate parking system
  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center min-h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-4 text-gray-600">Đang tải dữ liệu...</p>
          </div>
        </div>
      </div>
    )
  }

  // Nếu đang hiển thị form, render IdentityGroupFormView
  if (showForm) {
    return (
      <IdentityGroupFormView
        initialData={getFormInitialData() as any}
        onSubmit={handleSubmit}
        onCancel={() => {
          setShowForm(false)
          setEditingGroup(null)
          setEditingGroupId(null)
        }}
        loading={
          createMutation.isPending ||
          updateMutation.isPending ||
          isLoadingDetail
        }
      />
    )
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between pb-3">
        <div className="relative w-[385px]">
          <Search className="absolute left-3 top-2.5 size-4 text-gray-400" />
          <Input
            placeholder="Từ khoá..."
            className="pl-10"
            disabled={isLoading}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-x-3">
          <div className="border-r pr-6">
            <Button
              variant="outline"
              className="cursor-pointer font-bold text-sm"
              onClick={() => refetch()}
            >
              <RefreshCw className="size-4" />
              Tải lại
            </Button>
          </div>
          <Button
            onClick={() => {
              setEditingGroup(null)
              setEditingGroupId(null)
              setShowForm(true)
            }}
            className="cursor-pointer font-bold text-sm"
          >
            <Plus className="size-4" /> Thêm mới
          </Button>
        </div>
      </div>

      <DataTable
        data={identityGroupsSimple as any}
        columns={columns as any}
        isLoading={isLoading}
        emptyMessage="Không có nhóm định danh nào"
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: totalCount,
          onPageChange: setCurrentPage,
          showSizeChanger: true,
          pageSizeOptions: [10, 20, 50, 100],
          onPageSizeChange: (size: number) => setPageSize(size),
        }}
        heightTable="h-[calc(100vh-164px)]"
        rowActions={getRowActions as any}
      />

      {/* Dialog xác nhận xoá */}
      <ConfirmDeleteDialog
        open={openDelete}
        onOpenChange={(v: boolean) => {
          setOpenDelete(v)
          if (!v) setDeletingId(null)
        }}
        onConfirm={handleDelete}
        loading={deleteMutation.isPending}
        title="Xác nhận xoá nhóm định danh"
        message="Bạn có chắc chắn muốn xoá nhóm này không?"
      />

      {/* Dialog xác nhận khoá/mở khoá */}
      <ConfirmLockDialog
        open={openLock}
        onOpenChange={(v: boolean) => {
          setOpenLock(v)
          if (!v) setLockingItem(null)
        }}
        onConfirm={handleLockConfirm}
        loading={deleteMutation.isPending}
        isLocking={lockingItem?.is_active || false}
        groupName={lockingItem?.group_name || ''}
      />
    </div>
  )
}
