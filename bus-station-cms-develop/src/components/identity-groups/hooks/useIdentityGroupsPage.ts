import * as React from 'react'
import { toast } from 'sonner'
import type { IdentityGroupSimple } from '../IdentityGroupFormDialog'
import type { IdentityGroup } from '@/hooks/useIdentityGroups'
import { useDebounce } from '@/hooks/useDebounce'
import {
  useCreateIdentityGroup,
  useDeleteIdentityGroup,
  useIdentityGroupById,
  useIdentityGroups,
  useToggleIdentityGroupStatus,
  useUpdateIdentityGroup,
} from '@/hooks/useIdentityGroups'

export const useIdentityGroupsPage = () => {
  // State quản lý view
  const [showForm, setShowForm] = React.useState(false)
  const [editingGroup, setEditingGroup] =
    React.useState<IdentityGroupSimple | null>(null)
  const [editingGroupId, setEditingGroupId] = React.useState<string | null>(
    null,
  )
  const [openDelete, setOpenDelete] = React.useState(false)
  const [deletingId, setDeletingId] = React.useState<string | null>(null)
  const [openLock, setOpenLock] = React.useState(false)
  const [lockingItem, setLockingItem] =
    React.useState<IdentityGroupSimple | null>(null)

  // State quản lý pagination và search
  const [search, setSearch] = React.useState('')
  const [currentPage, setCurrentPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)

  // Debounce search để tránh gọi API quá nhiều lần
  const debouncedSearch = useDebounce(search, 500)

  // Call API lấy danh sách nhóm định danh từ AccessKeyCollections với pagination
  const {
    data: identityGroupsData,
    isLoading,
    refetch,
  } = useIdentityGroups({
    search: debouncedSearch || undefined,
    page: currentPage,
    limit: pageSize,
  })

  // Reset page khi search thay đổi
  React.useEffect(() => {
    setCurrentPage(1)
  }, [debouncedSearch])

  // Lấy chi tiết nhóm định danh khi edit
  const { data: editingGroupDetail, isLoading: isLoadingDetail } =
    useIdentityGroupById(editingGroupId || '')

  const createMutation = useCreateIdentityGroup()
  const updateMutation = useUpdateIdentityGroup()
  const deleteMutation = useDeleteIdentityGroup()
  const toggleStatusMutation = useToggleIdentityGroupStatus()

  // Convert IdentityGroup sang IdentityGroupSimple format cho table
  const identityGroups = identityGroupsData?.data || []
  const totalCount = identityGroupsData?.total || 0

  const identityGroupsSimple: Array<IdentityGroupSimple> = identityGroups.map(
    (group: IdentityGroup) => ({
      id: group.id,
      code: group.code,
      group_name: group.name,
      description: `${group.type} - ${group.vehicleType === 0 ? 'Ô tô' : 'Xe máy'}`,
      type: group.type,
      vehicle_type: group.vehicleType.toString(),
      plate_comparison_level: group.compareLevel,
      comparison_method: group.compareMethod,
      auto_recognition_timing: [],
      is_active: group.enabled,
    }),
  )

  // Logic xử lý data cho form edit
  const getFormInitialData = () => {
    if (editingGroupId && editingGroupDetail) {
      return editingGroupDetail
    }
    return undefined
  }

  // Xử lý submit form tạo/sửa
  const handleSubmit = async (values: any, id?: string) => {
    try {
      if (id) {
        await updateMutation.mutateAsync({
          id: id,
          data: values,
        })
        toast.success('Cập nhật nhóm định danh thành công!')
      } else {
        const newGroup = await createMutation.mutateAsync(values)
        toast.success('Tạo nhóm định danh thành công!')

        // Chuyển sang mode edit với group vừa tạo
        setEditingGroupId(newGroup.id)
        // Cần fetch lại data để get full detail của group mới
        refetch()
        return
      }
      refetch()
    } catch (err: any) {
      // API service đã extract errorCode từ response body
      toast.error(err?.message || 'Lỗi khi lưu nhóm định danh')
    }
  }

  // Xử lý xoá
  const handleDelete = async () => {
    if (deletingId) {
      try {
        await deleteMutation.mutateAsync(deletingId)
        toast.success('Xoá nhóm định danh thành công!')
        setOpenDelete(false)
        setDeletingId(null)
        refetch()
      } catch (err: any) {
        // API service đã extract errorCode từ response body
        const errorMessage = err?.message || 'Lỗi khi xoá nhóm định danh'
        toast.error(errorMessage)
      }
    }
  }

  // Xử lý sửa nhóm định danh
  const handleEdit = React.useCallback((item: IdentityGroupSimple) => {
    setEditingGroup(item)
    setEditingGroupId(item.id || null)
    setShowForm(true)
  }, [])

  // Xử lý xoá nhóm định danh
  const handleDeleteClick = React.useCallback((item: IdentityGroupSimple) => {
    setDeletingId(item.id || null)
    setOpenDelete(true)
  }, [])

  // Xử lý khoá/mở khoá nhóm định danh
  const handleLockClick = React.useCallback((item: IdentityGroupSimple) => {
    setLockingItem(item)
    setOpenLock(true)
  }, [])

  // Xử lý xác nhận khoá/mở khoá
  const handleLockConfirm = async () => {
    if (lockingItem) {
      try {
        await toggleStatusMutation.mutateAsync({
          id: lockingItem.id!,
          currentEnabled: lockingItem.is_active,
        })

        const action = lockingItem.is_active ? 'khoá' : 'mở khoá'
        toast.success(
          `${action.charAt(0).toUpperCase() + action.slice(1)} nhóm định danh thành công!`,
        )

        setOpenLock(false)
        setLockingItem(null)
        refetch()
      } catch (err: any) {
        toast.error(
          err?.message || 'Lỗi khi thay đổi trạng thái nhóm định danh',
        )
      }
    }
  }

  return {
    // States
    showForm,
    editingGroup,
    editingGroupId,
    openDelete,
    deletingId,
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
    toggleStatusMutation,
    identityGroupsSimple,
    totalCount,
    editingGroupDetail,

    // Methods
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
  }
}
