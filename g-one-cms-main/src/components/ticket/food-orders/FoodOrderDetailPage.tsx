import { Card, CardHeader, CardTitle, CardContent } from '../../ui/card';
import { Button } from '../../ui/button';
import { Loader2, ArrowLeft, Mail, Phone, Calendar, User2, Receipt } from 'lucide-react';
import { useParams } from '@tanstack/react-router';
import { useFoodOrders } from '~/hooks/useFoodOrders';
import { FoodOrderItemsTable } from './FoodOrderItemsTable';
import {
  formatStatus,
  formatPaymentStatus,
  formatPaymentMethod,
  formatDeliveryType,
} from './FoodOrderListPage';
import type { Order as BaseOrder } from '~/types/order';
import { formatCurrencyVN } from '~/utils';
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

interface FoodCourtTable {
  table_number?: string;
}
interface FoodItem {
  id?: string;
  name?: string;
  quantity?: number;
  price?: number;
}
interface MerchantOrder {
  merchant_name?: string;
  food_items?: FoodItem[];
  // Thêm các trường khác nếu cần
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
  food_items?: FoodItem[];
  merchant_orders?: MerchantOrder[];
}

export function FoodOrderDetailPage() {
  const { orderId } = useParams({ from: '/foodcourt-order/$orderId' });
  const { useFoodOrderById, cancelFoodOrder, isCancellingFoodOrder, cancelFoodOrderError } =
    useFoodOrders();
  const { data: orderRaw, isLoading, error } = useFoodOrderById(orderId);
  const order = orderRaw as Order | undefined;
  const [openCancelModal, setOpenCancelModal] = React.useState(false);

  if (isLoading) {
    return (
      <div className="flex w-full min-h-screen bg-gray-50 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  if (error || !order) {
    return (
      <div className="flex min-h-screen bg-gray-50 items-center justify-center text-red-500">
        Không tìm thấy đơn hàng hoặc có lỗi xảy ra.
      </div>
    );
  }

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

  return (
    <div className="flex-1 w-full bg-gray-50 min-h-screen">
      <div className="container mx-auto py-6 px-4 md:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" asChild>
              <a href="/foodcourt-order">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Quay lại
              </a>
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Chi tiết đơn food court</h1>
              <p className="text-muted-foreground">
                Mã đơn: {order.order_number} • Tạo lúc:{' '}
                {new Date(order.created_at).toLocaleString('vi-VN')}
              </p>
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
                  {/* Hiển thị nút Huỷ đơn nếu status là Pending, dùng modal xác nhận */}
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
                            Bạn có chắc chắn muốn huỷ đơn <b>#{order.order_number}</b> không? Hành
                            động này không thể hoàn tác.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Đóng</AlertDialogCancel>
                          <AlertDialogAction
                            disabled={isCancellingFoodOrder}
                            onClick={async () => {
                              await new Promise<void>((resolve, reject) => {
                                cancelFoodOrder(order.id.toString(), {
                                  onSuccess: () => {
                                    setOpenCancelModal(false);
                                    resolve();
                                  },
                                  onError: () => {
                                    // Có thể show toast lỗi ở đây nếu muốn
                                    reject();
                                  },
                                });
                              });
                            }}
                          >
                            {isCancellingFoodOrder ? 'Đang huỷ...' : 'Huỷ đơn'}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                        {cancelFoodOrderError && (
                          <div className="text-red-500 text-sm mt-2">
                            {String(cancelFoodOrderError.message || 'Có lỗi xảy ra khi huỷ đơn.')}
                          </div>
                        )}
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <User2 className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Khách hàng</p>
                    <p className="text-sm text-muted-foreground">{order.customer_name || '--'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Số điện thoại</p>
                    <p className="text-sm text-muted-foreground">{order.customer_phone || '--'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">{order.customer_email || '--'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Ngày tạo</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(order.created_at).toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Cập nhật gần nhất</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(order.updated_at).toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Status & Amount Card */}
            <Card>
              <CardHeader>
                <CardTitle>Trạng thái & Tổng tiền</CardTitle>
              </CardHeader>
              <CardContent className="grid md:grid-cols-3 grid-cols-1 gap-6">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Trạng thái</p>
                  <div className="flex gap-1 items-center">
                    <div
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: getStatusColor(order.status) }}
                    ></div>
                    <span className="text-sm" style={{ color: getStatusColor(order.status) }}>
                      {formatStatus(order.status)}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Tổng tiền</p>
                  <span className="inline-block font-semibold text-sm text-green-800">
                    {formatCurrencyVN(order.total_amount)}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">TT thanh toán</p>
                  <div className="flex gap-1 items-center">
                    <div
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: getPaymentStatusColor(order.payment_status ?? '') }}
                    ></div>
                    <span
                      className="text-sm"
                      style={{ color: getPaymentStatusColor(order.payment_status ?? '') }}
                    >
                      {formatPaymentStatus(order.payment_status ?? '')}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">PT thanh toán</p>
                  <span className="inline-block font-semibold text-sm text-purple-800">
                    {formatPaymentMethod(order.payment_method)}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Hình thức nhận</p>
                  <span className="inline-block text-sm font-semibold text-pink-800">
                    {formatDeliveryType(order.delivery_type ?? '')}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Mã bàn</p>
                  <span className="inline-block text-sm font-semibold text-gray-800">
                    {order.food_court_table?.table_number || '--'}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Food Items Table Card (flatten all merchant_orders) */}
            <FoodOrderItemsTable merchantOrders={order.merchant_orders} />
          </div>

          {/* Sidebar: Meta Info */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Lịch sử cập nhật</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Mã đơn:</span>
                  <span className="text-sm font-medium">{order.order_number}</span>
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
                {/* Có thể bổ sung thêm các trường meta khác nếu cần */}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
// UI hiện đại, chia layout giống TicketOrderDetailPage, dùng Card, grid, section rõ ràng, dễ đọc, dễ mở rộng.
