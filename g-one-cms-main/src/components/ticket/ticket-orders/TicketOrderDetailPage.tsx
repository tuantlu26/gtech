import { Card, CardHeader, CardTitle, CardContent } from '../../ui/card';
import { Button } from '../../ui/button';
import { Loader2, ArrowLeft, Mail, Phone, User2, Receipt } from 'lucide-react';
import { useParams } from '@tanstack/react-router';
import { useOrders } from '~/hooks/useOrders';
import { formatCurrencyVN } from '~/utils';
import { DataTable } from '~/components/common/table/DataTable';
import type { ColumnDef } from '@tanstack/react-table';
import ShowTicketQr from './ShowTicketQr';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from '~/components/ui/alert-dialog';
import React from 'react';
import { Order, BusOrderTicket } from '~/types/order';

export function TicketOrderDetailPage() {
  const { orderId } = useParams({ from: '/ticket-order/$orderId' });
  const { useOrderById, cancelOrder, isCancelling } = useOrders();
  const { data: orderRaw, isLoading, error } = useOrderById(orderId);
  const order = orderRaw as Order | undefined;
  const [openCancelModal, setOpenCancelModal] = React.useState(false);

  // Helper format status
  const formatStatus = (status: string) => {
    if (status === 'paid') return 'Đã thanh toán';
    if (status === 'pending') return 'Chờ xử lý';
    if (status === 'cancelled') return 'Đã huỷ';
    return status;
  };

  // Helper format payment status
  const formatPaymentStatus = (status: string) => {
    if (status === 'paid') return 'Đã thanh toán';
    if (status === 'pending') return 'Chờ thanh toán';
    if (status === 'failed') return 'Thanh toán thất bại';
    return status;
  };

  // Helper format payment method
  const formatPaymentMethod = (method: string) => {
    if (method === 'Cash') return 'Tiền mặt';
    if (method === 'Card') return 'Thẻ';
    if (method === 'QR') return 'QR Code';
    return method;
  };

  // Helper function để tính tổng số vé
  const getTotalTickets = () => {
    return order?.bus_order_details?.tickets?.length || 0;
  };

  // Helper function để lấy danh sách vé để hiển thị
  const getTicketsForDisplay = (): BusOrderTicket[] => {
    return order?.bus_order_details?.tickets || [];
  };

  if (isLoading) {
    return (
      <div className="flex w-full min-h-screen bg-gray-50 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  if (error || !order) {
    return (
      <div className="flex w-full min-h-screen bg-gray-50 items-center justify-center text-red-500">
        Không tìm thấy đơn hàng hoặc có lỗi xảy ra.
      </div>
    );
  }

  // Handle cancel order
  const handleCancelOrder = async () => {
    try {
      await cancelOrder(order.id);
      setOpenCancelModal(false);
    } catch (err) {
      console.error('Lỗi khi huỷ đơn:', err);
    }
  };

  return (
    <div className="flex-1 w-full bg-gray-50 min-h-screen">
      <div className="container mx-auto py-6 px-4 md:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" asChild>
              <a href="/ticket-order">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Quay lại
              </a>
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Chi tiết đơn đặt vé</h1>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Receipt className="h-5 w-5" />
                    Thông tin đơn hàng
                  </div>
                  {/* Nút Huỷ đơn nếu status = pending, dùng modal xác nhận */}
                  {order.status === 'pending' && (
                    <AlertDialog open={openCancelModal} onOpenChange={setOpenCancelModal}>
                      <AlertDialogTrigger asChild>
                        <Button className="text-white cursor-pointer" variant="destructive">
                          Huỷ đơn
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Xác nhận huỷ đơn</AlertDialogTitle>
                          <AlertDialogDescription>
                            Bạn có chắc chắn muốn huỷ đơn hàng này? Hành động này không thể hoàn
                            tác.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Hủy</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleCancelOrder}
                            disabled={isCancelling}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            {isCancelling ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Đang huỷ...
                              </>
                            ) : (
                              'Xác nhận huỷ'
                            )}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <User2 className="h-4 w-4" />
                      Tên khách hàng
                    </p>
                    <p className="font-medium">{order.customer_name}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Số điện thoại
                    </p>
                    <p className="font-medium">{order.customer_phone}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email
                    </p>
                    <p className="font-medium">{order.customer_email || '—'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Tổng tiền</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrencyVN(Number(order.total_amount))}
                    </p>
                  </div>
                </div>

                {/* Notes */}
                {order.notes && (
                  <div className="pt-4 border-t">
                    <p className="text-sm font-medium text-muted-foreground mb-1">Ghi chú</p>
                    <p className="text-sm">{order.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tickets Table Card */}
            <Card>
              <CardHeader>
                <CardTitle>Danh sách vé ({getTotalTickets()} vé)</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Sử dụng DataTable để hiển thị danh sách vé */}
                {(() => {
                  const rawTickets = getTicketsForDisplay();
                  const tickets = rawTickets.map(
                    (ticket) => ({ ...ticket }) as Record<string, unknown>,
                  );
                  const columns: ColumnDef<Record<string, unknown>>[] = [
                    {
                      header: 'STT',
                      cell: ({ row }) => row.index + 1,
                      size: 60,
                      enableSorting: false,
                    },
                    {
                      accessorKey: 'ticket_number',
                      header: 'Mã vé',
                      enableSorting: false,
                    },
                    {
                      accessorKey: 'ticket_number',
                      header: 'Xem QR vé',
                      cell: (info) => {
                        const ticket = info.row.original as unknown as BusOrderTicket;
                        return (
                          <ShowTicketQr
                            qrTicket={ticket.ticket_number}
                            ticketNumber={ticket.ticket_number}
                          />
                        );
                      },
                      enableSorting: false,
                    },
                    {
                      accessorKey: 'price',
                      header: 'Giá vé',
                      cell: ({ getValue }) => formatCurrencyVN(Number(getValue())),
                      enableSorting: false,
                    },
                    {
                      accessorKey: 'departure_date',
                      header: 'Ngày đi',
                      cell: ({ getValue }) => {
                        const date = getValue() as string;
                        return new Date(date).toLocaleDateString('vi-VN');
                      },
                      enableSorting: false,
                    },
                    {
                      accessorKey: 'ticket_type',
                      header: 'Loại vé',
                      cell: ({ getValue }) => {
                        const type = getValue() as string;
                        return type === 'One Way' ? 'Một chiều' : 'Khứ hồi';
                      },
                      enableSorting: false,
                    },
                    {
                      accessorKey: 'quantity',
                      header: 'Số lượng',
                      enableSorting: false,
                    },
                    {
                      accessorKey: 'status',
                      header: 'Trạng thái',
                      cell: ({ getValue }) => {
                        const status = getValue() as string;
                        return (
                          // <span
                          //   className={`inline-block rounded px-2 py-1 text-xs font-semibold ${
                          //     status === 'active'
                          //       ? 'bg-green-100 text-green-800'
                          //       : 'bg-gray-100 text-gray-800'
                          //   }`}
                          // >
                          //   {status === 'active' ? 'Hoạt động' : status}
                          // </span>
                          <div className="flex items-center gap-2">
                            <div
                              className={`size-1.5 rounded-full ${status === 'active' ? 'bg-green-500' : 'bg-gray-500'}`}
                            ></div>
                            <span
                              className={status === 'active' ? 'text-green-500' : 'text-gray-500'}
                            >
                              {status === 'active' ? 'Hoạt động' : status}
                            </span>
                          </div>
                        );
                      },
                      enableSorting: false,
                    },
                  ];

                  return (
                    <DataTable
                      columns={columns}
                      data={tickets}
                      emptyMessage="Không có vé nào trong đơn này."
                    />
                  );
                })()}
              </CardContent>
            </Card>

            {/* Status badges */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4 border-t">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Trạng thái đơn</p>
                {/* <span
                  className={`inline-block rounded px-3 py-1 text-sm font-semibold ${
                    order.status === 'paid'
                      ? 'bg-green-100 text-green-800'
                      : order.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                  }`}
                >
                  {formatStatus(order.status)}
                </span> */}
                <div className="flex items-center gap-2">
                  <div
                    className={`size-1.5 rounded-full ${
                      order.status === 'paid'
                        ? 'bg-green-500'
                        : order.status === 'pending'
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                    }`}
                  ></div>
                  <span
                    className={
                      order.status === 'paid'
                        ? 'text-green-500'
                        : order.status === 'pending'
                          ? 'text-yellow-500'
                          : 'text-red-500'
                    }
                  >
                    {formatStatus(order.status)}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">TT thanh toán</p>
                {/* <span
                  className={`inline-block rounded px-3 py-1 text-sm font-semibold ${
                    order.payment_status === 'paid'
                      ? 'bg-green-100 text-green-800'
                      : order.payment_status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                  }`}
                >
                  {formatPaymentStatus(order.payment_status || 'pending')}
                </span> */}
                <div className="flex items-center gap-2">
                  <div
                    className={`size-1.5 rounded-full ${
                      order.payment_status === 'paid'
                        ? 'bg-green-500'
                        : order.payment_status === 'pending'
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                    }`}
                  ></div>
                  <span
                    className={
                      order.payment_status === 'paid'
                        ? 'text-green-500'
                        : order.payment_status === 'pending'
                          ? 'text-yellow-500'
                          : 'text-red-500'
                    }
                  >
                    {formatPaymentStatus(order.payment_status || 'pending')}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">PT thanh toán</p>
                <span className="inline-block text-sm font-semibold text-blue-800">
                  {formatPaymentMethod(order.payment_method)}
                </span>
              </div>
            </div>
          </div>

          {/* Sidebar: Meta Info */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin đơn hàng</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Mã đơn:</span>
                  <span className="text-sm font-medium">{order.order_number}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Loại đơn:</span>
                  <span className="text-sm font-medium">
                    {order.type === 'bus' ? 'Vé xe bus' : 'Đơn khác'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Ngày tạo:</span>
                  <span className="text-sm font-medium">
                    {new Date(order.created_at).toLocaleString('vi-VN')}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Cập nhật gần nhất:</span>
                  <span className="text-sm font-medium">
                    {new Date(order.updated_at).toLocaleString('vi-VN')}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Số vé:</span>
                  <span className="text-sm font-medium">{getTotalTickets()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Tổng tiền:</span>
                  <span className="text-sm font-medium text-green-600">
                    {formatCurrencyVN(Number(order.total_amount))}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* External Order Info */}
            {order.raw_order_data?.external_order_id && (
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin đơn ngoài</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground whitespace-nowrap">
                      Mã đơn ngoài:
                    </span>
                    <span className="text-sm font-medium font-mono text-right">
                      {order.raw_order_data.external_order_id}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Hệ thống:</span>
                    <span className="text-sm font-medium">
                      {order.raw_order_data.external_response_data?.issued_by_system || '--'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Customer ID:</span>
                    <span className="text-sm font-medium font-mono">
                      {order.raw_order_data.customer_id}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
