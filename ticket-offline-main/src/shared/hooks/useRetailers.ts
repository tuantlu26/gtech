import { useQuery } from "@tanstack/react-query";
import { getEmployeeRetailers } from "~/api/employees.api";

// Hook để lấy danh sách retailers được gán cho fleet của nhân viên
// Sử dụng useQuery để tự động cache và refetch khi cần
export const useRetailers = () => {
  return useQuery({
    queryKey: ["retailers"],
    queryFn: getEmployeeRetailers,
    staleTime: 5 * 60 * 1000, // Cache 5 phút
  });
};