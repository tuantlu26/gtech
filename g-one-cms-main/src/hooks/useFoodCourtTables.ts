// Custom hook for managing foodcourt table data and operations
import { useState, useCallback } from 'react';
import { useToast } from '../components/ui/use-toast';
import {
  FoodCourtTable,
  TablesListResponse,
  TableStatistics,
  TableQueryParams,
  CreateTableRequest,
} from '../types/foodcourt';
import {
  getAllTables,
  getTableStatistics,
  createTable,
  updateTable,
  deleteTable,
  activateTable,
  deactivateTable,
} from '../api/foodcourt';

export const useFoodCourtTables = () => {
  const { toast } = useToast();

  // State management
  const [tables, setTables] = useState<FoodCourtTable[]>([]);
  const [statistics, setStatistics] = useState<TableStatistics | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: 10,
  });
  const [filters, setFilters] = useState<TableQueryParams>({
    page: 1,
    limit: 10,
  });

  // Loading states
  const [isLoadingTables, setIsLoadingTables] = useState(false);
  const [isLoadingStats, setIsLoadingStats] = useState(false);

  // Load tables data
  const loadTables = useCallback(
    async (queryParams?: TableQueryParams) => {
      setIsLoadingTables(true);
      try {
        const params = queryParams || filters;
        const response: TablesListResponse = await getAllTables(params);
        setTables(response.tables);
        setPagination({
          page: response.page,
          pages: response.pages,
          total: response.total,
          limit: response.limit,
        });
      } catch (error) {
        console.error('Failed to load tables:', error);
              toast({
        title: 'Lỗi',
        description: 'Không thể tải danh sách bàn. Vui lòng thử lại.',
        variant: 'destructive',
      });
      } finally {
        setIsLoadingTables(false);
      }
    },
    [filters, toast],
  );

  // Load statistics
  const loadStatistics = useCallback(async () => {
    setIsLoadingStats(true);
    try {
      const stats = await getTableStatistics();
      setStatistics(stats);
    } catch (error) {
      console.error('Failed to load statistics:', error);
      toast({
        title: 'Error',
        description: 'Failed to load statistics.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingStats(false);
    }
  }, [toast]);

  // Handle filters change
  const handleFiltersChange = useCallback(
    (newFilters: TableQueryParams) => {
      setFilters(newFilters);
      loadTables(newFilters);
    },
    [loadTables],
  );

  // Handle pagination change
  const handlePageChange = useCallback(
    (page: number) => {
      const newFilters = { ...filters, page };
      setFilters(newFilters);
      loadTables(newFilters);
    },
    [filters, loadTables],
  );

  // Handle refresh
  const handleRefresh = useCallback(() => {
    loadTables();
    loadStatistics();
  }, [loadTables, loadStatistics]);

  // Handle create table
  const handleCreateTable = useCallback(
    async (data: CreateTableRequest): Promise<void> => {
      try {
              await createTable(data);
      toast({
        title: 'Thành công',
        description: 'Tạo bàn thành công.',
      });
        loadTables();
        loadStatistics();
      } catch (error: any) {
        console.error('Failed to create table:', error);
        toast({
          title: 'Error',
          description: error.response?.data?.message || 'Failed to create table.',
          variant: 'destructive',
        });
        throw error; // Re-throw to allow caller to handle loading states
      }
    },
    [loadTables, loadStatistics, toast],
  );

  // Handle update table
  const handleUpdateTable = useCallback(
    async (id: string, data: CreateTableRequest): Promise<void> => {
      try {
        await updateTable(id, data);
        toast({
          title: 'Success',
          description: 'Table updated successfully.',
        });
        loadTables();
        loadStatistics();
      } catch (error: any) {
        console.error('Failed to update table:', error);
        toast({
          title: 'Error',
          description: error.response?.data?.message || 'Failed to update table.',
          variant: 'destructive',
        });
        throw error; // Re-throw to allow caller to handle loading states
      }
    },
    [loadTables, loadStatistics, toast],
  );

  // Handle delete table
  const handleDeleteTable = useCallback(
    async (id: string): Promise<void> => {
      try {
        await deleteTable(id);
        toast({
          title: 'Success',
          description: 'Table deleted successfully.',
        });
        loadTables();
        loadStatistics();
      } catch (error: any) {
        console.error('Failed to delete table:', error);
        toast({
          title: 'Error',
          description: error.response?.data?.message || 'Failed to delete table.',
          variant: 'destructive',
        });
        throw error; // Re-throw to allow caller to handle loading states
      }
    },
    [loadTables, loadStatistics, toast],
  );

  // Handle activate table
  const handleActivateTable = useCallback(
    async (table: FoodCourtTable): Promise<void> => {
      try {
        await activateTable(table.id);
        toast({
          title: 'Success',
          description: `Table ${table.table_number} activated successfully.`,
        });
        loadTables();
        loadStatistics();
      } catch (error: any) {
        console.error('Failed to activate table:', error);
        toast({
          title: 'Error',
          description: error.response?.data?.message || 'Failed to activate table.',
          variant: 'destructive',
        });
      }
    },
    [loadTables, loadStatistics, toast],
  );

  // Handle deactivate table
  const handleDeactivateTable = useCallback(
    async (table: FoodCourtTable): Promise<void> => {
      try {
        await deactivateTable(table.id);
        toast({
          title: 'Success',
          description: `Table ${table.table_number} deactivated successfully.`,
        });
        loadTables();
        loadStatistics();
      } catch (error: any) {
        console.error('Failed to deactivate table:', error);
        toast({
          title: 'Error',
          description: error.response?.data?.message || 'Failed to deactivate table.',
          variant: 'destructive',
        });
      }
    },
    [loadTables, loadStatistics, toast],
  );

  return {
    // Data
    tables,
    statistics,
    pagination,
    filters,

    // Loading states
    isLoadingTables,
    isLoadingStats,

    // Actions
    loadTables,
    loadStatistics,
    handleFiltersChange,
    handlePageChange,
    handleRefresh,
    handleCreateTable,
    handleUpdateTable,
    handleDeleteTable,
    handleActivateTable,
    handleDeactivateTable,
  };
};
