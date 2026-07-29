import React, { useEffect, useMemo } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Button } from '~/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog';
import { Plus, RefreshCw } from 'lucide-react';

import { TableFilters, TablePageLayout, TablePageHeader, DataTable } from '~/components/common';

// Import custom abstractions
import { useMerchantManagement } from '~/hooks/useMerchantManagement';
import { createMerchantColumns, MerchantData } from '~/components/merchant/merchantColumns';
import { createMerchantRowActions } from '~/components/merchant/merchantActions';
import { merchantFilterConfigs } from '~/components/merchant/merchantFilters';
// import { ROUTES } from '~/constants/routes';

/**
 * Merchant Management Page
 * Đã được refactor để sử dụng custom hooks và extracted components
 * Code ngắn gọn, dễ đọc và maintain hơn
 */
const MerchantManagementPage: React.FC = () => {
  // Sử dụng custom hook để quản lý state và logic
  const {
    // State
    merchants,
    pagination,
    filters,
    isLoadingMerchants,
    selectedMerchant,
    isDeleteDialogOpen,
    isSubmitting,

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

    // CRUD operations
    handleDeleteMerchant,
    handleActivateMerchant,
    handleDeactivateMerchant,

    // Dialog controls
    setIsDeleteDialogOpen,
    setSelectedMerchant,
  } = useMerchantManagement();

  // Load merchants on mount
  useEffect(() => {
    loadMerchants();
  }, [loadMerchants]);

  // Memoized columns definition
  const columns = useMemo(() => createMerchantColumns(), []);

  // Memoized row actions
  const getRowActions = useMemo(
    () =>
      createMerchantRowActions({
        onView: handleViewMerchant,
        onEdit: handleEditMerchant,
        onActivate: handleActivateMerchant,
        onDeactivate: handleDeactivateMerchant,
      }),
    [handleViewMerchant, handleEditMerchant, handleActivateMerchant, handleDeactivateMerchant],
  );

  return (
    <TablePageLayout>
      {/* Page Header */}
      <TablePageHeader
        title="Quản lý đối tác"
        showSearch={false}
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isLoadingMerchants}
              className="cursor-pointer"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Làm mới
            </Button>
            <Button onClick={handleCreateMerchant} className="cursor-pointer">
              <Plus className="h-4 w-4" />
              Thêm đối tác
            </Button>
          </div>
        }
      />

      {/* Search and Filters */}
      <TableFilters
        filters={merchantFilterConfigs}
        values={filters as Record<string, unknown>}
        onChange={handleFiltersChange}
        onReset={handleFiltersReset}
      />

      {/* Merchants DataTable */}
      <DataTable<MerchantData>
        data={merchants as MerchantData[]}
        columns={columns}
        isLoading={isLoadingMerchants}
        emptyMessage="Không có đối tác nào được tìm thấy"
        rowActions={getRowActions}
        enableSelection={false}
        pagination={{
          current: pagination.page,
          total: pagination.total,
          pageSize: pagination.limit,
          onPageChange: handlePageChange,
          showTotal: true,
        }}
        getRowId={(merchant) => merchant.id as string}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa đối tác "{selectedMerchant?.name}"? Hành động này không thể
              hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedMerchant(null);
              }}
              disabled={isSubmitting}
            >
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteMerchant}
              disabled={isSubmitting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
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
// NOTE: TanStack Router expects trailing slash for index route keys
export const Route = createFileRoute('/merchant-management/')({
  component: MerchantManagementPage,
});
