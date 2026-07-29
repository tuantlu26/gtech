import { axiosInstance } from './axiosInstance';
import {
  UserListResponse,
  UserQueryParams,
  UserActivateResponse,
  UserDeactivateResponse,
  User,
} from '../types/user';

const BASE_PATH = '/api/v1/admin/users';

/**
 * User API functions for admin operations
 */
export const userApi = {
  /**
   * Get list of users with filtering and pagination
   */
  getUsers: async (params?: UserQueryParams): Promise<UserListResponse> => {
    const response = await axiosInstance.get<UserListResponse>(BASE_PATH, { params });
    return response.data;
  },

  /**
   * Get user by ID
   */
  getUserById: async (id: number): Promise<User> => {
    const response = await axiosInstance.get<User>(`${BASE_PATH}/${id}`);
    return response.data;
  },

  /**
   * Delete user (Super Admin only)
   */
  deleteUser: async (id: number): Promise<{ message: string }> => {
    const response = await axiosInstance.delete<{ message: string }>(`${BASE_PATH}/${id}`);
    return response.data;
  },

  /**
   * Activate user account
   */
  activateUser: async (id: number): Promise<UserActivateResponse> => {
    const response = await axiosInstance.post<UserActivateResponse>(`${BASE_PATH}/${id}/activate`);
    return response.data;
  },

  /**
   * Deactivate user account
   */
  deactivateUser: async (id: number): Promise<UserDeactivateResponse> => {
    const response = await axiosInstance.post<UserDeactivateResponse>(
      `${BASE_PATH}/${id}/deactivate`,
    );
    return response.data;
  },
};
