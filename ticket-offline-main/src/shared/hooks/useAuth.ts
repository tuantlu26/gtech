import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError, SigninRequest } from "../types/auth";
import { signin, clearAuthToken } from "~/api/auth/authApi";

// Query keys
export const authKeys = {
  all: ["auth"] as const,
  profile: () => [...authKeys.all, "profile"] as const,
  adminTest: () => [...authKeys.all, "admin-test"] as const,
};

// Signin mutation
export const useSignin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SigninRequest) => signin(data),
    onSuccess: (data) => {
      // Set auth token
      if (data) {
        // Store token in localStorage
        localStorage.setItem("access_token", data.accessToken);
        localStorage.setItem("employee_name", data.user.fullName as string);
        localStorage.setItem("employee_email", data.user.email as string);
        localStorage.setItem("employee_id", data.user.employeeId as string);
        localStorage.setItem("user_id", data.user.id as string);
      }
      // Invalidate auth queries
      queryClient.invalidateQueries({ queryKey: authKeys.all });
    },
    onError: (error: ApiError) => {
      console.error("Signin failed:", error);
    },
  });
};

// Logout function
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // Clear auth token
      clearAuthToken();
      // Remove token from localStorage
      localStorage.removeItem("access_token");
      localStorage.removeItem("employee_name");
      localStorage.removeItem("employee_email");
      localStorage.removeItem("employee_id");
      // Clear all queries
      queryClient.clear();
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
};
