// libs/axios.ts
import axios from "axios";

const axiosInstance = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL || "https://dev.api.gtech-ecom.gone.vn/",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.response.use(
  (res) => res,
  (err) => {
    // Handle lỗi chung
    console.error("API Error:", err.response?.data || err.message);
    return Promise.reject(err);
  }
);

export const axiosInstanceBus = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_BUS_URL ||
    "https://dev.benxe.gtech-ecom.gone.vn/",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add Authorization header to every request if access_token exists
axiosInstanceBus.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("access_token");
    if (accessToken) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Thêm interceptor để xử lý lỗi 401: xóa token và redirect về trang đăng nhập
axiosInstanceBus.interceptors.response.use(
  (response) => response,
  (error) => {
    // Nếu lỗi là 401 (Unauthorized)
    if (
      error.response &&
      error.response.status === 401 &&
      window.location.pathname !== "/"
    ) {
      // Xóa token và thông tin user khỏi localStorage
      localStorage.removeItem("access_token");
      localStorage.removeItem("employee_name");
      localStorage.removeItem("employee_email");
      localStorage.removeItem("employee_id");
      localStorage.removeItem("user_id");
      // Redirect về trang đăng nhập
      window.location.href = "/";
    }
    // Trả về lỗi cho các xử lý khác nếu cần
    return Promise.reject(error);
  }
);

export default axiosInstance;
