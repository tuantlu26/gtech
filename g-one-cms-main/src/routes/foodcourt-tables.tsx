// Main foodcourt table management page
import React, { useState, useEffect, useCallback } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';
import { useToast } from '../components/ui/use-toast';
import { Plus, RefreshCw } from 'lucide-react';

// Import các component layout mới
import {
  TablePageLayout,
  TablePageHeader,
  DataTable,
  TableFilters,
} from '../components/common/table';
import TableForm from '../components/foodcourt/TableForm';
import {
  FoodCourtTable,
  TablesListResponse,
  TableQueryParams,
  CreateTableRequest,
} from '../types/foodcourt';
import {
  getAllTables,
  createTable,
  updateTable,
  deleteTable,
  activateTable,
  deactivateTable,
} from '../api/foodcourt';
import { ROUTES } from '~/constants/routes';
import { createFoodCourtTableColumns } from '../components/foodcourt/foodcourtTableColumns';
import { createFoodCourtTableRowActions } from '../components/foodcourt/foodcourtTableActions';
import { foodcourtTableFilterConfigs } from '../components/foodcourt/foodcourtTableFilters';

// Main component for foodcourt table management
const FoodCourtTablesPage: React.FC = () => {
  const { toast } = useToast();

  // State management
  const [tables, setTables] = useState<FoodCourtTable[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: 10,
  });
  const [filters, setFilters] = useState<TableQueryParams>({
    page: 1,
    limit: 10,
    search: '',
  });

  // Loading states
  const [isLoadingTables, setIsLoadingTables] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<FoodCourtTable | null>(null);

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
    [toast],
  );

  useEffect(() => {
    loadTables(filters);
  }, []);

  // Handle filters change cho TableFilters
  const handleTableFiltersChange = useCallback(
    (key: string, value: unknown) => {
      const newFilters = { ...filters };
      if (key === 'isActive') {
        if (value === 'true') newFilters.isActive = true;
        else if (value === 'false') newFilters.isActive = false;
        else newFilters.isActive = undefined;
      } else if (key === 'search') {
        newFilters.search = value as string;
      } else {
        (newFilters as Record<string, unknown>)[key] = value;
      }
      newFilters.page = 1; // Reset page khi filter
      setFilters(newFilters);
      loadTables(newFilters);
    },
    [filters, loadTables],
  );

  // Reset filters
  const handleTableFiltersReset = useCallback(() => {
    const reset = { page: 1, limit: filters.limit };
    setFilters(reset);
    loadTables(reset);
  }, [filters.limit, loadTables]);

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
    loadTables(filters);
  }, [loadTables, filters]);

  // Handle create table
  const handleCreateTable = useCallback(
    async (data: CreateTableRequest) => {
      setIsSubmitting(true);
      try {
        await createTable(data);
        toast({
          title: 'Thành công',
          description: 'Tạo bàn thành công.',
        });
        setIsCreateDialogOpen(false);
        loadTables(filters);
      } catch (error: unknown) {
        console.error('Failed to create table:', error);
        toast({
          title: 'Error',
          description: error instanceof Error ? error.message : 'Failed to create table.',
          variant: 'destructive',
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadTables, toast, filters],
  );

  // Handle update table
  const handleUpdateTable = useCallback(
    async (data: CreateTableRequest) => {
      if (!selectedTable) return;
      setIsSubmitting(true);
      try {
        await updateTable(selectedTable.id, data);
        toast({
          title: 'Success',
          description: 'Table updated successfully.',
        });
        setIsEditDialogOpen(false);
        setSelectedTable(null);
        loadTables(filters);
      } catch (error: unknown) {
        console.error('Failed to update table:', error);
        toast({
          title: 'Error',
          description: error instanceof Error ? error.message : 'Failed to update table.',
          variant: 'destructive',
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [selectedTable, loadTables, toast, filters],
  );

  // Handle delete table
  const handleDeleteTable = useCallback(async () => {
    if (!selectedTable) return;
    setIsSubmitting(true);
    try {
      await deleteTable(selectedTable.id);
      toast({
        title: 'Success',
        description: 'Table deleted successfully.',
      });
      setIsDeleteDialogOpen(false);
      setSelectedTable(null);
      loadTables(filters);
    } catch (error: unknown) {
      console.error('Failed to delete table:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete table.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [selectedTable, loadTables, toast, filters]);

  // Row actions cho DataTable
  const rowActions = createFoodCourtTableRowActions({
    onEdit: (table) => {
      setSelectedTable(table);
      setIsEditDialogOpen(true);
    },
    onDelete: (table) => {
      setSelectedTable(table);
      setIsDeleteDialogOpen(true);
    },
    onActivate: async (table) => {
      await activateTable(table.id);
      toast({
        title: 'Thành công',
        description: `Bàn ${table.table_number} đã được kích hoạt.`,
      });
      loadTables(filters);
    },
    onDeactivate: async (table) => {
      await deactivateTable(table.id);
      toast({
        title: 'Thành công',
        description: `Bàn ${table.table_number} đã bị vô hiệu hóa.`,
      });
      loadTables(filters);
    },
  });

  // Columns cho DataTable
  const columns = React.useMemo(() => createFoodCourtTableColumns(), []);

  // Header actions
  const headerActions = (
    <div className="flex gap-2">
      <Button
        variant="outline"
        onClick={handleRefresh}
        disabled={isLoadingTables}
        className="cursor-pointer"
      >
        <RefreshCw className="h-4 w-4" />
        Làm mới
      </Button>
      <Button onClick={() => setIsCreateDialogOpen(true)} className="cursor-pointer">
        <Plus className="h-4 w-4" />
        Thêm bàn
      </Button>
    </div>
  );

  return (
    <TablePageLayout>
      <TablePageHeader title="Quản lý bàn Food Court" actions={headerActions} showSearch={false} />
      {/* TableFilters mới */}
      <TableFilters
        filters={foodcourtTableFilterConfigs}
        values={{
          search: filters.search || '',
          isActive:
            filters.isActive === true ? 'true' : filters.isActive === false ? 'false' : 'all',
        }}
        onChange={handleTableFiltersChange}
        onReset={handleTableFiltersReset}
      />

      {/* DataTable */}
      <DataTable<FoodCourtTable>
        data={tables}
        columns={columns}
        isLoading={isLoadingTables}
        emptyMessage="Không có bàn nào được tìm thấy"
        rowActions={rowActions}
        enableSelection={false}
        pagination={{
          current: pagination.page,
          total: pagination.total,
          pageSize: pagination.limit,
          onPageChange: handlePageChange,
          showTotal: true,
        }}
        getRowId={(table) => table.id}
      />
      {/* Create Table Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tạo bàn mới</DialogTitle>
          </DialogHeader>
          <TableForm
            onSubmit={handleCreateTable}
            onCancel={() => setIsCreateDialogOpen(false)}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>
      {/* Edit Table Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa bàn</DialogTitle>
          </DialogHeader>
          {selectedTable && (
            <TableForm
              table={selectedTable}
              onSubmit={handleUpdateTable}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setSelectedTable(null);
              }}
              isLoading={isSubmitting}
            />
          )}
        </DialogContent>
      </Dialog>
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa bàn</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa bàn "{selectedTable?.table_number}"? Hành động này không thể
              hoàn tác và có thể thất bại nếu bàn có đơn hàng hiện tại.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedTable(null);
              }}
            >
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteTable}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSubmitting ? 'Đang xóa...' : 'Xóa'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TablePageLayout>
  );
};

// Define the route
export const Route = createFileRoute(ROUTES.FOODCOURT_TABLES)({
  component: FoodCourtTablesPage,
});
