import { useEffect, useState } from 'react'
import { FileSpreadsheet, Plus, RefreshCcw, Search } from 'lucide-react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog'
import CustomerTable from './CustomerTable'
import CustomerFormDialog from './CustomerFormDialog'
import type { Customer } from '@/lib/parking-service/types/customer.types'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TreeMultiSelect } from '@/components/ui/tree-multi-select'
import { useCustomers, useDeleteCustomer } from '@/hooks/useCustomers'
import { useCustomerGroupsForSelect } from '@/hooks/useCustomerGroups'
import { useDebounce } from '@/hooks/useDebounce'
import {
  exportableCustomerService,
  useUniversalExport,
} from '@/hooks/useUniversalExport'

export function CustomersPage() {
  const [search, setSearch] = useState('')
  const [customerGroupIds, setCustomerGroupIds] = useState<Array<string>>([])
  const [page, setPage] = useState(0)
  const [editingCustomerId, setEditingCustomerId] = useState<string>('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [openDelete, setOpenDelete] = useState(false)
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(
    null,
  )
  // Thêm loading state riêng cho refresh button
  const [isRefreshing, setIsRefreshing] = useState(false)

  const deleteMutation = useDeleteCustomer()
  // Pagination state
  const [pageSize, setPageSize] = useState(10)
  const limit = pageSize

  // Debounce search term để tránh gọi API quá nhiều lần
  const debouncedSearch = useDebounce(search, 500)

  // Query để lấy danh sách khách hàng với pagination và filter
  const { data, isLoading, refetch } = useCustomers({
    page,
    limit,
    paging: true, // Bật pagination
    search: debouncedSearch.trim() || undefined, // Trim khi gửi lên API
    customerGroupIds:
      customerGroupIds.length > 0 ? customerGroupIds : undefined, // Thêm filter theo nhóm khách hàng
  })

  // Reset page khi search term hoặc customerGroupIds thay đổi
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, customerGroupIds])

  // Query để lấy danh sách nhóm khách hàng cho hiển thị tên và filter
  const { data: customerGroups } = useCustomerGroupsForSelect()

  // Universal export hook
  const { exportCustomerData } = useUniversalExport()

  // Columns definition cho export (tương tự như CustomerTable)
  const exportColumns: Array<ColumnDef<Customer>> = [
    {
      id: 'select',
      header: 'STT',
    },
    {
      accessorKey: 'code',
      header: 'Mã KH',
    },
    {
      accessorKey: 'name',
      header: 'Tên khách hàng',
    },
    {
      accessorKey: 'phoneNumber',
      header: 'Số điện thoại',
    },
    {
      accessorKey: 'address',
      header: 'Địa chỉ',
    },
    {
      accessorKey: 'collectionId',
      header: 'Nhóm khách hàng',
      cell: ({ row }) => {
        // Sử dụng collection object có sẵn trong data thay vì tìm từ customerGroups
        const collection = row.original.collection

        if (!collection) {
          return '-'
        }

        return collection.name
      },
    },
  ]

  // Xử lý export Excel
  const handleExport = async () => {
    try {
      const reportInfo = {
        title: 'Báo cáo Khách hàng',
        exportedAt: new Date().toISOString(),
      }

      const result = await exportCustomerData({
        service: exportableCustomerService,
        columns: exportColumns,
        baseName: 'Danh sách khách hàng',
        filters: {
          // Gửi toàn bộ filters từ màn danh sách
          search: debouncedSearch.trim() || undefined, // Trim khi gửi lên API
          customerGroupIds:
            customerGroupIds.length > 0 ? customerGroupIds : undefined,
          // Có thể thêm các filter khác từ màn danh sách trong tương lai
        },
        reportInfo,
      })

      if (result.success) {
        toast.success(
          `✅ Xuất file thành công! (${result.rowCount} khách hàng)`,
        )
      }
    } catch (error) {
      console.error('Export error:', error)
      toast.error('❌ Có lỗi xảy ra khi xuất file Excel')
    }
  }

  // Xử lý tải lại dữ liệu - reset filters và refetch
  const handleRefresh = async () => {
    try {
      setIsRefreshing(true) // Bắt đầu loading

      // Reset các filter về trạng thái ban đầu
      setSearch('')
      setCustomerGroupIds([])
      setPage(1)
      setPageSize(10)

      // Refetch data từ server
      await refetch()

      toast.success('Đã tải lại dữ liệu!')
    } catch (error) {
      console.error('Refresh error:', error)
      toast.error('❌ Có lỗi xảy ra khi tải lại dữ liệu')
    } finally {
      setIsRefreshing(false) // Kết thúc loading
    }
  }

  const handleSearchChange = (value: string) => {
    setSearch(value)
    // Page sẽ được reset tự động qua useEffect khi debouncedSearch thay đổi
  }

  const handleCustomerGroupChange = (values: Array<string>) => {
    setCustomerGroupIds(values)
    // Page sẽ được reset tự động qua useEffect khi customerGroupIds thay đổi
  }

  // Pagination handlers
  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize)
    setPage(1) // Reset về trang đầu khi đổi page size
  }

  // Xử lý mở dialog cho tạo mới
  const handleCreate = () => {
    setEditingCustomerId('')
    setIsDialogOpen(true)
  }

  // Xử lý mở dialog cho edit
  const handleEdit = (item: Customer) => {
    setEditingCustomerId(item.id || '')
    setIsDialogOpen(true)
  }

  // Xử lý mở dialog delete (integrated trong CustomerFormDialog)
  const handleDeleteClick = (customer: Customer) => {
    setDeletingCustomer(customer)
    setOpenDelete(true)
  }

  const handleDelete = async () => {
    if (!deletingCustomer) return
    await deleteMutation.mutateAsync(deletingCustomer.id || '')
    toast.success('Xóa khách hàng thành công!')
    setOpenDelete(false)
    setDeletingCustomer(null)
  }

  const handleDeleteClose = (open: boolean) => {
    setOpenDelete(open)
    if (!open) {
      setDeletingCustomer(null)
    }
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search and Filter Section */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1">
          {/* Search input */}
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Từ khoá..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Customer Group TreeMultiSelect */}
          <div className="w-full">
            <TreeMultiSelect
              options={
                customerGroups?.map((group) => ({
                  id: group.id!,
                  name: group.name,
                  code: group.code,
                  parentId: group.parentId,
                })) || []
              }
              value={customerGroupIds}
              onValueChange={handleCustomerGroupChange}
              placeholder="Nhóm khách hàng"
              searchPlaceholder="Tìm kiếm nhóm khách hàng..."
              emptyMessage="Không tìm thấy nhóm nào"
              clearable
              initialExpandedNodes={
                new Set(customerGroups?.map((group) => group.id!) || [])
              }
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-x-4 flex-1 justify-end">
          <div className="flex pr-6 border-r border-gray-200 gap-x-2">
            <Button
              onClick={handleRefresh}
              variant="outline"
              className="cursor-pointer font-bold text-sm"
              disabled={isLoading || isRefreshing}
            >
              <RefreshCcw
                className={`size-4 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              {isRefreshing ? 'Đang tải...' : 'Tải lại'}
            </Button>
            <Button
              onClick={handleExport}
              variant="outline"
              className="cursor-pointer font-bold text-sm"
              disabled={isLoading}
            >
              <FileSpreadsheet className="size-4" />
              Xuất Excel
            </Button>
          </div>
          <Button
            onClick={handleCreate}
            className="cursor-pointer font-bold text-sm"
          >
            <Plus className="size-4" />
            Thêm mới
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-hidden">
        <CustomerTable
          data={data?.data || []}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
          pagination={{
            current: page,
            total: data?.totalCount || 0,
            pageSize: pageSize,
            onPageChange: handlePageChange,
            showTotal: true,
            showSizeChanger: true,
            onPageSizeChange: handlePageSizeChange,
            pageSizeOptions: [10, 20, 50, 100],
          }}
        />
      </div>

      {/* Single Customer Dialog (handles create, edit, delete) */}
      <CustomerFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingId={editingCustomerId}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={openDelete} onOpenChange={handleDeleteClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa khách hàng</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa khách hàng "{deletingCustomer?.name}"?
              Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="cursor-pointer"
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
