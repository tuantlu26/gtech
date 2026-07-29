import { axiosInstanceBus } from "~/shared/api/axiosInstance";
import { GET_TICKETS_API_ENDPOINT } from "~/shared/api/apiEndpoint";

export type TicketFilter = {
  search?: string;
  status?: string;
  payment?: string;
  date?: string;
  issued_by_employee_id?: string;
  sale_channel?: string;
  created_at_start?: string;
  created_at_end?: string;
  page?: number;
  limit?: number;
};

// GET /api/v1/tickets - Fetch all tickets
export const getTickets = async (params: TicketFilter = {}) => {
  const response = await axiosInstanceBus.get(GET_TICKETS_API_ENDPOINT, {
    params,
  });
  // Trả về object chứa tickets, page, total để component có thể sử dụng pagination
  return {
    tickets: response.data.tickets,
    page: response.data.page,
    totalPages: response.data.totalPages,
  };
};
