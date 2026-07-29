import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../ui/card';
import { DataTable } from '~/components/common';
import type { ColumnDef } from '@tanstack/react-table';
import { useNavigate } from '@tanstack/react-router';
import { formatCurrencyVN } from '~/utils';

interface FoodItem {
  id?: string;
  name?: string;
  quantity?: number;
  price?: number;
}

interface OrderItem {
  food_item: FoodItem;
  quantity?: number;
}

interface MerchantImageSizes {
  thumbnail?: string;
  small?: string;
  medium?: string;
  large?: string;
  original?: string;
}

interface MerchantImage {
  sizes?: MerchantImageSizes;
}

interface Merchant {
  id?: string;
  name?: string;
  contact_phone?: string;
  logo_image?: MerchantImage;
}

interface MerchantOrder {
  merchant?: Merchant;
  food_items?: FoodItem[];
}

interface FoodOrderItemsTableProps {
  merchantOrders?: MerchantOrder[];
}

export const FoodOrderItemsTable: React.FC<FoodOrderItemsTableProps> = ({ merchantOrders }) => {
  const navigate = useNavigate();

  const columns: ColumnDef<Record<string, unknown>>[] = [
    {
      accessorKey: 'merchant_logo',
      header: 'Ảnh nhà hàng',
      cell: (info) => {
        const handleNavigate = (merchant: Merchant) => {
          if (merchant.id) {
            navigate({
              to: '/merchant-management/$merchantId',
              params: { merchantId: merchant.id },
            });
          }
        };
        const merchant = info.row.original.merchant as Merchant;
        const url = merchant?.logo_image?.sizes?.thumbnail || merchant?.logo_image?.sizes?.small;
        return url ? (
          <button className="cursor-pointer" onClick={() => handleNavigate(merchant)}>
            <img
              src={url ?? '/public/place-holder-image.jpg'}
              alt={merchant?.name || 'logo'}
              style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
              loading="lazy"
            />
          </button>
        ) : (
          <span>--</span>
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: 'merchant',
      header: 'Nhà hàng',
      cell: (info) => {
        const merchant = info.row.original.merchant as Merchant;
        return merchant?.name || '--';
      },
      enableSorting: false,
    },
    {
      accessorKey: 'merchant_phone',
      header: 'SĐT Nhà hàng',
      cell: (info) => {
        const merchant = info.row.original.merchant as Merchant;
        return merchant?.contact_phone || '--';
      },
      enableSorting: false,
    },
    {
      accessorKey: 'name_item',
      header: 'Tên món',
      cell: (info) => {
        const orderItems = info.row.original.order_items as OrderItem[] | undefined;
        return (
          <div>
            {orderItems?.map((item) => (
              <div className="mb-0" key={item.food_item.id}>
                {item.food_item.name} x {item.quantity}
              </div>
            ))}
          </div>
        );
      },
      enableSorting: false,
    },

    {
      accessorKey: 'subtotal_amount',
      header: 'Tổng tiền',
      cell: (info) => {
        const total = info.row.original.subtotal_amount as number;
        return total ? formatCurrencyVN(total) : '--';
      },
      enableSorting: false,
    },
  ];

  if (!merchantOrders || merchantOrders.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span role="img" aria-label="food">
              🍽️
            </span>
            Danh sách nhà hàng
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground text-center py-4">
            Không có nhà hàng nào trong đơn này.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span role="img" aria-label="food">
            🍽️
          </span>
          Danh sách món ăn
        </CardTitle>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={merchantOrders as unknown as Record<string, unknown>[]}
          isLoading={false}
          enableSelection={false}
        />
      </CardContent>
    </Card>
  );
};
