import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Eye, Lock, Unlock } from 'lucide-react';
import { useUsers } from '~/hooks/useUsers';
import { useToast } from '~/components/ui/use-toast';
import { useNavigate } from '@tanstack/react-router';
import { TablePageLayout, TablePageHeader, DataTable, TableFilters } from '~/components/common';
import { FilterConfig } from '~/components/common/table/types';
import { UserQueryParams } from '~/types/user';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '~/components/ui/tooltip';

// User type definition - cập nhật theo API response
interface UserData extends Record<string, unknown> {
  id: number;
  full_name: string | null;
  email: string | null;
  phone_number: string;
  password: string | null;
  avatar: string | null;
  created_at: string;
  updated_at: string;
  is_active: boolean;
  is_phone_verified: boolean;
  metadata: Record<string, unknown> | null;
  otp_code: string | null;
  otp_expires_at: string | null;
}

export function UserListPage() {
  const { toast } = useToast();
  const navigate = useNavigate();

  // State cho pagination và filters
  const [page, setPage] = React.useState(1);
  const [limit] = React.useState(10);
  const [filters, setFilters] = React.useState<Partial<UserQueryParams>>({});

  const {
    usersData,
    isLoadingUsers,
    activateUser,
    isActivatingUser,
    deactivateUser,
    isDeactivatingUser,
  } = useUsers({
    ...filters,
    page,
    limit,
  });

  // Cấu hình filters cho TableFilters component
  const filterConfigs: FilterConfig[] = React.useMemo(
    () => [
      {
        key: 'search',
        label: 'Tìm kiếm',
        type: 'text',
        placeholder: 'Nhập tên, email, số điện thoại để tìm kiếm...',
      },

      // {
      //   key: 'is_active',
      //   label: 'Trạng thái',
      //   type: 'select',
      //   options: [
      //     { value: 'all', label: 'Tất cả' },
      //     { value: 'true', label: 'Đang hoạt động' },
      //     { value: 'false', label: 'Đã khóa' },
      //   ],
      //   placeholder: 'Chọn trạng thái',
      // },
    ],
    [],
  );

  // Xử lý thay đổi filter
  const handleFiltersChange = React.useCallback((key: string, value: unknown) => {
    setFilters((prev) => {
      const newFilters: Partial<UserQueryParams> = { ...prev };

      // Xử lý đặc biệt cho filter trạng thái
      if (key === 'is_active') {
        if (value === 'all' || value === '' || value === undefined) {
          delete newFilters.is_active;
        } else {
          newFilters.is_active = value === 'true';
        }
      } else {
        // Với các filter text khác
        if (value === '' || value === undefined) {
          delete newFilters[key as keyof UserQueryParams];
        } else {
          // Type assertion để gán value vào newFilters
          (newFilters as Record<string, unknown>)[key] = value;
        }
      }

      return newFilters;
    });

    // Reset về trang đầu khi filter thay đổi
    setPage(1);
  }, []);

  // Xử lý reset filters
  const handleFiltersReset = React.useCallback(() => {
    setFilters({});
    setPage(1);
  }, []);

  // Xử lý xem chi tiết user
  const handleViewDetail = React.useCallback(
    (user: UserData) => {
      navigate({ to: '/user-management/$userId', params: { userId: user.id.toString() } } as never);
    },
    [navigate],
  );

  // Action handlers - định nghĩa trước khi sử dụng

  const handleActivate = async (id: number) => {
    try {
      await activateUser(id);
      toast({
        title: 'Kích hoạt người dùng thành công',
        variant: 'default',
      });
    } catch (error) {
      toast({
        title: 'Kích hoạt người dùng thất bại',
        description: 'Vui lòng thử lại sau',
        variant: 'destructive',
      });
    }
  };

  const handleDeactivate = async (id: number) => {
    try {
      await deactivateUser(id);
      toast({
        title: 'Vô hiệu hóa người dùng thành công',
        variant: 'default',
      });
    } catch (error) {
      toast({
        title: 'Vô hiệu hóa người dùng thất bại',
        description: 'Vui lòng thử lại sau',
        variant: 'destructive',
      });
    }
  };

  // Column definitions
  const columns: ColumnDef<UserData>[] = React.useMemo(
    () => [
      {
        accessorKey: 'id',
        header: 'STT',
        cell: ({ row }) => {
          const index = row.index;
          return (page - 1) * limit + index + 1;
        },
        size: 80,
        enableSorting: false,
      },
      {
        accessorKey: 'full_name',
        header: 'Tên',
        cell: ({ getValue }) => {
          const value = getValue() as string;
          return value || '--';
        },
        enableSorting: false,
      },
      {
        accessorKey: 'email',
        header: 'Email',
        cell: ({ getValue }) => {
          const value = getValue() as string;
          return value || '--';
        },
        enableSorting: false,
      },
      {
        accessorKey: 'phone_number',
        header: 'Số điện thoại',
        cell: ({ getValue }) => {
          const value = getValue() as string;
          if (!value) return '—';

          // Chuyển đổi từ +84 thành 0
          if (value.startsWith('+84')) {
            return '0' + value.slice(3);
          }

          return value;
        },
        enableSorting: false,
      },
      {
        accessorKey: 'is_active',
        header: 'Trạng thái',
        cell: ({ getValue }) => {
          const isActive = getValue() as boolean;
          return (
            <div className="flex gap-1 items-center">
              <div
                className={`size-1.5 rounded-full ${isActive ? 'bg-green-500' : 'bg-red-500'}`}
              ></div>
              <span className={isActive ? 'text-green-500' : 'text-red-500'}>
                {isActive ? 'Đang hoạt động' : 'Đã khóa'}
              </span>
            </div>
          );
        },
        size: 120,
        enableSorting: false,
      },
      {
        id: 'actions',
        header: 'Thao tác',
        cell: ({ row }) => {
          const user = row.original;
          return (
            <div className="flex gap-2">
              {/* Button xem chi tiết với tooltip */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => handleViewDetail(user)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    type="button"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Xem chi tiết</p>
                </TooltipContent>
              </Tooltip>

              {/* Button khóa/mở khóa với tooltip */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={
                      user.is_active
                        ? () => handleDeactivate(user.id)
                        : () => handleActivate(user.id)
                    }
                    className="inline-flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    type="button"
                  >
                    {user.is_active ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{user.is_active ? 'Khóa người dùng' : 'Mở khóa người dùng'}</p>
                </TooltipContent>
              </Tooltip>
            </div>
          );
        },
        enableSorting: false,
        enableHiding: false,
      },
    ],
    [page, limit, isDeactivatingUser, isActivatingUser],
  );

  // Type cast users data to UserData
  const userData = (usersData?.users || []) as unknown as UserData[];

  return (
    <TooltipProvider>
      <TablePageLayout>
        {/* Header với search và actions */}
        <TablePageHeader title="Danh sách người dùng" />

        {/* Filters */}
        <TableFilters
          filters={filterConfigs}
          values={filters}
          onChange={handleFiltersChange}
          onReset={handleFiltersReset}
        />

        {/* Data Table */}
        <DataTable
          data={userData}
          columns={columns}
          isLoading={isLoadingUsers}
          emptyMessage="Không có người dùng nào"
          enableSelection={false}
          // bulkActions={bulkActions}
          pagination={
            usersData && usersData.total > limit
              ? {
                  current: page,
                  total: usersData.total,
                  pageSize: limit,
                  onPageChange: setPage,
                  showTotal: true,
                }
              : undefined
          }
          getRowId={(user) => user.id}
        />
      </TablePageLayout>
    </TooltipProvider>
  );
}
