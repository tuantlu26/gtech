import React, { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, RefreshCw, Search } from 'lucide-react'
import { toast } from 'sonner'
import { VoucherModal } from './VoucherModal'
import { VoucherList } from './VoucherList'
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog'
import type { Voucher, VoucherQueryParams } from '@/lib/parking-service/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  useCreateVoucher,
  useDeleteVoucher,
  useToggleVoucherStatus,
  useUpdateVoucher,
  useVouchers,
} from '@/hooks/useVouchers'

/**
 * Component quản lý vouchers cho bãi đỗ xe
 * Bao gồm tìm kiếm, lọc, thêm mới, chỉnh sửa, xóa vouchers
 * Tối ưu hóa với React.memo và useCallback để tránh re-render không cần thiết
 */
export const VoucherManagement: React.FC = memo(() => {
  // State cho modal và form
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedVoucher, setSelectedVoucher] = useState<
    Voucher | null | undefined
  >(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [voucherToDelete, setVoucherToDelete] = useState<
    Voucher | null | undefined
  >(null)

  // State cho search và pagination
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10) // Thêm state cho page size

  // Tạo query parameters được memoized
  const queryParams = useMemo<VoucherQueryParams>(() => {
    const params: VoucherQueryParams = {
      page,
      limit: pageSize, // Sử dụng pageSize thay vì limit cố định
    }

    if (searchTerm.trim()) {
      params.search = searchTerm.trim()
    }

    return params
  }, [searchTerm, page, pageSize]) // Thêm pageSize vào dependencies

  // Hooks cho API operations
  const {
    data: vouchersResponse,
    isLoading,
    error,
    refetch,
  } = useVouchers(queryParams)

  const createMutation = useCreateVoucher()
  const updateMutation = useUpdateVoucher()
  const deleteMutation = useDeleteVoucher()
  const toggleStatusMutation = useToggleVoucherStatus()

  // Lấy danh sách vouchers và thông tin pagination từ response
  const vouchers = useMemo<Array<Voucher>>(
    () => vouchersResponse?.vouchers || [],
    [vouchersResponse],
  )

  const paginationInfo = useMemo(() => {
    if (!vouchersResponse) return { total: 0, totalPages: 0 }
    return {
      total: vouchersResponse.total,
      totalPages: vouchersResponse.totalPages,
    }
  }, [vouchersResponse])

  // Xử lý mở modal tạo mới
  const handleCreateVoucher = useCallback(() => {
    setSelectedVoucher(null)
    setIsModalOpen(true)
  }, [])

  // Xử lý mở modal chỉnh sửa
  const handleEditVoucher = useCallback((voucher: Voucher) => {
    setSelectedVoucher(voucher)
    setIsModalOpen(true)
  }, [])

  // Xử lý submit form (tạo mới hoặc cập nhật)
  const handleSubmitVoucher = useCallback(
    async (data: any) => {
      try {
        if (selectedVoucher) {
          // Cập nhật voucher
          await updateMutation.mutateAsync({
            id: selectedVoucher.id,
            data,
          })
          toast.success('Cập nhật voucher thành công!')
        } else {
          // Tạo mới voucher
          const newVoucher = await createMutation.mutateAsync(data)
          toast.success('Tạo voucher thành công!')

          // Chuyển sang mode edit với voucher vừa tạo
          setSelectedVoucher(newVoucher)

          // Return voucher mới tạo để VoucherModal có thể sử dụng
          return newVoucher
        }
      } catch (error) {
        // Error đã được handle trong hook
        console.error('Error in handleSubmitVoucher:', error)
      }
    },
    [selectedVoucher, updateMutation, createMutation],
  )

  // Xử lý mở dialog xác nhận xóa
  const handleDeleteVoucher = useCallback(
    (id: string) => {
      const voucher = vouchers.find((v) => v.id === id)
      if (voucher) {
        setVoucherToDelete(voucher)
        setIsDeleteDialogOpen(true)
      }
    },
    [vouchers],
  )

  // Xử lý xác nhận xóa voucher
  const handleConfirmDelete = useCallback(async () => {
    if (!voucherToDelete) return

    try {
      await deleteMutation.mutateAsync(voucherToDelete.id)
      setIsDeleteDialogOpen(false)
      setVoucherToDelete(null)
    } catch (error) {
      // Error đã được handle trong hook
      console.error('Error in handleConfirmDelete:', error)
    }
  }, [voucherToDelete, deleteMutation])

  // Xử lý bật/tắt trạng thái voucher
  const handleToggleStatus = useCallback(
    async (id: string, enabled: boolean) => {
      try {
        await toggleStatusMutation.mutateAsync({ id, enabled })
      } catch (error) {
        // Error đã được handle trong hook
        console.error('Error in handleToggleStatus:', error)
        // Re-throw error để VoucherCard có thể catch và revert optimistic update
        throw error
      }
    },
    [toggleStatusMutation],
  )

  // Xử lý retry khi có lỗi
  const handleRetry = useCallback(() => {
    refetch()
  }, [refetch])

  // Xử lý thay đổi trang
  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage)
  }, [])

  // Xử lý search
  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
    setPage(1) // Reset về trang đầu khi search
  }, [])

  // Xử lý thay đổi page size
  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize)
    setPage(1) // Reset về trang đầu khi thay đổi page size
  }, [])

  // Xử lý lỗi network
  const handleNetworkError = useCallback(() => {
    if (error) {
      toast.error('Có lỗi xảy ra khi tải dữ liệu voucher.')
    }
  }, [error])

  // Effect để handle error
  useEffect(() => {
    if (error) {
      handleNetworkError()
    }
  }, [error, handleNetworkError])

  // Check loading state
  const isSubmitting = createMutation.isPending || updateMutation.isPending
  const isDeleting = deleteMutation.isPending

  return (
    <div className="p-5">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <h1 className="text-2xl font-extrabold">Quản lý voucher</h1>
          {/* Hiển thị trạng thái loading */}
          {isLoading && (
            <p className="text-sm text-muted-foreground">Đang tải dữ liệu...</p>
          )}
        </div>
        <div className="flex gap-2">
          {/* Nút tải lại */}
          <Button
            variant="outline"
            onClick={handleRetry}
            className="cursor-pointer font-bold text-sm"
          >
            <RefreshCw className="size-4" />
            Tải lại
          </Button>
          {/* Nút thêm mới */}
          <Button
            onClick={handleCreateVoucher}
            className="cursor-pointer font-bold text-sm"
          >
            <Plus className="size-4" />
            Thêm mới
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Nhập tên Voucher"
            value={searchTerm}
            onChange={handleSearch}
            className="pl-10"
          />
        </div>
      </div>

      {/* Voucher List */}
      <VoucherList
        data={vouchers}
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
        onEdit={handleEditVoucher}
        onDelete={handleDeleteVoucher}
        onToggleStatus={handleToggleStatus}
        total={paginationInfo.total}
        page={page}
        totalPages={paginationInfo.totalPages}
        onPageChange={handlePageChange}
        pageSize={pageSize} // Sử dụng pageSize từ state
        showSizeChanger={true}
        pageSizeOptions={[10, 20, 50, 100]}
        onPageSizeChange={handlePageSizeChange}
      />

      {/* Voucher Modal */}
      {isModalOpen && (
        <VoucherModal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          voucher={selectedVoucher}
          onSubmit={handleSubmitVoucher}
          loading={isSubmitting}
        />
      )}
      {/* Confirm Delete Dialog */}
      <ConfirmDeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        voucher={voucherToDelete}
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
      />
    </div>
  )
})

VoucherManagement.displayName = 'VoucherManagement'
