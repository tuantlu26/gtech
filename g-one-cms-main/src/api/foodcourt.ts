// API functions for foodcourt table management
import { axiosInstance } from './axiosInstance';
import {
  FoodCourtTable,
  CreateTableRequest,
  UpdateTableRequest,
  TablesListResponse,
  TableStatistics,
  TableQueryParams,
  ApiResponse,
} from '../types/foodcourt';

const BASE_URL = '/api/v1/admin/food-court/tables';

// Get all tables with pagination and filtering
export const getAllTables = async (params?: TableQueryParams): Promise<TablesListResponse> => {
  const response = await axiosInstance.get(BASE_URL, { params });
  const tables = Array.isArray(response.data.tables) ? response.data.tables : [];
  // Fallback nếu API không trả về total/pages
  const total = typeof response.data.total === 'number' ? response.data.total : tables.length;
  const limit = params?.limit || 10;
  const page = params?.page || 1;
  const pages =
    typeof response.data.pages === 'number' ? response.data.pages : Math.ceil(total / limit);

  return {
    tables,
    total,
    page,
    limit,
    pages,
  };
};

// Get table by ID
export const getTableById = async (id: string): Promise<FoodCourtTable> => {
  const response = await axiosInstance.get<FoodCourtTable>(`${BASE_URL}/${id}`);
  return response.data;
};

// Create new table
export const createTable = async (data: CreateTableRequest): Promise<FoodCourtTable> => {
  const response = await axiosInstance.post<FoodCourtTable>(BASE_URL, data);
  return response.data;
};

// Update existing table
export const updateTable = async (
  id: string,
  data: UpdateTableRequest,
): Promise<FoodCourtTable> => {
  const response = await axiosInstance.put<FoodCourtTable>(`${BASE_URL}/${id}`, data);
  return response.data;
};

// Delete table
export const deleteTable = async (id: string): Promise<ApiResponse> => {
  const response = await axiosInstance.delete<ApiResponse>(`${BASE_URL}/${id}`);
  return response.data;
};

// Activate table
export const activateTable = async (id: string): Promise<FoodCourtTable> => {
  const response = await axiosInstance.post<FoodCourtTable>(`${BASE_URL}/${id}/activate`);
  return response.data;
};

// Deactivate table
export const deactivateTable = async (id: string): Promise<FoodCourtTable> => {
  const response = await axiosInstance.post<FoodCourtTable>(`${BASE_URL}/${id}/deactivate`);
  return response.data;
};

// Get table statistics
export const getTableStatistics = async (): Promise<TableStatistics> => {
  const response = await axiosInstance.get<TableStatistics>(`${BASE_URL}/statistics/overview`);
  return response.data;
};

// Test admin access
export const testAdminAccess = async (): Promise<ApiResponse> => {
  const response = await axiosInstance.get<ApiResponse>(`${BASE_URL}/test/admin`);
  return response.data;
};

// Generate unique QR code (utility function)
export const generateQRCode = (tableNumber: string): string => {
  const randomString = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `QR-${tableNumber}-${randomString}`;
};
