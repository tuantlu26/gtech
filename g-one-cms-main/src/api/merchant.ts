// API functions for merchant management
import { axiosInstance } from './axiosInstance';
import {
  Merchant,
  CreateMerchantRequest,
  UpdateMerchantRequest,
  MerchantsListResponse,
  MerchantQueryParams,
} from '../types/merchant';

const BASE_URL = '/api/v1/admin/merchants';

// Get all merchants with pagination and filtering
export const getAllMerchants = async (
  params?: MerchantQueryParams,
): Promise<MerchantsListResponse> => {
  const response = await axiosInstance.get<MerchantsListResponse>(BASE_URL, { params });
  return response.data;
};

// Get merchant by ID
export const getMerchantById = async (id: string): Promise<Merchant> => {
  const response = await axiosInstance.get<Merchant>(`${BASE_URL}/${id}`);
  return response.data;
};

// Create new merchant
export const createMerchant = async (data: CreateMerchantRequest): Promise<Merchant> => {
  const response = await axiosInstance.post<Merchant>(BASE_URL, data);
  return response.data;
};

// Update merchant
export const updateMerchant = async (
  id: string,
  data: UpdateMerchantRequest,
): Promise<Merchant> => {
  const response = await axiosInstance.put<Merchant>(`${BASE_URL}/${id}`, data);
  return response.data;
};

// Delete merchant
export const deleteMerchant = async (id: string): Promise<void> => {
  await axiosInstance.delete(`${BASE_URL}/${id}`);
};

// Activate merchant
export const activateMerchant = async (id: string): Promise<void> => {
  await axiosInstance.patch(`${BASE_URL}/${id}/activate`);
};

// Deactivate merchant
export const deactivateMerchant = async (id: string): Promise<void> => {
  await axiosInstance.patch(`${BASE_URL}/${id}/deactivate`);
};

// Image upload response interface
export interface ImageUploadResponse {
  id: string;
  originalName: string;
  sizes: {
    thumbnail: string;
    small: string;
    medium: string;
    large: string;
    original: string;
  };
  uploadedAt: string;
}

// Upload merchant cover image
export const uploadMerchantCoverImage = async (
  id: string,
  file: File,
  generateWebP: boolean = true,
): Promise<ImageUploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('generateWebP', generateWebP.toString());

  const response = await axiosInstance.post<ImageUploadResponse>(
    `${BASE_URL}/${id}/cover-image`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );
  return response.data;
};

// Delete merchant cover image
export const deleteMerchantCoverImage = async (id: string): Promise<void> => {
  await axiosInstance.delete(`${BASE_URL}/${id}/cover-image`);
};

// Upload merchant logo image
export const uploadMerchantLogoImage = async (
  id: string,
  file: File,
  generateWebP: boolean = true,
): Promise<ImageUploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('generateWebP', generateWebP.toString());

  const response = await axiosInstance.post<ImageUploadResponse>(
    `${BASE_URL}/${id}/logo-image`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );
  return response.data;
};

// Delete merchant logo image
export const deleteMerchantLogoImage = async (id: string): Promise<void> => {
  await axiosInstance.delete(`${BASE_URL}/${id}/logo-image`);
};
