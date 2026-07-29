import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateEmployeeProfile, Employee } from "~/api";

// Hook cập nhật thông tin profile nhân viên qua API PUT /api/v1/employees/profile
export const useUpdateEmployeeProfile = () => {
  const queryClient = useQueryClient();
  return useMutation<Employee, Error, Partial<Employee>>({
    mutationFn: updateEmployeeProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employee"] });
    },
  });
};
