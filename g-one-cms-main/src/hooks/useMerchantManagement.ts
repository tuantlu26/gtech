import { useState, useCallback } from 'react';
import { useToast } from '~/components/ui/use-toast';
import { useNavigate } from '@tanstack/react-router';
import {
  getAllMerchants,
  deleteMerchant,
  activateMerchant,
  deactivateMerchant,
} from '~/api/merchant';
import { Merchant, MerchantsListResponse, MerchantQueryParams } from '~/types/merchant';

interface MerchantManagementState {
  merchants: Merchant[];
  pagination: Pick<MerchantsListResponse, 'page' | 'pages' | 'total' | 'limit'>;
  filters: MerchantQueryParams;
  isLoadingMerchants: boolean;
  selectedMerchant: Merchant | null;
  isDeleteDialogOpen: boolean;
  isSubmitting: boolean;
}

/**
 * Custom hook for managing merchant operations
 * Tách logic quản lý merchant ra khỏi component để dễ maintain
 */
export const useMerchantManagement = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  // State management
  const [state, setState] = useState<MerchantManagementState>({
    merchants: [],
    pagination: { page: 1, pages: 1, total: 0, limit: 10 },
    filters: { page: 1, limit: 10 },
    isLoadingMerchants: false,
    selectedMerchant: null,
    isDeleteDialogOpen: false,
    isSubmitting: false,
  });

  // Helper to update state
  const updateState = useCallback((updates: Partial<MerchantManagementState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  // Setters for individual state properties
  const setIsLoadingMerchants = useCallback(
    (value: boolean) => updateState({ isLoadingMerchants: value }),
    [updateState],
  );

  const setSelectedMerchant = useCallback(
    (merchant: Merchant | null) => updateState({ selectedMerchant: merchant }),
    [updateState],
  );

  const setIsDeleteDialogOpen = useCallback(
    (value: boolean) => updateState({ isDeleteDialogOpen: value }),
    [updateState],
  );

  const setIsSubmitting = useCallback(
    (value: boolean) => updateState({ isSubmitting: value }),
    [updateState],
  );

  // Load merchants function
  const loadMerchants = useCallback(async () => {
    try {
      setIsLoadingMerchants(true);
      const response = await getAllMerchants(state.filters);
      updateState({
        merchants: response.merchants,
        pagination: {
          page: response.page,
          pages: response.pages,
          total: response.total,
          limit: response.limit,
        },
      });
    } catch (error: unknown) {
      console.error('Failed to load merchants:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Không thể tải danh sách đối tác.';
      toast({
        title: 'Lỗi',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoadingMerchants(false);
    }
  }, [state.filters, toast, updateState, setIsLoadingMerchants]);

  // Handle filters change
  const handleFiltersChange = useCallback(
    (key: string, value: unknown) => {
      const newFilters: MerchantQueryParams = { ...state.filters };

      // Xử lý đặc biệt cho filter trạng thái
      if (key === 'isActive') {
        if (value === 'all' || value === '' || value === undefined) {
          delete newFilters.isActive;
        } else {
          newFilters.isActive = value === 'true';
        }
      } else {
        // Với các filter khác
        if (value === '' || value === undefined) {
          delete newFilters[key as keyof MerchantQueryParams];
        } else {
          (newFilters as Record<string, unknown>)[key] = value;
        }
      }

      // Reset về trang đầu khi filter thay đổi (trừ khi thay đổi limit)
      if (key !== 'limit') {
        newFilters.page = 1;
      }

      updateState({ filters: newFilters });
    },
    [state.filters, updateState],
  );

  // Handle reset filters
  const handleFiltersReset = useCallback(() => {
    const resetFilters: MerchantQueryParams = {
      page: 1,
      limit: state.filters.limit || 10,
    };
    updateState({ filters: resetFilters });
  }, [state.filters.limit, updateState]);

  // Handle page change
  const handlePageChange = useCallback(
    (page: number) => {
      const newFilters = { ...state.filters, page };
      updateState({ filters: newFilters });
    },
    [state.filters, updateState],
  );

  // Handle refresh
  const handleRefresh = useCallback(() => {
    loadMerchants();
  }, [loadMerchants]);

  // Navigation handlers
  const handleCreateMerchant = useCallback(() => {
    navigate({ to: '/merchant-management/create' });
  }, [navigate]);

  const handleViewMerchant = useCallback(
    (merchant: Merchant) => {
      navigate({ to: '/merchant-management/$merchantId', params: { merchantId: merchant.id } });
    },
    [navigate],
  );

  const handleEditMerchant = useCallback(
    (merchant: Merchant) => {
      navigate({
        to: '/merchant-management/edit/$merchantId',
        params: { merchantId: merchant.id },
      });
    },
    [navigate],
  );

  const handleDeleteClick = useCallback(
    (merchant: Merchant) => {
      setSelectedMerchant(merchant);
      setIsDeleteDialogOpen(true);
    },
    [setSelectedMerchant, setIsDeleteDialogOpen],
  );

  // CRUD operations
  const handleDeleteMerchant = useCallback(async () => {
    if (!state.selectedMerchant) return;

    try {
      setIsSubmitting(true);
      await deleteMerchant(state.selectedMerchant.id);
      toast({
        title: 'Thành công',
        description: 'Đối tác đã được xóa thành công.',
      });
      setIsDeleteDialogOpen(false);
      setSelectedMerchant(null);
      loadMerchants();
    } catch (error: unknown) {
      console.error('Failed to delete đối tác:', error);
      const errorMessage = error instanceof Error ? error.message : 'Không thể xóa đối tác.';
      toast({
        title: 'Lỗi',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [
    state.selectedMerchant,
    loadMerchants,
    toast,
    setIsSubmitting,
    setIsDeleteDialogOpen,
    setSelectedMerchant,
  ]);

  const handleActivateMerchant = useCallback(
    async (merchant: Merchant) => {
      try {
        await activateMerchant(merchant.id);
        toast({
          title: 'Thành công',
          description: `Đối tác ${merchant.name} đã được kích hoạt thành công.`,
        });
        loadMerchants();
      } catch (error: unknown) {
        console.error('Failed to activate đối tác:', error);
        const errorMessage =
          error instanceof Error ? error.message : 'Không thể kích hoạt đối tác.';
        toast({
          title: 'Lỗi',
          description: errorMessage,
          variant: 'destructive',
        });
      }
    },
    [loadMerchants, toast],
  );

  const handleDeactivateMerchant = useCallback(
    async (merchant: Merchant) => {
      try {
        await deactivateMerchant(merchant.id);
        toast({
          title: 'Thành công',
          description: `Đối tác ${merchant.name} đã được vô hiệu hóa thành công.`,
        });
        loadMerchants();
      } catch (error: unknown) {
        console.error('Failed to deactivate đối tác:', error);
        const errorMessage =
          error instanceof Error ? error.message : 'Không thể vô hiệu hóa đối tác.';
        toast({
          title: 'Lỗi',
          description: errorMessage,
          variant: 'destructive',
        });
      }
    },
    [loadMerchants, toast],
  );

  return {
    // State
    ...state,

    // Actions
    loadMerchants,
    handleFiltersChange,
    handleFiltersReset,
    handlePageChange,
    handleRefresh,

    // Navigation
    handleCreateMerchant,
    handleViewMerchant,
    handleEditMerchant,
    handleDeleteClick,

    // CRUD operations
    handleDeleteMerchant,
    handleActivateMerchant,
    handleDeactivateMerchant,

    // Dialog controls
    setIsDeleteDialogOpen,
    setSelectedMerchant,
  };
};
