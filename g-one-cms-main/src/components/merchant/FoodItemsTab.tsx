import React, { useState, useCallback, useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Button } from '~/components/ui/button';
import { Plus, Edit2, Trash2, Eye, Star, StarOff } from 'lucide-react';
import { useFoodItems } from '~/hooks/useFoodItems';
import { DataTable, TableAction, TableFilters } from '~/components/common';
import { FilterConfig } from '~/components/common/table/types';
import {
  FoodItem,
  FoodItemQueryParams,
  getFoodItemTagLabel,
  FOOD_ITEM_TAG_OPTIONS,
  FoodItemTag,
} from '~/types/foodItem';
import { FoodItemModal, ModalMode } from '~/components/common/FoodItemModal';
import { formatCurrencyVN } from '~/utils';

interface FoodItemsTabProps {
  merchantId: string;
}

export function FoodItemsTab({ merchantId }: FoodItemsTabProps) {
  // State cho pagination và filters
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [filters, setFilters] = useState<Partial<FoodItemQueryParams>>({
    merchantId, // Filter theo merchant ID
  });

  // Modal state
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'create' as ModalMode,
    selectedFoodItem: null as FoodItem | null,
  });

  // Lấy danh sách món ăn
  const { foodItemsData, isLoadingFoodItems } = useFoodItems({
    ...filters,
    merchantId,
    page,
    limit,
  });

  // Handler để mở modal
  const openModal = useCallback((mode: ModalMode, foodItem?: FoodItem) => {
    setModalState({
      isOpen: true,
      mode,
      selectedFoodItem: foodItem || null,
    });
  }, []);

  // Handler để đóng modal
  const closeModal = useCallback(() => {
    setModalState({
      isOpen: false,
      mode: 'create',
      selectedFoodItem: null,
    });
  }, []);

  // Event handlers
  const handleAdd = useCallback(() => {
    openModal('create');
  }, [openModal]);

  const handleView = useCallback(
    (foodItem: FoodItem) => {
      openModal('view', foodItem);
    },
    [openModal],
  );

  const handleEdit = useCallback(
    (foodItem: FoodItem) => {
      openModal('edit', foodItem);
    },
    [openModal],
  );

  const handleDelete = useCallback(
    (foodItem: FoodItem) => {
      openModal('delete', foodItem);
    },
    [openModal],
  );

  // Handle filters change - sửa để phù hợp với interface (key: string, value: unknown)
  const handleFiltersChange = useCallback((key: string, value: unknown) => {
    setFilters((prev) => {
      const newFilters: Partial<FoodItemQueryParams> = { ...prev };

      if (key === 'search') {
        if (value && typeof value === 'string') {
          newFilters.search = value;
        } else {
          delete newFilters.search;
        }
      } else if (key === 'isAvailable') {
        if (value === 'true') {
          newFilters.isAvailable = true;
        } else if (value === 'false') {
          newFilters.isAvailable = false;
        } else {
          delete newFilters.isAvailable;
        }
      } else if (key === 'isHighlighted') {
        if (value === 'true') {
          newFilters.isHighlighted = true;
        } else if (value === 'false') {
          newFilters.isHighlighted = false;
        } else {
          delete newFilters.isHighlighted;
        }
      } else if (key === 'tag') {
        if (value && value !== 'all') {
          newFilters.tag = value as FoodItemTag;
        } else {
          delete newFilters.tag;
        }
      }

      return newFilters;
    });

    setPage(1); // Reset về trang đầu khi filter
  }, []);

  // Handle filters reset
  const handleFiltersReset = useCallback(() => {
    setFilters({ merchantId });
    setPage(1);
  }, [merchantId]);

  // Cấu hình filters cho TableFilters component
  const filterConfigs: FilterConfig[] = useMemo(
    () => [
      {
        key: 'search',
        label: 'Tìm kiếm món ăn',
        type: 'text',
        placeholder: 'Nhập tên món ăn để tìm kiếm...',
      },
      {
        key: 'tag',
        label: 'Loại món',
        type: 'select',
        options: [{ value: 'all', label: 'Tất cả' }, ...FOOD_ITEM_TAG_OPTIONS],
        placeholder: 'Chọn loại món',
      },
      {
        key: 'isAvailable',
        label: 'Trạng thái',
        type: 'select',
        options: [
          { value: 'all', label: 'Tất cả' },
          { value: 'true', label: 'Còn hàng' },
          { value: 'false', label: 'Hết hàng' },
        ],
        placeholder: 'Chọn trạng thái',
      },
      {
        key: 'isHighlighted',
        label: 'Nổi bật',
        type: 'select',
        options: [
          { value: 'all', label: 'Tất cả' },
          { value: 'true', label: 'Nổi bật' },
          { value: 'false', label: 'Thường' },
        ],
        placeholder: 'Chọn loại',
      },
    ],
    [],
  );

  // Define columns for the table
  const columns: ColumnDef<FoodItem>[] = useMemo(
    () => [
      {
        accessorKey: 'image_url',
        header: 'Hình ảnh',
        cell: (info) => {
          const imageUrl = info.row.original.images?.[0]?.sizes?.medium as string;
          return imageUrl ? (
            <div className="w-12 h-12 rounded-lg overflow-hidden">
              <img
                src={imageUrl}
                alt="Food"
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback to placeholder when image fails to load
                  e.currentTarget.src = '/place-holder-image.jpg';
                  e.currentTarget.onerror = () => {
                    // If placeholder also fails, hide the image and show fallback
                    e.currentTarget.style.display = 'none';
                    const parent = e.currentTarget.parentElement;
                    if (parent) {
                      parent.innerHTML =
                        '<div class="w-full h-full bg-gray-200 flex items-center justify-center"><span class="text-xs text-gray-500">N/A</span></div>';
                    }
                  };
                }}
              />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-lg overflow-hidden">
              <img
                src="/place-holder-image.jpg"
                alt="Placeholder"
                className="w-full h-full object-cover opacity-60"
                onError={(e) => {
                  // If placeholder fails, show fallback
                  e.currentTarget.style.display = 'none';
                  const parent = e.currentTarget.parentElement;
                  if (parent) {
                    parent.innerHTML =
                      '<div class="w-full h-full bg-gray-200 flex items-center justify-center"><span class="text-xs text-gray-500">N/A</span></div>';
                  }
                }}
              />
            </div>
          );
        },
        size: 80,
        enableSorting: false,
      },
      {
        accessorKey: 'name',
        header: 'Tên món ăn',
        cell: ({ getValue, row }) => {
          const name = getValue() as string;
          const foodItem = row.original;
          return (
            <div>
              <p className="font-medium">{name}</p>
              {foodItem.description && (
                <p className="text-sm text-gray-500 line-clamp-1">{foodItem.description}</p>
              )}
            </div>
          );
        },
        size: 200,
        enableSorting: false,
      },
      {
        accessorKey: 'tag',
        header: 'Loại món',
        cell: ({ getValue }) => {
          const tag = getValue() as FoodItemTag;
          return getFoodItemTagLabel(tag);
        },
        size: 100,
        enableSorting: false,
      },
      {
        accessorKey: 'price',
        header: 'Giá',
        cell: ({ getValue }) => {
          const price = getValue() as number;
          return <span className="font-medium">{formatCurrencyVN(price)}</span>;
        },
        size: 100,
        enableSorting: false,
      },
      {
        accessorKey: 'is_available',
        header: 'Trạng thái',
        cell: ({ getValue }) => {
          const isAvailable = getValue() as boolean;
          return (
            <div className="flex items-center gap-2">
              <div
                className={`size-1.5 rounded-full ${isAvailable ? 'bg-[#10B672]' : 'bg-[#FF4545]'}`}
              ></div>
              <span className={`${isAvailable ? 'text-[#10B672]' : 'text-[#FF4545]'}`}>
                {isAvailable ? 'Còn hàng' : 'Hết hàng'}
              </span>
            </div>
          );
        },
        size: 100,
        enableSorting: false,
      },
      {
        accessorKey: 'is_highlighted',
        header: 'Nổi bật',
        cell: ({ getValue }) => {
          const isHighlighted = getValue() as boolean;
          return isHighlighted ? (
            <Star className="h-4 w-4 text-yellow-500 fill-current" />
          ) : (
            <StarOff className="h-4 w-4 text-gray-400" />
          );
        },
        size: 80,
        enableSorting: false,
      },
    ],
    [],
  );

  // Row actions
  const getRowActions = useCallback(
    (foodItem: FoodItem): TableAction<FoodItem>[] => [
      {
        label: 'Xem chi tiết',
        icon: <Eye className="h-4 w-4" />,
        variant: 'outline',
        onClick: () => handleView(foodItem),
      },
      {
        label: 'Chỉnh sửa',
        icon: <Edit2 className="h-4 w-4" />,
        variant: 'outline',
        onClick: () => handleEdit(foodItem),
      },
      {
        label: 'Xóa',
        icon: <Trash2 className="h-4 w-4" />,
        variant: 'destructive',
        onClick: () => handleDelete(foodItem),
      },
    ],
    [handleView, handleEdit, handleDelete],
  );

  // Type cast food items data
  const foodItemsArray = (foodItemsData?.items || []) as unknown as Record<string, unknown>[];

  return (
    <>
      <div className="space-y-6">
        {/* Header với action button */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Danh sách món ăn</h2>
            <p className="text-sm text-gray-600">
              Quản lý các món ăn của nhà hàng, thêm mới, chỉnh sửa và cập nhật trạng thái
            </p>
          </div>
          <Button onClick={handleAdd} className="cursor-pointer">
            <Plus className="h-4 w-4" />
            Thêm món ăn
          </Button>
        </div>

        {/* Filters */}
        <TableFilters
          filters={filterConfigs}
          values={filters}
          onChange={handleFiltersChange}
          onReset={handleFiltersReset}
        />

        {/* Data Table */}
        <DataTable
          data={foodItemsArray}
          columns={columns as never}
          isLoading={isLoadingFoodItems}
          emptyMessage="Không có món ăn nào"
          rowActions={getRowActions as never}
          enableSelection={false}
          pagination={
            foodItemsData && foodItemsData.total > limit
              ? {
                  current: page,
                  total: foodItemsData.total,
                  pageSize: limit,
                  onPageChange: setPage,
                  showTotal: true,
                }
              : undefined
          }
          getRowId={(foodItem) => (foodItem as unknown as FoodItem).id}
        />
      </div>

      {/* Food Item Modal */}
      <FoodItemModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        mode={modalState.mode}
        foodItem={modalState.selectedFoodItem}
        merchantId={merchantId}
      />
    </>
  );
}
