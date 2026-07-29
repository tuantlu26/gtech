import {
  GET_EMPLOYEE_API_ENDPOINT,
  GET_EMPLOYEE_BANK_TRANSFERS_API_ENDPOINT,
  GET_EMPLOYEE_RETAILERS_API_ENDPOINT,
} from "~/shared/api/apiEndpoint";
import { axiosInstanceBus } from "~/shared/api/axiosInstance";

export type Employee = {
  id: string;
  name: string;
  email: string;
  // Thêm các trường khác nếu cần
  [key: string]: any;
};

export type Retailer = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  created_at: string;
  updated_at: string;
};

export const getEmployeeById = async (id: string): Promise<Employee> => {
  const response = await axiosInstanceBus.get(
    `${GET_EMPLOYEE_API_ENDPOINT}/${id}`
  );
  return response.data;
};

export const updateEmployeeProfile = async (
  payload: Partial<Employee>
): Promise<Employee> => {
  const response = await axiosInstanceBus.put(
    `${GET_EMPLOYEE_API_ENDPOINT}/profile`,
    payload
  );
  return response.data;
};

export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

export const changeEmployeePassword = async (
  payload: ChangePasswordPayload
): Promise<any> => {
  const response = await axiosInstanceBus.put(
    `/api/v1/employees/change-password`,
    payload
  );
  return response.data;
};

export const getEmployeeBankTransfers = async (): Promise<any[]> => {
  const response = await axiosInstanceBus.get(
    GET_EMPLOYEE_BANK_TRANSFERS_API_ENDPOINT
  );
  return response.data;
};

// Lấy danh sách retailers được gán cho fleet của nhân viên
export const getEmployeeRetailers = async (): Promise<Retailer[]> => {
  const response = await axiosInstanceBus.get(
    GET_EMPLOYEE_RETAILERS_API_ENDPOINT
  );
  return response.data;
};
