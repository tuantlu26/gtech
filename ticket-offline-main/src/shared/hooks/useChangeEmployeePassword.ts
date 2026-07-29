import { useMutation } from "@tanstack/react-query";
import { changeEmployeePassword, ChangePasswordPayload } from "~/api";

// Hook đổi mật khẩu nhân viên qua API PUT /api/v1/employees/change-password
export const useChangeEmployeePassword = () => {
  return useMutation<any, Error, ChangePasswordPayload>({
    mutationFn: changeEmployeePassword,
  });
};
