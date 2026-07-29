import { axiosInstance } from './axiosInstance';
import { AdminProfile } from '../types/admin';

/**
 * Admin API functions for profile operations
 */
export const adminApi = {
  /**
   * Get current admin profile
   */
  getProfile: async (): Promise<AdminProfile> => {
    const response = await axiosInstance.get<AdminProfile>('/api/v1/auth/admin/profile');
    return response.data;
  },
};
