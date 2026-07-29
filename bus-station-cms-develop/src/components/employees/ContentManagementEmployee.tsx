import React, { useCallback, useMemo, useState } from 'react'
import { KeyRound, PenLine, Plus, Trash2, User } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import StatusBadge from '../ui/StatusBadge'
import NewPasswordDialog from './NewPasswordDialog'
import type { Employee } from '@/lib/employee-service'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/table'
import { CreateEmployeeDialog } from '@/components/employees/CreateEmployeeDialog'
import {
  useChangeEmployeePassword,
  useDeleteEmployee,
  useEmployees,
} from '@/hooks/useEmployees'
import { TableFilters } from '@/components/table/TableFilters'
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
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

// Component xác nhận xóa nhiều nhân viên
const ConfirmDeleteEmployeesDialog = ({
  open,
  onOpenChange,
  onConfirm,
  loading,
  employeeCount,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onConfirm: () => void
  loading?: boolean
  employeeCount: number
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Xác nhận xóa nhân viên</DialogTitle>
        </DialogHeader>
        <div>
          Bạn có chắc chắn muốn xóa <strong>{employeeCount}</strong> nhân viên
          đã chọn không?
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
          >
            Hủy
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={loading}>
            Xóa {employeeCount} nhân viên
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface ContentManagementEmployeeProps {
  selectedDepartmentId: string | null
  // setSelectedDepartmentId: (departmentId: string | null) => void
}

const ContentManagementEmployee: React.FC<ContentManagementEmployeeProps> = ({
  selectedDepartmentId,
  // setSelectedDepartmentId,
}) => {
  // State filter, page, limit
  const [filters, setFilters] = useState<Record<string, any>>({})
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] =
    useState(false)
  const [changingEmployee, setChangingEmployee] = useState<Employee | null>(
    null,
  )
  // Thêm state để track selected employees
  const [selectedEmployees, setSelectedEmployees] = useState<Array<Employee>>(
    [],
  )
  // State cho confirm delete modal
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false)
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(
    null,
  )

  const navigate = useNavigate()

  // Query danh sách nhân viên với React Query
  const { data, isLoading, isError, error } = useEmployees({
    page,
    limit,
    search: filters.search || undefined,
    department_id: selectedDepartmentId || undefined,
    role: filters.role && filters.role !== 'ALL' ? filters.role : undefined,
    isActive:
      filters.status === undefined || filters.status === 'ALL'
        ? undefined
        : filters.status === 'active'
          ? true
          : false,
  })

  // Mutation xoá nhân viên
  const deleteEmployeeMutation = useDeleteEmployee()

  const changePasswordMutation = useChangeEmployeePassword()

  // Định nghĩa columns cho DataTable theo thiết kế Figma mới
  const columns = useMemo<Array<ColumnDef<Employee>>>(
    () => [
      {
        id: 'employee-info',
        header: 'Họ và tên',
        cell: ({ row }) => (
          <div className="flex items-center gap-5">
            {/* Avatar placeholder */}
            <div className="w-[42px] h-[42px] rounded-full bg-gray-200 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-gray-400" />
            </div>
            {/* Thông tin nhân viên */}
            <div className="flex flex-col min-w-0 flex-1">
              <p className="text-[#181818] truncate">{row.original.fullName}</p>
              <div className="text-xs text-[#5C5C5C] border-b border-dashed w-fit border-[#d7d7d7] pb-0.5">
                ID: {row.original.employeeId}
              </div>
            </div>
          </div>
        ),
        enableSorting: false,
      },

      // Điện thoại
      {
        accessorKey: 'phone',
        header: 'Điện thoại',
        cell: ({ row }) => (
          <div className="text-[#181818]">
            {row.original.phoneNumber ? String(row.original.phoneNumber) : '-'}
          </div>
        ),
        enableSorting: false,
      },
      // Trạng thái
      {
        accessorKey: 'isActive',
        header: 'Trạng thái',
        cell: ({ row }) => (
          <div className="">
            <StatusBadge
              text={row.original.isActive ? 'Hoạt động' : 'Tạm dừng'}
              color={row.original.isActive ? '#4264DF' : '#F37B38'}
            />
          </div>
        ),
        enableSorting: false,
      },
      // Cập nhật cuối
      {
        accessorKey: 'updatedAt',
        header: 'Cập nhật cuối',
        cell: ({ row }) => (
          <div className="text-[#181818] w-[134px]">
            {new Date(row.original.updatedAt).toLocaleString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            })}
          </div>
        ),
        enableSorting: false,
      },
    ],
    [navigate],
  )

  // Xử lý xóa từng nhân viên
  const handleDeleteEmployee = useCallback((employee: Employee) => {
    setEmployeeToDelete(employee)
    setIsConfirmDeleteOpen(true)
  }, [])

  // Định nghĩa rowActions cho DataTable
  const rowActions = useMemo(
    () => (employee: Employee) => [
      {
        label: 'Chỉnh sửa',
        icon: <PenLine className="h-4 w-4" />,
        onClick: () => {
          navigate({
            to: `/person-management/employees/${employee.id}`,
          })
        },
      },
      {
        label: 'Đổi mật khẩu',
        icon: <KeyRound className="h-4 w-4" />,
        onClick: () => {
          setChangingEmployee(employee)
          setIsChangePasswordModalOpen(true)
        },
      },
      {
        label: 'Xóa',
        icon: <Trash2 className="h-4 w-4" />,
        onClick: () => {
          handleDeleteEmployee(employee)
        },
        variant: 'destructive' as const,
      },
    ],
    [navigate, handleDeleteEmployee],
  )

  // Xử lý thêm nhân viên
  const handleAddEmployee = useCallback(() => {
    setIsCreateModalOpen(true)
  }, [])

  // Copy ROLE_LIST từ CreateEmployeeDialog để dùng chung cho filter
  const ROLE_LIST = [
    { value: 'retailer', label: 'Nhân viên bán vé' },
    { value: 'admin', label: 'Quản trị viên' },
    { value: 'manager', label: 'Quản lý' },
    { value: 'operator', label: 'Nhân viên vận hành' },
  ]

  // Config cho TableFilters
  const filterConfigs = [
    {
      key: 'search',
      label: 'Tìm kiếm',
      type: 'search' as const,
      placeholder: 'Tìm kiếm nhân viên...',
    },
    {
      key: 'role',
      label: 'Vai trò',
      type: 'select' as const,
      options: ROLE_LIST,
      placeholder: 'Lọc theo vai trò',
    },
    {
      key: 'status',
      label: 'Trạng thái',
      type: 'select' as const,
      options: [
        { value: 'ALL', label: 'Tất cả trạng thái' },
        { value: 'active', label: 'Đang hoạt động' },
        { value: 'inactive', label: 'Ngừng hoạt động' },
      ],
      placeholder: 'Lọc theo trạng thái',
    },
  ]

  // Xử lý thay đổi filter
  const handleFilterChange = (key: string, value: any) => {
    setFilters((prev) => {
      if (value === '' || value === undefined) {
        const { [key]: _, ...rest } = prev
        return rest
      }
      return { ...prev, [key]: value }
    })
    if (key === 'search') setPage(1) // Reset page khi search
  }

  // Xử lý reset filter
  const handleFilterReset = () => {
    setFilters({})
    setPage(1)
  }

  // Xử lý thay đổi selection
  const handleSelectionChange = useCallback((selected: Array<Employee>) => {
    setSelectedEmployees(selected)
  }, [])

  // Mở modal xác nhận xóa nhiều nhân viên
  const handleBulkDelete = useCallback(() => {
    if (selectedEmployees.length === 0) {
      toast.error('Vui lòng chọn ít nhất một nhân viên để xóa!')
      return
    }
    setIsConfirmDeleteOpen(true)
  }, [selectedEmployees.length])

  // Xác nhận xóa nhiều nhân viên
  const handleConfirmBulkDelete = useCallback(async () => {
    try {
      // Xóa từng nhân viên được chọn
      await Promise.all(
        selectedEmployees.map((employee) =>
          deleteEmployeeMutation.mutateAsync(employee.id),
        ),
      )

      toast.success(`Đã xóa thành công ${selectedEmployees.length} nhân viên!`)
      setSelectedEmployees([]) // Clear selection sau khi xóa
      setIsConfirmDeleteOpen(false)
    } catch (error: any) {
      toast.error('Có lỗi xảy ra khi xóa nhân viên!')
      setIsConfirmDeleteOpen(false)
    }
  }, [selectedEmployees, deleteEmployeeMutation])

  // Xác nhận xóa từng nhân viên
  const handleConfirmDeleteEmployee = useCallback(async () => {
    if (!employeeToDelete) return

    try {
      await deleteEmployeeMutation.mutateAsync(employeeToDelete.id)
      toast.success('Đã xóa nhân viên thành công!')
      setEmployeeToDelete(null)
      setIsConfirmDeleteOpen(false)
    } catch (error: any) {
      toast.error('Có lỗi xảy ra khi xóa nhân viên!')
      setEmployeeToDelete(null)
      setIsConfirmDeleteOpen(false)
    }
  }, [employeeToDelete, deleteEmployeeMutation])

  // Xử lý submit đổi mật khẩu
  const handleChangePassword = async (data: { newPassword: string }) => {
    if (changingEmployee) {
      try {
        await changePasswordMutation.mutateAsync({
          id: changingEmployee.id,
          data: {
            newPassword: data.newPassword,
          },
        })
        toast.success('Đổi mật khẩu thành công!')
        setIsChangePasswordModalOpen(false)
        setChangingEmployee(null)
      } catch (err: any) {
        toast.error('Mật khẩu hiện tại không chính xác!')
      }
    }
  }

  return (
    <div className="flex flex-col border rounded-lg border-[#EDEDED] p-4 size-full">
      {/* Filters ở trên cùng */}
      <div className=" pb-3">
        <div className="w-full">
          <TableFilters
            filters={filterConfigs}
            values={filters}
            onChange={handleFilterChange}
            onReset={handleFilterReset}
          />
        </div>
      </div>

      {/* Header với tiêu đề và action buttons theo thiết kế Figma */}
      <div className="flex items-center justify-between px-0 py-1 mb-3">
        <h2 className="font-bold text-[16px] leading-[20px] text-[#181818]">
          Danh sách nhân sự
          {selectedEmployees.length > 0 && (
            <span className="ml-2 text-[#2d5bff] text-[14px] font-normal">
              ({selectedEmployees.length} đã chọn)
            </span>
          )}
        </h2>
        <div className="flex gap-3 items-center">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-[#ECF0FF] border-none w-7 h-7"
                  onClick={handleAddEmployee}
                  aria-label="Thêm nhân viên"
                >
                  <Plus className="h-4 w-4 text-[#080606]" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="font-medium">
                Thêm nhân viên
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className={`bg-[#ECF0FF] border-none w-7 h-7 transition-colors ${
                    selectedEmployees.length > 0
                      ? 'bg-[#fff2f2] hover:bg-[#ffe5e5] border border-[#ff4444]'
                      : 'bg-[#ecf0ff] hover:bg-[#dae4ff]'
                  }`}
                  disabled={
                    selectedEmployees.length === 0 ||
                    deleteEmployeeMutation.isPending
                  }
                  onClick={handleBulkDelete}
                  aria-label={`Xóa ${selectedEmployees.length > 0 ? selectedEmployees.length + ' nhân viên đã chọn' : ''}`}
                >
                  <Trash2
                    className={`h-4 w-4 ${selectedEmployees.length > 0 ? 'text-[#ff4444]' : 'text-[#7c7b7b]'}`}
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="font-medium">
                Xoá nhân viên
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Custom styled DataTable theo thiết kế Figma */}
      <DataTable<Employee>
        data={data?.data.map((e) => ({ ...e }) as Employee) || []}
        columns={columns}
        isLoading={isLoading}
        enableSelection={true}
        onSelectionChange={handleSelectionChange}
        rowActions={rowActions}
        onRowClick={(employee) => {
          navigate({
            to: `/person-management/employees/${employee.id}`,
          })
        }}
        emptyMessage={
          isError
            ? (error as any)?.message ||
              'Có lỗi xảy ra khi tải danh sách nhân viên'
            : filters.search
              ? 'Không tìm thấy kết quả phù hợp'
              : 'Chưa có nhân viên nào'
        }
        pagination={{
          current: page,
          total: data?.total || 0,
          pageSize: limit,
          onPageChange: setPage,
          showTotal: true,
        }}
        getRowId={(row) => row.id}
        tableRowHeaderStyle="bg-transparent"
        tableBodyStyle="[&>tr:not(:last-child)]:mb-3"
        heightContent="h-full"
        tableStyle="p-0"
        heightTable="h-[calc(100vh-270px)]"
      />

      {/* Modals */}
      <CreateEmployeeDialog
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        departmentId={selectedDepartmentId}
      />
      {/* Modal đổi mật khẩu mới: chỉ nhập mật khẩu mới và xác nhận */}
      <NewPasswordDialog
        open={isChangePasswordModalOpen}
        onOpenChange={(v) => {
          setIsChangePasswordModalOpen(v)
          if (!v) setChangingEmployee(null)
        }}
        onSave={({ newPassword }) => {
          handleChangePassword({ newPassword })
        }}
      />

      {/* Modal xác nhận xóa */}
      <ConfirmDeleteEmployeesDialog
        open={isConfirmDeleteOpen}
        onOpenChange={setIsConfirmDeleteOpen}
        onConfirm={
          employeeToDelete
            ? handleConfirmDeleteEmployee
            : handleConfirmBulkDelete
        }
        loading={deleteEmployeeMutation.isPending}
        employeeCount={employeeToDelete ? 1 : selectedEmployees.length}
      />
    </div>
  )
}

export default React.memo(ContentManagementEmployee)
