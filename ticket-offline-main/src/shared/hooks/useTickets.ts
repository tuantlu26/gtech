import { useQuery } from "@tanstack/react-query";
import { getTickets, TicketFilter } from "~/api";

// Hook to fetch all tickets using react-query
// Sử dụng useQuery để lấy danh sách vé từ API, tự động cache và refetch khi cần
export const useTickets = (params: TicketFilter = {}) => {
  return useQuery({
    queryKey: ["tickets", params],
    queryFn: () => getTickets(params),
  });
};
