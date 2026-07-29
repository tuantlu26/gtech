import { useQuery } from "@tanstack/react-query";
import { getEmployeeById, Employee } from "~/api";
import { getEmployeeBankTransfers } from "~/api/employees.api";

// Hook lấy thông tin nhân viên theo id, tự động cache và refetch khi id thay đổi
export const useEmployee = (id: string) => {
  return useQuery<Employee, Error>({
    queryKey: ["employee", id],
    queryFn: () => getEmployeeById(id),
    enabled: !!id, // chỉ gọi khi có id
  });
};

// Hook lấy danh sách bank transfers của fleet-assignments cho employee hiện tại
export const useEmployeeBankTransfers = () => {
  return useQuery<any[], Error>({
    queryKey: ["employee-bank-transfers"],
    queryFn: getEmployeeBankTransfers,
  });
};
