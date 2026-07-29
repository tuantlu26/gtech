import { useGetAllOrders } from "@/shared/hooks/useOrders";
import { TicketsTable } from "../components/TicketsTable";
import React, { useState, useCallback } from "react";
import { useAuthState } from "@/shared/hooks/useAuth";

const MyTicketsPanel: React.FC = () => {
  const { profile } = useAuthState();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<{
    ticket_number?: string;
    departure_date?: string;
    payment_status?: string;
  }>({});

  const { data, isLoading } = useGetAllOrders({
    customer_phone: profile?.phone_number,
    page,
    limit: 10,
    ...filters,
  });

  const handleFilterChange = useCallback((newFilters: typeof filters) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page when filters change
  }, []);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  return (
    <div className="bg-white rounded-xl w-full max-w-full sm:max-w-2xl md:max-w-5xl mx-auto">
      <h1 className="text-[16px] text-center sm:text-start font-bold text-gray-900 border-b border-gray-200 pb-2">
        Theo dõi và quản lý quá trình lịch sử mua vé của bạn
      </h1>
      <div className="overflow-x-auto">
        <TicketsTable
          orders={data?.orders || []}
          isLoading={isLoading}
          onFilterChange={handleFilterChange}
          totalPages={data?.totalPages || 1}
          currentPage={page}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
};
export { MyTicketsPanel };
