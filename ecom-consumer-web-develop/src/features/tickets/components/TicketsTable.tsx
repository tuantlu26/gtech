import React, { useState, useCallback, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/table";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import type { Order, ExternalTicketDetail } from "@/api/orders";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { formatPrice } from "@/shared/utils/formatPrice";
import { XMarkIcon, ArrowPathIcon, EyeIcon } from "@heroicons/react/24/outline";
import { Button } from "@/shared/components/button";
import {
  PaymentSuccessDesktopTicketCard,
  PaymentSuccessMobileTicketCard,
} from "@/routes/payment-success";
import { MobileTicketCard as CustomMobileTicketCard } from "./MobileTicketCard";
import { DatePicker } from "@/shared/components/date-picker/DatePicker";
import { CodeIcon } from "@/shared";
import {
  adaptOrderDetailToCreateOrder,
  downloadAllTicketImages,
} from "@/shared/utils/ticket-html.utils";
import { useDebounce } from "@/shared/hooks/useDebounce";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/shared";

interface TicketsTableProps {
  orders: Order[];
  isLoading: boolean;
  showPagination?: boolean;
  onFilterChange?: (filters: {
    ticket_number?: string;
    status?: string;
    departure_date?: string;
  }) => void;
  totalPages?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
}

interface TicketsListModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tickets: ExternalTicketDetail[];
  orderData: Order;
  onDownloadTicket: (
    ticket: ExternalTicketDetail,
    isReturnTicket: boolean
  ) => void;
  handleDownloadAllTickets: () => Promise<void>;
  isDownloading: boolean;
}
// pending, paid, failed, refunded
const paymentStatusOptions = [
  { value: "pending", label: "Chờ xử lý", color: "text-[#FF7F37]" },
  // { value: "refunded", label: "Đã hoàn trả", color: "text-[#5C5C5C]" },
  { value: "failed", label: "Đã hủy", color: "text-[#FF4545]" },
  { value: "paid", label: "Đã thanh toán", color: "text-[#2D5BFF]" },
];

const TicketsListModalCustom: React.FC<TicketsListModalProps> = ({
  open,
  onOpenChange,
  tickets,
  orderData,
  onDownloadTicket,
  handleDownloadAllTickets,
  isDownloading,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={() => {
          if (isDownloading) return;
          onOpenChange(false);
        }}
      />
      {/* Modal content */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-screen-2xl w-[90vw] p-8 flex flex-col gap-6 max-h-[90vh] overflow-y-auto animate-fade-in">
        {/* Close button */}
        <button
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 focus:outline-none"
          onClick={() => {
            if (isDownloading) return;
            onOpenChange(false);
          }}
        >
          <XMarkIcon className="w-6 h-6 text-gray-500" />
        </button>
        <div className="flex flex-col md:flex-row mb-2 gap-8">
          <h2 className="text-2xl font-bold">Danh sách vé</h2>
          <div className="flex items-center gap-2">
            <Button
              variant="default"
              className="bg-[#2D5BFF] text-white"
              onClick={handleDownloadAllTickets}
              disabled={isDownloading}
            >
              {isDownloading ? (
                <ArrowPathIcon className="w-5 h-5 animate-spin" />
              ) : (
                "Tải về toàn bộ vé"
              )}
            </Button>
          </div>
        </div>
        <div className="flex flex-col gap-4 w-full">
          {tickets.map((ticket) => (
            <React.Fragment key={ticket.id}>
              <div className="hidden md:block">
                <PaymentSuccessDesktopTicketCard
                  ticket={ticket as any}
                  orderData={orderData as any}
                  isReturn={false}
                  onDownloadTicket={onDownloadTicket as any}
                />
              </div>
              <div className="block md:hidden">
                <PaymentSuccessMobileTicketCard
                  ticket={ticket as any}
                  orderData={orderData as any}
                  isReturn={false}
                  onDownloadTicket={onDownloadTicket as any}
                />
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export const TicketsTable = ({
  orders,
  isLoading,
  showPagination = true,
  onFilterChange,
  totalPages = 1,
  currentPage = 1,
  onPageChange,
}: TicketsTableProps) => {
  const [ticketNumber, setTicketNumber] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [departureDate, setDepartureDate] = useState<Date | undefined>();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // Debounce ticket number search
  const debouncedTicketNumber = useDebounce(ticketNumber.trim(), 500);

  // Handle filter changes
  useEffect(() => {
    const filters: {
      ticket_number?: string;
      payment_status?: string;
      departure_date?: string;
    } = {};

    if (debouncedTicketNumber) {
      filters.ticket_number = debouncedTicketNumber;
    }
    if (paymentStatus) {
      filters.payment_status = paymentStatus;
    }

    if (departureDate) {
      filters.departure_date = format(departureDate, "yyyy-MM-dd");
    }

    onFilterChange?.(filters);
  }, [debouncedTicketNumber, paymentStatus, departureDate, onFilterChange]);

  // Reset filters
  const handleResetFilters = useCallback(() => {
    setTicketNumber("");
    setPaymentStatus("");
    setDepartureDate(undefined);
    onFilterChange?.({});
  }, [onFilterChange]);

  // Dummy download handler, replace with actual logic if needed
  const handleDownloadTicket = useCallback(() => {
    // Implement download logic or pass from parent
  }, []);

  // Handle clear date filter
  const handleClearDate = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setDepartureDate(undefined);
  }, []);

  const handleDownloadAllTickets = useCallback(async () => {
    if (!selectedOrder) return;

    setIsDownloading(true);
    try {
      // Convert new structure to old structure for download functions
      const adaptedOrderData = adaptOrderDetailToCreateOrder(
        selectedOrder as any
      );
      await downloadAllTicketImages(adaptedOrderData);
    } catch (error) {
      console.error("Error downloading tickets:", error);
      alert("Có lỗi xảy ra khi tải vé. Vui lòng thử lại.");
    } finally {
      setIsDownloading(false);
    }
  }, [selectedOrder]);

  return (
    <TooltipProvider delayDuration={0} skipDelayDuration={300}>
      <div>
        {/* Filter UI */}
        <div className="bg-white rounded-xl p-4 md:pt-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            {/* Search */}
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mã vé
              </label>
              <div className="flex h-11 w-full overflow-hidden rounded-lg border border-gray-200 bg-white transition-all focus-within:bg-gray-50 focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-opacity-50 focus-within:border-blue-300">
                <div className="flex w-full">
                  <div className="bg-[#EDEDED] p-[17px]">
                    <CodeIcon />
                  </div>
                  <input
                    type="text"
                    placeholder="Nhập mã vé..."
                    value={ticketNumber}
                    onChange={(e) => setTicketNumber(e.target.value)}
                    className="flex-1 px-3 text-sm bg-[#F8F8F8] text-gray-700 placeholder-gray-400 focus:outline-none focus:placeholder-gray-500 transition-all focus:bg-gray-50"
                  />
                </div>
              </div>
            </div>

            {/* Date */}
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ngày khởi hành
              </label>
              <div className="relative">
                <DatePicker
                  value={departureDate}
                  onChange={setDepartureDate}
                  placeholder="Chọn ngày..."
                  containerClassName="h-[44px] rounded-lg border border-gray-200"
                  classNameIcon="p-[14px]"
                />
                {departureDate && (
                  <button
                    type="button"
                    onClick={handleClearDate}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-200 transition-colors"
                    title="Xóa ngày"
                  >
                    <XMarkIcon className="w-4 h-4 text-gray-500" />
                  </button>
                )}
              </div>
            </div>

            {/* Status */}
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trạng thái
              </label>
              <div className="flex h-11 w-full overflow-hidden rounded-lg border border-gray-200 bg-[#F8F8F8] transition-all focus-within:bg-gray-50 pt-1">
                <Select value={paymentStatus} onValueChange={setPaymentStatus}>
                  <SelectTrigger className="flex-1 border-0 bg-transparent shadow-none focus:ring-0 focus:ring-offset-0 text-gray-700 items-center">
                    <SelectValue
                      placeholder="Chọn trạng thái"
                      className="text-gray-400"
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {/* <SelectItem value="">Tất cả trạng thái</SelectItem> */}
                      {paymentStatusOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <span className={cn("text-sm", option.color)}>
                            {option.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Reset Filters Button */}
            <div className="md:col-span-3">
              <Button
                variant="outline"
                className="w-full h-11 font-medium flex items-center justify-center gap-2"
                onClick={handleResetFilters}
              >
                <ArrowPathIcon className="w-4 h-4" />
                Đặt lại bộ lọc
              </Button>
            </div>
          </div>
        </div>
        {/* Table for desktop, Cards for mobile */}
        <div className="hidden md:block overflow-x-auto">
          <Table className="min-w-full">
            <TableHeader>
              <TableRow className="border-b border-gray-200">
                <TableHead className="py-4 px-6 text-ld font-semibold text-gray-600 min-w-[120px] whitespace-nowrap">
                  Mã đơn hàng
                </TableHead>
                <TableHead className="py-4 px-6 text-ld font-semibold text-gray-600 min-w-[180px]">
                  Tuyến đường
                </TableHead>
                <TableHead className="py-4 px-6 text-ld font-semibold text-gray-600 min-w-[150px] whitespace-nowrap">
                  Ngày khởi hành
                </TableHead>
                <TableHead className="py-4 px-6 text-ld font-semibold text-gray-600 min-w-[80px] whitespace-nowrap">
                  Số vé
                </TableHead>
                <TableHead className="py-4 px-6 text-ld font-semibold text-gray-600 min-w-[120px] whitespace-nowrap">
                  Tổng tiền
                </TableHead>
                <TableHead className="py-4 px-6 text-ld font-semibold text-gray-600 min-w-[120px] whitespace-nowrap">
                  Trạng thái
                </TableHead>

                <TableHead className="py-4 px-6 text-ld font-semibold text-gray-600 min-w-[40px] whitespace-nowrap"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-8 text-gray-500"
                  >
                    Không có dữ liệu
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => {
                  // Use external_response_data.tickets for detailed ticket information
                  const detailedTicket =
                    order.external_response_data?.tickets?.[0];
                  const basicTicket = order.tickets[0];
                  const ticket = detailedTicket || basicTicket;
                  return (
                    <TableRow
                      key={order.id}
                      className="hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                    >
                      <TableCell className="py-4 px-6 min-w-[120px] whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              className="font-bold text-[#2D5BFF] hover:underline focus:outline-none"
                              type="button"
                            >
                              {order?.order_number || "-"}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent
                            side="bottom"
                            align="start"
                            className="max-w-xs"
                          >
                            <div className="text-sm">
                              {order.external_response_data?.tickets &&
                              order.external_response_data.tickets.length >
                                0 ? (
                                <>
                                  <div className="font-semibold mb-2">
                                    Danh sách vé:
                                  </div>
                                  <div className="space-y-1">
                                    {order.external_response_data.tickets.map(
                                      (ticket, index) => (
                                        <div
                                          key={ticket.id || index}
                                          className="text-xs"
                                        >
                                          {ticket.ticket_number ||
                                            `Vé ${index + 1}`}
                                        </div>
                                      )
                                    )}
                                  </div>
                                </>
                              ) : (
                                <div>Không có thông tin vé</div>
                              )}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                        {ticketNumber &&
                          order.external_response_data?.tickets?.some(
                            (ticket) =>
                              ticket.ticket_number
                                ?.toLowerCase()
                                .includes(ticketNumber.toLowerCase().trim())
                          ) && (
                            <div className="text-sm text-gray-500 mt-1 max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap">
                              {order.external_response_data.tickets
                                .filter((ticket) =>
                                  ticket.ticket_number
                                    ?.toLowerCase()
                                    .includes(ticketNumber.toLowerCase())
                                )
                                .map((ticket) => ticket.ticket_number)
                                .join(", ")}
                            </div>
                          )}
                      </TableCell>
                      <TableCell className="py-4 px-6 text-gray-600 min-w-[180px]">
                        <span className="line-clamp-1">
                          {order?.departure_place && order?.arrival_place ? (
                            <>
                              {order.departure_place.name} -{" "}
                              {order.arrival_place.name}
                            </>
                          ) : detailedTicket?.bus_schedule?.departure_place
                              ?.name &&
                            detailedTicket?.dropoff?.arrival_place?.name ? (
                            `${detailedTicket.bus_schedule.departure_place.name} - ${detailedTicket.dropoff.arrival_place.name}`
                          ) : (
                            "Thông tin tuyến đường không khả dụng"
                          )}
                        </span>
                      </TableCell>
                      <TableCell className="py-4 px-6 text-gray-600 min-w-[150px] whitespace-nowrap">
                        {ticket
                          ? (() => {
                              const dateStr = `${ticket.departure_date}T${ticket.departure_time}`;
                              const dateObj = new Date(dateStr);
                              return isNaN(dateObj.getTime())
                                ? "-"
                                : format(dateObj, "dd/MM/yyyy HH:mm", {
                                    locale: vi,
                                  });
                            })()
                          : "-"}
                      </TableCell>
                      <TableCell className="py-4 px-6 text-gray-600 min-w-[80px] whitespace-nowrap text-center">
                        <button
                          className="font-bold text-[#2D5BFF] hover:underline focus:outline-none"
                          onClick={() => {
                            if (order.external_response_data?.tickets) {
                              setSelectedOrder(order);
                              setModalOpen(true);
                            } else {
                              // Show a simple alert if detailed ticket data is not available
                              alert(
                                "Chi tiết vé không khả dụng. Vui lòng liên hệ hỗ trợ."
                              );
                            }
                          }}
                          type="button"
                        >
                          {order?.external_response_data?.tickets.length}
                        </button>
                      </TableCell>
                      <TableCell className="py-4 px-6 font-medium text-gray-900 min-w-[120px] whitespace-nowrap">
                        {formatPrice(Number(order.total_amount))}
                      </TableCell>
                      <TableCell className="py-4 px-6 min-w-[120px] whitespace-nowrap">
                        <OrderStatusBadge
                          status={
                            (order.status === "failed"
                              ? order.status
                              : order.payment_status) as any
                          }
                        />
                      </TableCell>
                      <TableCell className="py-4 px-6 min-w-[40px] whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              disabled={
                                order.status === "failed" ||
                                order.status === "cancelled" ||
                                order.payment_status === "failed"
                              }
                              onClick={() => {
                                if (order.external_response_data?.tickets) {
                                  setSelectedOrder(order);
                                  setModalOpen(true);
                                } else {
                                  alert(
                                    "Chi tiết vé không khả dụng. Vui lòng liên hệ hỗ trợ."
                                  );
                                }
                              }}
                              className={cn(
                                " font-bold flex items-center justify-center bg-white border border-gray-200 rounded-lg p-2 hover:bg-[#2D5BFF] text-[#2D5BFF] hover:text-white",
                                order.status === "failed" ||
                                  (order.status === "cancelled" && "opacity-50")
                              )}
                            >
                              <EyeIcon className="w-5 h-5 " />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Xem chi tiết</p>
                          </TooltipContent>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
          {/* Pagination for desktop */}
          {showPagination && totalPages > 1 && (
            <div className="flex justify-end gap-2 p-4 border-t border-gray-100">
              <button
                className="px-4 py-2 text-sm font-medium text-gray-600 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-white"
                disabled={currentPage === 1}
                onClick={() => onPageChange?.(currentPage - 1)}
              >
                Trước
              </button>
              <span className="px-3 py-2 text-sm text-gray-600">
                Trang {currentPage} / {totalPages}
              </span>
              <button
                className="px-4 py-2 text-sm font-medium text-gray-600 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-white"
                disabled={currentPage === totalPages}
                onClick={() => onPageChange?.(currentPage + 1)}
              >
                Sau
              </button>
            </div>
          )}
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Không có dữ liệu
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {orders.map((order) => (
                <CustomMobileTicketCard
                  key={order.id}
                  order={order}
                  onTicketClick={(order) => {
                    setSelectedOrder(order);
                    setModalOpen(true);
                  }}
                />
              ))}
            </div>
          )}
          {/* Pagination for mobile */}
          {showPagination && totalPages > 1 && (
            <div className="flex justify-center gap-2 p-4">
              <button
                className="px-4 py-2 text-sm font-medium text-gray-600 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-white"
                disabled={currentPage === 1}
                onClick={() => onPageChange?.(currentPage - 1)}
              >
                Trước
              </button>
              <span className="px-3 py-2 text-sm text-gray-600">
                Trang {currentPage} / {totalPages}
              </span>
              <button
                className="px-4 py-2 text-sm font-medium text-gray-600 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-white"
                disabled={currentPage === totalPages}
                onClick={() => onPageChange?.(currentPage + 1)}
              >
                Sau
              </button>
            </div>
          )}
        </div>

        {/* Ticket List Modal */}
        {selectedOrder && selectedOrder.external_response_data?.tickets && (
          <TicketsListModalCustom
            open={modalOpen}
            onOpenChange={(open) => {
              setModalOpen(open);
              if (!open) setSelectedOrder(null);
            }}
            handleDownloadAllTickets={handleDownloadAllTickets}
            isDownloading={isDownloading}
            tickets={selectedOrder.external_response_data.tickets}
            orderData={selectedOrder}
            onDownloadTicket={handleDownloadTicket}
          />
        )}
      </div>
    </TooltipProvider>
  );
};
