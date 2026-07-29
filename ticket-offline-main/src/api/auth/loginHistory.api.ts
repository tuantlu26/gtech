import { axiosInstanceBus } from "~/shared/api/axiosInstance";

export type LoginHistoryItem = {
  device: string;
  time: string;
  // Thêm các trường khác nếu cần
  [key: string]: any;
};

export const getMyLoginHistory = async (): Promise<LoginHistoryItem[]> => {
  const response = await axiosInstanceBus.get(
    "/api/v1/auth/login-history/my-history"
  );
  return response.data.data;
};
