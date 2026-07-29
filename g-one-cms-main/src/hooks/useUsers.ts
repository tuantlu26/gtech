import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../api/user';
import { UserQueryParams } from '../types/user';

// Query keys for caching
const USERS_QUERY_KEY = 'users';
export const USERS_ID_QUERY_KEY = 'users-id';

/**
 * Custom hook for managing users using TanStack Query
 */
export const useUsers = (params?: UserQueryParams) => {
  const queryClient = useQueryClient();

  // Get users list with pagination and filters
  const {
    data: usersData,
    isLoading: isLoadingUsers,
    error: usersError,
  } = useQuery({
    queryKey: [USERS_QUERY_KEY, params],
    queryFn: () => userApi.getUsers(params),
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: (id: number) => userApi.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [USERS_QUERY_KEY] });
    },
  });

  // Activate user mutation
  const activateUserMutation = useMutation({
    mutationFn: (id: number) => userApi.activateUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [USERS_ID_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [USERS_QUERY_KEY] });
    },
  });

  // Deactivate user mutation
  const deactivateUserMutation = useMutation({
    mutationFn: (id: number) => userApi.deactivateUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [USERS_ID_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [USERS_QUERY_KEY] });
    },
  });

  return {
    // Queries
    usersData,
    isLoadingUsers,
    usersError,

    // Mutations
    deleteUser: deleteUserMutation.mutate,
    isDeletingUser: deleteUserMutation.isPending,
    deleteUserError: deleteUserMutation.error,

    activateUser: activateUserMutation.mutate,
    isActivatingUser: activateUserMutation.isPending,
    activateUserError: activateUserMutation.error,

    deactivateUser: deactivateUserMutation.mutate,
    isDeactivatingUser: deactivateUserMutation.isPending,
    deactivateUserError: deactivateUserMutation.error,
  };
};
