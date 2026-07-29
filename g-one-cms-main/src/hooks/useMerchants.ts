// Custom hook for managing merchant data and operations
import { useState, useCallback } from 'react';
import { useToast } from '../components/ui/use-toast';
import {
  Merchant,
  MerchantsListResponse,
  MerchantQueryParams,
  CreateMerchantRequest,
} from '../types/merchant';
import {
  getAllMerchants,
  createMerchant,
  updateMerchant,
  deleteMerchant,
  activateMerchant,
  deactivateMerchant,
} from '../api/merchant';

export const useMerchants = () => {
  const { toast } = useToast();

  // State management
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: 10,
  });
  const [filters, setFilters] = useState<MerchantQueryParams>({
    page: 1,
    limit: 10,
  });

  // Loading states
  const [isLoadingMerchants, setIsLoadingMerchants] = useState(false);

  // Load merchants data
  const loadMerchants = useCallback(
    async (queryParams?: MerchantQueryParams) => {
      setIsLoadingMerchants(true);
      try {
        const params = queryParams || filters;
        const response: MerchantsListResponse = await getAllMerchants(params);
        setMerchants(response.merchants);
        setPagination({
          page: response.page,
          pages: response.pages,
          total: response.total,
          limit: response.limit,
        });
      } catch (error) {
        console.error('Failed to load merchants:', error);
        toast({
          title: 'Lỗi',
          description: 'Không thể tải danh sách đối tác. Vui lòng thử lại.',
          variant: 'destructive',
        });
      } finally {
        setIsLoadingMerchants(false);
      }
    },
    [filters, toast],
  );

  // Handle filters change
  const handleFiltersChange = useCallback(
    (newFilters: MerchantQueryParams) => {
      setFilters(newFilters);
      loadMerchants(newFilters);
    },
    [loadMerchants],
  );

  // Handle page change
  const handlePageChange = useCallback(
    (page: number) => {
      const newFilters = { ...filters, page };
      setFilters(newFilters);
      loadMerchants(newFilters);
    },
    [filters, loadMerchants],
  );

  // Handle refresh
  const handleRefresh = useCallback(() => {
    loadMerchants();
  }, [loadMerchants]);

  // Handle create merchant
  const handleCreateMerchant = useCallback(
    async (data: CreateMerchantRequest): Promise<void> => {
      try {
        await createMerchant(data);
        toast({
          title: 'Thành công',
          description: 'Đối tác đã được tạo thành công.',
        });
        loadMerchants();
      } catch (error: unknown) {
        console.error('Failed to create đối tác:', error);
        const errorMessage = error instanceof Error ? error.message : 'Không thể tạo đối tác.';
        toast({
          title: 'Lỗi',
          description: errorMessage,
          variant: 'destructive',
        });
        throw error; // Re-throw to allow caller to handle loading states
      }
    },
    [loadMerchants, toast],
  );

  // Handle update merchant
  const handleUpdateMerchant = useCallback(
    async (id: string, data: CreateMerchantRequest): Promise<void> => {
      try {
        await updateMerchant(id, data);
        toast({
          title: 'Thành công',
          description: 'Đối tác đã được cập nhật thành công.',
        });
        loadMerchants();
      } catch (error: unknown) {
        console.error('Failed to update đối tác:', error);
        const errorMessage = error instanceof Error ? error.message : 'Không thể cập nhật đối tác.';
        toast({
          title: 'Lỗi',
          description: errorMessage,
          variant: 'destructive',
        });
        throw error; // Re-throw to allow caller to handle loading states
      }
    },
    [loadMerchants, toast],
  );

  // Handle delete merchant
  const handleDeleteMerchant = useCallback(
    async (id: string): Promise<void> => {
      try {
        await deleteMerchant(id);
        toast({
          title: 'Thành công',
          description: 'Đối tác đã được xóa thành công.',
        });
        loadMerchants();
      } catch (error: unknown) {
        console.error('Failed to delete đối tác:', error);
        const errorMessage = error instanceof Error ? error.message : 'Không thể xóa đối tác.';
        toast({
          title: 'Lỗi',
          description: errorMessage,
          variant: 'destructive',
        });
        throw error; // Re-throw to allow caller to handle loading states
      }
    },
    [loadMerchants, toast],
  );

  // Handle activate merchant
  const handleActivateMerchant = useCallback(
    async (merchant: Merchant): Promise<void> => {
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

  // Handle deactivate merchant
  const handleDeactivateMerchant = useCallback(
    async (merchant: Merchant): Promise<void> => {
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
    // Data
    merchants,
    pagination,
    filters,

    // Loading states
    isLoadingMerchants,

    // Actions
    loadMerchants,
    handleFiltersChange,
    handlePageChange,
    handleRefresh,
    handleCreateMerchant,
    handleUpdateMerchant,
    handleDeleteMerchant,
    handleActivateMerchant,
    handleDeactivateMerchant,
  };
};
