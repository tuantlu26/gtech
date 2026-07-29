import { useQuery } from "@tanstack/react-query";
import { getOrderStatistics } from "~/api/orders/orders.api";

// Hook lấy thống kê đơn hàng từ API /api/v1/orders/statistics
// Sử dụng react-query để tự động cache và quản lý trạng thái loading/error
export const useOrderStatistics = (params?: {
  search?: string;
  start_date?: string;
  end_date?: string;
  employee_id?: string;
  ticket_issuer_id?: string;
  sale_channel?: "counter" | "online";
}) => {
  return useQuery({
    queryKey: ["order-statistics", params],
    queryFn: () => getOrderStatistics(params),
  });
};
