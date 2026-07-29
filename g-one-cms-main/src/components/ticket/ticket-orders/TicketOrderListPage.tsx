import { useEffect, useRef, useState, useCallback } from 'react';
import {
  TablePageLayout,
  TablePageHeader,
  DataTable,
  TableFilters,
  TableAction,
} from '~/components/common';
import { useOrders } from '~/hooks/useOrders';
import type { OrderQueryParams, Order } from '~/types/order';
import type { FilterConfig } from '~/components/common/table/types';
import type { ColumnDef } from '@tanstack/react-table';
import { Eye, XCircle } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { formatDate } from '~/utils';

const statusConfig = {
  completed: {
    label: 'Đã thanh toán',
    backgroundColor: 'bg-[#10B672]',
    textColor: 'text-[#10B672]',
  },
  pending: {
    label: 'Chờ xử lý',
    backgroundColor: 'bg-[#FF7F37]',
    textColor: 'text-[#FF7F37]',
  },
  cancelled: {
    label: 'Đã huỷ',
    backgroundColor: 'bg-[#FF4545]',
    textColor: 'text-[#FF4545]',
  },
} as const;

export function TicketOrderListPage() {
  // State quản lý filter object (bao gồm limit)
  const [filters, setFilters] = useState<OrderQueryParams>({
    search: '',
    status: undefined,
    min_amount: undefined,
    max_amount: undefined,
    limit: 10,
  });
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const navigate = useNavigate();

  // Debounce search
  const debouncedSearch = useRef<NodeJS.Timeout | null>(null);
  const [debouncedFilters, setDebouncedFilters] = useState(filters);
  useEffect(() => {
    if (debouncedSearch.current) clearTimeout(debouncedSearch.current);
    debouncedSearch.current = setTimeout(() => {
      setDebouncedFilters(filters);
    }, 500);
    return () => {
      if (debouncedSearch.current) clearTimeout(debouncedSearch.current);
    };
  }, [filters.search]);
  useEffect(() => {
    setDebouncedFilters(filters);
  }, [filters.status, filters.min_amount, filters.max_amount]);

  // Gọi API lấy danh sách order
  const { ordersData, isLoadingOrders, cancelOrder } = useOrders({
    ...debouncedFilters,
    page,
    limit: debouncedFilters.limit ?? 10,
  });

  // Wrapper cho cancelOrder để trả về Promise<void>
  const handleCancelOrder = useCallback(
    async (id: string) => {
      await new Promise<void>((resolve, reject) => {
        cancelOrder(id, {
          onSuccess: () => resolve(),
          onError: () => reject(),
        });
      });
    },
    [cancelOrder],
  );

  // Xem chi tiết order
  const handleView = useCallback((row: Order) => {
    navigate({ to: '/ticket-order/$orderId', params: { orderId: row.id } });
  }, []);

  // Khi filter thay đổi thì reset page về 1
  const handleFilterChange = useCallback((key: string, value: unknown) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key !== 'page') next.page = 1;
      return next;
    });
  }, []);

  // Filter config cho TableFilters
  const filterConfigs: FilterConfig[] = [
    {
      key: 'search',
      label: 'Tìm kiếm chung',
      type: 'search',
      placeholder: 'Tìm theo tên, SĐT, email khách hàng',
    },
    {
      key: 'status',
      label: 'Trạng thái',
      type: 'select',
      options: [
        { value: 'pending', label: 'Chờ xử lý' },
        { value: 'completed', label: 'Đã thanh toán' },
        { value: 'cancelled', label: 'Đã huỷ' },
      ],
    },
    {
      key: 'min_amount',
      label: 'Tối thiểu (đ)',
      type: 'number',
      min: 0,
    },
    {
      key: 'max_amount',
      label: 'Tối đa (đ)',
      type: 'number',
      min: 0,
    },
  ];

  if (!ordersData) return null;

  // Định nghĩa columns cho DataTable
  const columns: ColumnDef<Record<string, unknown>>[] = [
    {
      accessorKey: 'order_number',
      header: 'Mã đơn',
      size: 200,
      enableSorting: false,
    },
    {
      accessorKey: 'customer_name',
      header: 'Khách hàng',
      size: 180,
      enableSorting: false,
    },
    {
      accessorKey: 'customer_phone',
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
      size: 140,
      enableSorting: false,
    },
    {
      accessorKey: 'total_amount',
      header: 'Tổng tiền',
      cell: ({ getValue }) => {
        const amount = getValue() as string;
        return new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND',
        }).format(Number(amount));
      },
      size: 120,
      enableSorting: false,
    },
    {
      accessorKey: 'status',
      header: 'Trạng thái',
      cell: ({ getValue }) => {
        const status = getValue() as keyof typeof statusConfig;
        const config = statusConfig[status] || statusConfig.pending;

        return (
          <div className="flex gap-1 items-center">
            <div className={`size-1.5 rounded-full ${config.backgroundColor}`}></div>
            <span className={`text-sm ${config.textColor}`}>{config.label}</span>
          </div>
        );
      },
      size: 100,
      enableSorting: false,
    },
    {
      accessorKey: 'created_at',
      header: 'Ngày tạo',
      cell: ({ getValue }) => formatDate(getValue() as string),
      size: 120,
      enableSorting: false,
    },
  ];

  // rowActions giống UserListPage
  const getRowActions = (
    order: Record<string, unknown>,
  ): TableAction<Record<string, unknown>>[] => [
    {
      label: '',
      icon: <Eye className="h-4 w-4" />,
      tooltip: 'Xem chi tiết', // Thêm tooltip
      onClick: () => handleView(order as unknown as Order),
    },
    ...((order.status as string) === 'pending'
      ? [
          {
            label: '',
            tooltip: 'Huỷ đơn',
            variant: 'destructive' as const,
            icon: <XCircle className="h-4 w-4" />,
            onClick: async () => {
              await handleCancelOrder(order.id as string);
            },
            confirmation: {
              title: 'Xác nhận huỷ đơn',
              description: `Bạn có chắc chắn muốn huỷ đơn ${order.id as string}?`,
              confirmText: 'Huỷ đơn',
              cancelText: 'Hủy bỏ',
            },
          } satisfies TableAction<Record<string, unknown>>,
        ]
      : []),
  ];

  return (
    <TablePageLayout>
      <TablePageHeader title="Danh sách đơn vé" subtitle="Quản lý các đơn đặt vé của khách hàng" />

      <TableFilters
        filters={filterConfigs}
        values={filters as Record<string, unknown>}
        onChange={handleFilterChange}
        onReset={() => {
          setFilters({
            search: '',
            status: undefined,
            min_amount: undefined,
            max_amount: undefined,
            limit: 10,
          });
          setPage(1);
        }}
        showReset
      />

      <DataTable
        columns={columns}
        data={
          (ordersData?.orders?.map((o) => ({
            ...o,
            // Fix status mapping - convert from API values to our expected values
            status:
              (o.status as string) === 'Paid'
                ? 'paid'
                : (o.status as string) === 'Pending'
                  ? 'pending'
                  : (o.status as string) === 'Cancelled'
                    ? 'cancelled'
                    : (o.status as string),
            total_amount: o.total_amount || '0',
          })) as Array<Record<string, unknown>>) || []
        }
        isLoading={isLoadingOrders}
        emptyMessage="Không có đơn vé nào"
        rowActions={getRowActions}
        pagination={{
          current: page,
          total: ordersData?.total || 0,
          pageSize: limit,
          onPageChange: setPage,
          showTotal: true,
        }}
      />
    </TablePageLayout>
  );
}
// Refactor: Sử dụng TablePageLayout, TablePageHeader, TableFilters, DataTable, rowActions đồng bộ UserListPage.
