import * as React from 'react';
import { TablePageLayout, TablePageHeader, DataTable, TableFilters } from '~/components/common';
import { useFoodOrders } from '~/hooks/useFoodOrders';
import type { FilterConfig, TableAction } from '~/components/common/table/types';
import type { ColumnDef } from '@tanstack/react-table';
import { Eye, XCircle } from 'lucide-react';
import type { Order as BaseOrder } from '~/types/order';
import { useNavigate } from '@tanstack/react-router';
import { formatDate } from '~/utils';

export const formatStatus = (status: string) => {
  if (status === 'pending') return 'Chờ xử lý';
  if (status === 'confirmed') return 'Đã xác nhận';
  if (status === 'preparing') return 'Đang chuẩn bị';
  if (status === 'ready') return 'Đã sẵn sàng';
  if (status === 'completed') return 'Đã hoàn thành';
  if (status === 'cancelled') return 'Đã huỷ';
  return '-';
};

export const formatPaymentStatus = (paymentStatus: string) => {
  if (paymentStatus === 'pending') return 'Chờ thanh toán';
  if (paymentStatus === 'paid') return 'Đã thanh toán';
  if (paymentStatus === 'failed') return 'Thất bại';
  if (paymentStatus === 'refunded') return 'Đã hoàn trả';
  return '-';
};

export const formatPaymentMethod = (paymentMethod: string) => {
  if (paymentMethod === 'cash') return 'Tiền mặt';
  if (paymentMethod === 'card') return 'Chuyển khoản';
  if (paymentMethod === 'e_wallet') return 'Ví';
  return '-';
};

export const formatDeliveryType = (deliveryType: string) => {
  if (deliveryType === 'self_pickup') return 'Tự lấy';
  if (deliveryType === 'table_delivery') return 'Giao tại bàn';
  return '-';
};

// Mở rộng type Order cho food order
interface FoodCourtTable {
  table_number?: string;
}
interface Order extends BaseOrder {
  order_number: string;
  created_at: string;
  updated_at: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  status: 'pending' | 'paid' | 'cancelled';
  total_amount: string;
  payment_status?: 'pending' | 'paid' | 'failed';
  payment_method: string;
  delivery_type?: string;
  food_court_table?: FoodCourtTable;
}

export function FoodOrderListPage() {
  const [filters, setFilters] = React.useState({ search: '', limit: 10 });
  const [page, setPage] = React.useState(1);
  const [limit] = React.useState(10);
  const navigate = useNavigate();

  // Gọi API lấy danh sách food order
  const { foodOrdersData, isLoadingFoodOrders, cancelFoodOrder } = useFoodOrders({
    ...filters,
    page,
    limit: filters.limit ?? 10,
  });

  // Huỷ đơn
  const handleCancelOrder = React.useCallback(
    async (order: Order) => {
      await cancelFoodOrder(order.id.toString());
    },
    [cancelFoodOrder],
  );

  // Xem chi tiết
  const handleView = React.useCallback((order: Order) => {
    navigate({ to: '/foodcourt-order/$orderId', params: { orderId: order.id } });
  }, []);

  // Khi filter thay đổi thì reset page về 1
  const handleFilterChange = React.useCallback((key: string, value: unknown) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  }, []);

  // Filter config cho TableFilters
  const filterConfig: FilterConfig[] = [
    {
      key: 'search',
      label: 'Tìm kiếm chung',
      type: 'search',
      placeholder: 'Tìm theo tên, SĐT, email khách hàng, mã đơn',
    },
    {
      key: 'table_id',
      label: 'Mã bàn',
      type: 'search',
      placeholder: 'Tìm mã bàn',
    },
    {
      key: 'status',
      label: 'Trạng thái đơn',
      type: 'select',
      options: [
        { value: 'pending', label: 'Chờ xử lý' },
        { value: 'confirmed', label: 'Đã xác nhận' },
        { value: 'preparing', label: 'Đang chuẩn bị' },
        { value: 'ready', label: 'Đã sẵn sàng' },
        { value: 'completed', label: 'Đã hoàn thành' },
        { value: 'cancelled', label: 'Đã huỷ' },
      ],
    },
    {
      key: 'payment_status',
      label: 'Trạng thái thanh toán',
      type: 'select',
      options: [
        { value: 'pending', label: 'Chờ thanh toán' },
        { value: 'paid', label: 'Đã thanh toán' },
        { value: 'failed', label: 'Thất bại' },
        { value: 'refunded', label: 'Đã hoàn trả' },
      ],
    },
    {
      key: 'payment_method',
      label: 'Phương thức TT',
      type: 'select',
      options: [
        { value: 'cash', label: 'Tiền mặt' },
        { value: 'card', label: 'Chuyển khoản' },
        { value: 'e_wallet', label: 'Ví' },
      ],
    },
    {
      key: 'delivery_type',
      label: 'Hình thức nhận',
      type: 'select',
      options: [
        { value: 'self_pickup', label: 'Tự lấy' },
        { value: 'table_delivery', label: 'Giao tại bàn' },
      ],
    },
  ];

  if (!foodOrdersData) return null;

  // Thêm hàm helper để lấy màu sắc cho từng trạng thái
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#FF7F37'; // Cam - Chờ xử lý
      case 'confirmed':
        return '#3B82F6'; // Xanh dương - Đã xác nhận
      case 'preparing':
        return '#F59E0B'; // Vàng - Đang chuẩn bị
      case 'ready':
        return '#8B5CF6'; // Tím - Đã sẵn sàng
      case 'completed':
        return '#10B672'; // Xanh lá - Đã hoàn thành
      case 'cancelled':
        return '#EF4444'; // Đỏ - Đã huỷ
      default:
        return '#6B7280'; // Xám - Mặc định
    }
  };

  const getPaymentStatusColor = (paymentStatus: string) => {
    switch (paymentStatus) {
      case 'pending':
        return '#FF7F37'; // Cam - Chờ thanh toán
      case 'paid':
        return '#3B82F6'; // Xanh dương - Đã thanh toán
      case 'failed':
        return '#EF4444'; // Đỏ - Thất bại
      case 'refunded':
        return '#10B672'; // Xanh lá - Đã hoàn trả
    }
  };

  // Định nghĩa columns cho DataTable
  const columns: ColumnDef<Record<string, unknown>>[] = [
    {
      accessorKey: 'order_number',
      header: 'Mã đơn',
      cell: (info) => info.getValue(),
      enableSorting: false,
    },

    {
      accessorKey: 'total_amount',
      header: 'Tổng tiền',
      cell: (info) => `${Number(info.getValue()).toLocaleString()}đ`,
      enableSorting: false,
    },
    {
      accessorKey: 'status',
      header: 'Trạng thái',
      cell: (info) => {
        const status = info.getValue() as string;
        const statusColor = getStatusColor(status);
        return (
          <div className="flex gap-1 items-center">
            <div className="size-1.5 rounded-full" style={{ backgroundColor: statusColor }}></div>
            <span style={{ color: statusColor }}>{formatStatus(status)}</span>
          </div>
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: 'payment_status',
      header: 'TT thanh toán',
      cell: (info) => {
        const paymentStatus = info.getValue() as string;
        const paymentStatusColor = getPaymentStatusColor(paymentStatus);
        return (
          <div className="flex gap-1 items-center">
            <div
              className="size-1.5 rounded-full"
              style={{ backgroundColor: paymentStatusColor }}
            ></div>
            <span style={{ color: paymentStatusColor }}>{formatPaymentStatus(paymentStatus)}</span>
          </div>
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: 'payment_method',
      header: 'PT thanh toán',
      cell: (info) => formatPaymentMethod(info.getValue() as string),
      enableSorting: false,
    },
    {
      accessorKey: 'delivery_type',
      header: 'Hình thức nhận',
      cell: (info) => formatDeliveryType(info.getValue() as string),
      enableSorting: false,
    },
    {
      accessorKey: 'food_court_table.table_number',
      header: 'Mã bàn',
      cell: (info) => {
        const order = info.row.original as unknown as Order;
        return order.food_court_table?.table_number || '-';
      },
      enableSorting: false,
    },
    {
      accessorKey: 'created_at',
      header: 'Ngày tạo',
      cell: (info) => `${formatDate(info.getValue() as string)}`,
      enableSorting: false,
    },
  ];

  // rowActions giống TicketOrderListPage
  const getRowActions = (row: Record<string, unknown>) => {
    const order = row as unknown as Order;
    const actions: TableAction<Record<string, unknown>>[] = [
      {
        label: '',
        tooltip: 'Xem chi tiết',
        icon: <Eye className="h-4 w-4" />,
        variant: 'outline' as const,
        onClick: () => handleView(order),
      },
    ];
    if ((order.status?.toLowerCase?.() ?? '') === 'pending') {
      actions.push({
        label: '',
        tooltip: 'Huỷ đơn',
        icon: <XCircle className="h-4 w-4" />,
        onClick: async () => {
          await handleCancelOrder(order);
        },
        confirmation: {
          title: 'Xác nhận huỷ đơn',
          description: `Bạn có chắc chắn muốn huỷ đơn #${order.order_number}?`,
          confirmText: 'Huỷ đơn',
          cancelText: 'Bỏ qua',
        },
      });
    }
    return actions;
  };

  return (
    <TablePageLayout>
      <TablePageHeader title="Quản lý food court" />
      <TableFilters
        filters={filterConfig}
        values={filters as Record<string, unknown>}
        onChange={handleFilterChange}
      />
      <DataTable
        columns={columns}
        data={foodOrdersData.orders as unknown as Record<string, unknown>[]}
        isLoading={isLoadingFoodOrders}
        enableSelection={false}
        rowActions={getRowActions}
        pagination={
          foodOrdersData && foodOrdersData.total > limit
            ? {
                current: page,
                total: foodOrdersData.total,
                pageSize: limit,
                onPageChange: setPage,
                showTotal: true,
              }
            : undefined
        }
      />
    </TablePageLayout>
  );
}
// Refactor: Sử dụng TablePageLayout, TablePageHeader, DataTable, TableFilters, TableAction đồng bộ TicketOrderListPage.
