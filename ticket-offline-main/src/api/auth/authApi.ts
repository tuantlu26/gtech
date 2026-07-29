import { AUTH_SIGNIN_API_ENDPOINT } from "~/shared/api";
import { axiosInstanceBus } from "~/shared/api/axiosInstance";
import { SigninRequest, SigninResponse } from "~/shared/types/auth";

// Sign in with password
export const signin = async (data: SigninRequest): Promise<SigninResponse> => {
  const response = await axiosInstanceBus.post(AUTH_SIGNIN_API_ENDPOINT, data);
  return response.data;
};

export const setAuthToken = (token: string) => {
  axiosInstanceBus.defaults.headers.common["Authorization"] = `Bearer ${token}`;
};

export const clearAuthToken = () => {
  delete axiosInstanceBus.defaults.headers.common["Authorization"];
};
