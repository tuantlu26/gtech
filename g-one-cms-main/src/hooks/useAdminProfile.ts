import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/admin';

// Query key for caching admin profile
const ADMIN_PROFILE_QUERY_KEY = 'admin-profile';

/**
 * Custom hook for getting admin profile using TanStack Query
 * Sử dụng React Query để cache và tự động refetch admin profile
 */
export const useAdminProfile = () => {
  const {
    data: profile,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [ADMIN_PROFILE_QUERY_KEY],
    queryFn: adminApi.getProfile,
    // Cache trong 5 phút, chỉ refetch khi cần thiết
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  return {
    profile,
    isLoading,
    error,
    refetch,
  };
};
