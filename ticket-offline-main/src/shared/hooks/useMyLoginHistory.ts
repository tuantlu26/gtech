import { useQuery } from "@tanstack/react-query";
import { getMyLoginHistory, LoginHistoryItem } from "~/api";

// Hook lấy lịch sử đăng nhập của user hiện tại
export const useMyLoginHistory = () => {
  return useQuery<LoginHistoryItem[], Error>({
    queryKey: ["my-login-history"],
    queryFn: getMyLoginHistory,
  });
};
