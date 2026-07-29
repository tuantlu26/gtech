import * as React from 'react'
import { toast } from 'sonner'
import type { IdentityClassification } from '@/hooks/useIdentityClassifications'

import {
  useCheckVehiclesByCollection,
  useDeleteIdentityClassification,
  useIdentityClassifications,
  useToggleIdentityClassificationStatus,
} from '@/hooks/useIdentityClassifications'
import { useIdentityGroupsForSelect } from '@/hooks/useIdentityGroups'
import { useDebounce } from '@/hooks/useDebounce'

export const useIdentityPageLogic = () => {
  // State management
  const [openForm, setOpenForm] = React.useState(false)
  const [editingItemId, setEditingItemId] = React.useState<string>('')
  const [openDelete, setOpenDelete] = React.useState(false)
  const [deletingId, setDeletingId] = React.useState<string | null>(null)
  const [activeTab, setActiveTab] = React.useState<
    'all' | 'assigned' | 'unassigned'
  >('all')
  const [filters, setFilters] = React.useState<Record<string, any>>({
    tab: 'all',
  })
  const [currentPage, setCurrentPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)

  const debouncedSearch = useDebounce(filters.search, 500)

  // Memoized filters với pagination và convert types cho API
  const debouncedFilters = React.useMemo(() => {
    const apiFilters: any = {
      ...filters,
      search: debouncedSearch,
      page: currentPage - 1,
      limit: pageSize,
    }

    // Loại bỏ empty string và undefined values
    Object.keys(apiFilters).forEach((key) => {
      if (apiFilters[key] === '' || apiFilters[key] === undefined) {
        delete apiFilters[key]
      }
    })

    // Convert string values to numbers for API calls khi cần thiết
    if (apiFilters.status) {
      apiFilters.status = Number(apiFilters.status)
    }
    if (apiFilters.type) {
      apiFilters.type = Number(apiFilters.type)
    }

    return apiFilters
  }, [filters, debouncedSearch, currentPage])

  // Reset page khi search thay đổi
  React.useEffect(() => {
    setCurrentPage(1)
  }, [debouncedSearch])

  // API hooks
  const {
    data: classificationsData,
    isLoading,
    refetch,
  } = useIdentityClassifications(debouncedFilters)
  const { data: identityGroupsData } = useIdentityGroupsForSelect()
  const deleteMutation = useDeleteIdentityClassification()
  const toggleStatusMutation = useToggleIdentityClassificationStatus()
  const checkVehiclesMutation = useCheckVehiclesByCollection()

  // Derived data
  const classifications = classificationsData?.data || []
  const totalCount = classificationsData?.total || 0
  const identityGroups = identityGroupsData || []
  const groupOptions = identityGroups.map((group) => ({
    value: group.id,
    label: group.name,
  }))

  // Handlers
  const handleTabChange = React.useCallback(
    (tab: 'all' | 'assigned' | 'unassigned') => {
      setActiveTab(tab)
      setFilters((prev) => ({ ...prev, tab }))
    },
    [],
  )

  const handleFilterChange = React.useCallback((key: string, value: any) => {
    setFilters((prev) => {
      // Giữ nguyên string value cho Select components, convert sang number khi cần thiết trong API call
      return { ...prev, [key]: value || '' }
    })
  }, [])

  const handleFilterReset = React.useCallback(() => {
    // Explicitly set tất cả filter fields về empty string để Select components reset đúng về placeholder
    setFilters({
      tab: activeTab,
      search: '',
      status: '',
      type: '',
      collectionId: '', // Multi-select cũng reset về empty string
    })
    setCurrentPage(1) // Reset về trang đầu khi clear filter
  }, [activeTab])

  const handleRefresh = React.useCallback(() => {
    refetch() // Gọi lại API với filter hiện có
  }, [refetch])

  const handleDelete = React.useCallback(async () => {
    if (deletingId) {
      try {
        // // Tìm định danh đang bị xoá để lấy collectionId
        // const identityToDelete = classifications.find(
        //   (item) => item.id === deletingId,
        // )

        // if (!identityToDelete) {
        //   toast.error('Không tìm thấy định danh cần xoá')
        //   return
        // }

        // Kiểm tra xem có vehicles nào thuộc collection này không
        // const checkResult = await checkVehiclesMutation.mutateAsync(
        //   identityToDelete.collectionId,
        // )

        // if (checkResult.hasVehicles) {
        //   toast.error('Vui lòng xóa phương tiện đã gán với định danh')
        //   return
        // }

        // Nếu không có vehicles, tiến hành xoá
        await deleteMutation.mutateAsync(deletingId)
        toast.success('Xoá định danh thành công!')
        setOpenDelete(false)
        setDeletingId(null)
        refetch()
      } catch (err: any) {
        // Xử lý lỗi từ API kiểm tra hoặc API xoá
        const errorMessage = err?.message || 'Lỗi khi xoá định danh'
        toast.error(errorMessage)
      }
    }
  }, [deletingId, checkVehiclesMutation, deleteMutation, refetch])

  const handleEdit = React.useCallback((item: IdentityClassification) => {
    setEditingItemId(item.id || '')
    setOpenForm(true)
  }, [])

  const handleDeleteClick = React.useCallback((id: string) => {
    setDeletingId(id)
    setOpenDelete(true)
  }, [])

  const handleCreateNew = React.useCallback(() => {
    setEditingItemId('')
    setOpenForm(true)
  }, [])

  const handleFormClose = React.useCallback((open: boolean) => {
    setOpenForm(open)
    if (!open) {
      setEditingItemId('')
    }
  }, [])

  const handleDeleteClose = React.useCallback((open: boolean) => {
    setOpenDelete(open)
    if (!open) {
      setDeletingId(null)
    }
  }, [])

  const handleToggleStatus = React.useCallback(
    async (item: IdentityClassification) => {
      try {
        await toggleStatusMutation.mutateAsync({
          id: item.id,
          currentStatus: item.status,
        })
        const newStatus = item.status === 1 ? 0 : 1
        toast.success(
          `Đã ${newStatus === 0 ? 'khóa' : 'mở khóa'} định danh thành công!`,
        )
        refetch()
      } catch (err: any) {
        toast.error(err?.message || 'Lỗi khi thay đổi trạng thái định danh')
      }
    },
    [toggleStatusMutation, refetch],
  )

  return {
    // State
    openForm,
    editingItemId,
    openDelete,
    activeTab,
    filters,
    currentPage,
    pageSize,
    isLoading,

    // Data
    classifications,
    totalCount,
    groupOptions,
    identityGroups,

    // Handlers
    handleTabChange,
    handleFilterChange,
    handleFilterReset,
    handleRefresh,
    handleDelete,
    handleEdit,
    handleDeleteClick,
    handleCreateNew,
    handleFormClose,
    handleDeleteClose,
    handleToggleStatus,
    setCurrentPage,
    setPageSize,
    setEditingItemId,

    // Mutations
    deleteMutation,
    toggleStatusMutation,
    checkVehiclesMutation,
  }
}
