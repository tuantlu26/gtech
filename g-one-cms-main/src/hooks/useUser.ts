import { useQuery } from '@tanstack/react-query';
import { userApi } from '../api/user';
import { USERS_ID_QUERY_KEY } from './useUsers';

/**
 * Custom hook for getting single user by ID
 */
export const useUser = (userId: number) => {
  const {
    data: userData,
    isLoading: isLoadingUser,
    error,
  } = useQuery({
    queryKey: [USERS_ID_QUERY_KEY, userId],
    queryFn: () => userApi.getUserById(userId),
    enabled: !!userId && userId > 0, // Chỉ gọi API khi có userId hợp lệ
  });

  return {
    userData,
    isLoadingUser,
    error,
  };
};
