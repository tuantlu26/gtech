import React from 'react';
import { Button } from '~/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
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
import { Badge } from '~/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '~/components/ui/tooltip';
import { MoreHorizontal, Loader2 } from 'lucide-react';
import { TableAction, BulkAction } from './types';

// Row Actions Component
interface TableRowActionsProps<T> {
  item: T;
  actions: TableAction<T>[];
}

export const TableRowActions = <T extends Record<string, unknown>>({
  item,
  actions,
}: TableRowActionsProps<T>) => {
  const [confirmAction, setConfirmAction] = React.useState<TableAction<T> | null>(null);
  const [loadingAction, setLoadingAction] = React.useState<string | null>(null);

  const handleActionClick = async (action: TableAction<T>) => {
    // Handle href navigation - điều hướng khi action có đường dẫn
    if (action.href) {
      // Sử dụng window.location để tránh lỗi TypeScript với TanStack Router search params
      window.location.href = action.href;
      return;
    }

    // Handle confirmation dialog - hiển thị dialog xác nhận nếu action yêu cầu
    if (action.confirmation) {
      setConfirmAction(action);
      return;
    }

    // Execute action directly - thực thi action trực tiếp
    if (action.onClick) {
      await executeAction(action);
    }
  };

  const executeAction = async (action: TableAction<T>) => {
    if (!action.onClick) return;

    try {
      setLoadingAction(action.label);
      await action.onClick(item);
    } catch (error) {
      console.error('Action failed:', error);
    } finally {
      setLoadingAction(null);
      setConfirmAction(null);
    }
  };

  const isActionDisabled = (action: TableAction<T>) => {
    if (typeof action.disabled === 'function') {
      return action.disabled(item);
    }
    return action.disabled || loadingAction === action.label;
  };

  const isActionLoading = (action: TableAction<T>) => {
    return action.loading || loadingAction === action.label;
  };

  if (actions.length === 0) {
    return null;
  }

  // Hiển thị button trực tiếp khi có <= 3 actions
  if (actions.length <= 3) {
    return (
      <>
        <div className="flex items-center gap-2">
          {actions.map((action, index) => {
            // Render button với hoặc không có tooltip
            const buttonElement = (
              <Button
                key={`${action.label}-${index}`}
                variant={action.variant || 'outline'}
                size={action.size || 'sm'}
                disabled={isActionDisabled(action)}
                onClick={() => handleActionClick(action)}
                className="flex items-center gap-2"
              >
                {isActionLoading(action) ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  action.icon
                )}
                {action.label}
              </Button>
            );

            return action.tooltip ? (
              <TooltipProvider key={`tooltip-${action.label}-${index}`} delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>{buttonElement}</TooltipTrigger>
                  <TooltipContent>
                    <p>{action.tooltip}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ) : (
              buttonElement
            );
          })}
        </div>

        {/* Confirmation Dialog */}
        {confirmAction && (
          <AlertDialog open={true} onOpenChange={() => setConfirmAction(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{confirmAction.confirmation?.title}</AlertDialogTitle>
                <AlertDialogDescription>
                  {confirmAction.confirmation?.description}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>
                  {confirmAction.confirmation?.cancelText || 'Hủy'}
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => executeAction(confirmAction)}
                  disabled={loadingAction === confirmAction.label}
                >
                  {loadingAction === confirmAction.label ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  {confirmAction.confirmation?.confirmText || 'Xác nhận'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </>
    );
  }

  // Hiển thị dropdown menu khi có > 3 actions
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {actions.map((action, index) => (
            <DropdownMenuItem
              key={`${action.label}-${index}`}
              disabled={isActionDisabled(action)}
              onClick={() => handleActionClick(action)}
              className="flex items-center gap-2"
            >
              {isActionLoading(action) ? <Loader2 className="h-4 w-4 animate-spin" /> : action.icon}
              {action.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Confirmation Dialog */}
      {confirmAction && (
        <AlertDialog open={true} onOpenChange={() => setConfirmAction(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{confirmAction.confirmation?.title}</AlertDialogTitle>
              <AlertDialogDescription>
                {confirmAction.confirmation?.description}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>
                {confirmAction.confirmation?.cancelText || 'Hủy'}
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => executeAction(confirmAction)}
                disabled={loadingAction === confirmAction.label}
              >
                {loadingAction === confirmAction.label ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {confirmAction.confirmation?.confirmText || 'Xác nhận'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  );
};

// Bulk Actions Component
interface TableBulkActionsProps<T> {
  selectedItems: T[];
  actions: BulkAction<T>[];
  onSelectionClear: () => void;
}

export const TableBulkActions = <T extends Record<string, unknown>>({
  selectedItems,
  actions,
  onSelectionClear,
}: TableBulkActionsProps<T>) => {
  const [confirmAction, setConfirmAction] = React.useState<BulkAction<T> | null>(null);
  const [loadingAction, setLoadingAction] = React.useState<string | null>(null);

  const handleActionClick = async (action: BulkAction<T>) => {
    // Handle confirmation dialog
    if (action.confirmation) {
      setConfirmAction(action);
      return;
    }

    // Execute action directly
    await executeAction(action);
  };

  const executeAction = async (action: BulkAction<T>) => {
    try {
      setLoadingAction(action.label);
      await action.onClick(selectedItems);
      onSelectionClear(); // Clear selection after successful bulk action
    } catch (error) {
      console.error('Bulk action failed:', error);
    } finally {
      setLoadingAction(null);
      setConfirmAction(null);
    }
  };

  const isActionLoading = (action: BulkAction<T>) => {
    return action.loading || loadingAction === action.label;
  };

  if (selectedItems.length === 0 || actions.length === 0) {
    return null;
  }

  return (
    <>
      <div className="flex items-center gap-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{selectedItems.length} mục đã chọn</Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={onSelectionClear}
            className="text-muted-foreground"
          >
            Bỏ chọn tất cả
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {actions.map((action, index) => (
            <Button
              key={`${action.label}-${index}`}
              variant={action.variant || 'default'}
              size="sm"
              disabled={action.disabled || isActionLoading(action)}
              onClick={() => handleActionClick(action)}
              className="flex items-center gap-2"
            >
              {isActionLoading(action) ? <Loader2 className="h-4 w-4 animate-spin" /> : action.icon}
              {action.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Confirmation Dialog */}
      {confirmAction && (
        <AlertDialog open={true} onOpenChange={() => setConfirmAction(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{confirmAction.confirmation?.title}</AlertDialogTitle>
              <AlertDialogDescription>
                {confirmAction.confirmation?.description}
                <br />
                <strong>Số lượng mục được chọn: {selectedItems.length}</strong>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>
                {confirmAction.confirmation?.cancelText || 'Hủy'}
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => executeAction(confirmAction)}
                disabled={loadingAction === confirmAction.label}
              >
                {loadingAction === confirmAction.label ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {confirmAction.confirmation?.confirmText || 'Xác nhận'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  );
};
