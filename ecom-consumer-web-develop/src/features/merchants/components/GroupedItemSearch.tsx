import React, { useMemo } from "react";
import { MerchantHeader } from "./MerchantHeader";
import ItemSearch from "./ItemSearch";
import type { SearchItem } from "@/features/merchants/types/search.types";

interface GroupedItemSearchProps {
  items: SearchItem[];
  onSelectItem: (item: SearchItem) => void;
}

export const GroupedItemSearch: React.FC<GroupedItemSearchProps> = ({
  items,
  onSelectItem,
}) => {
  // Group items by merchant
  const groupedItems = useMemo(() => {
    const groups = items.reduce(
      (acc, item) => {
        const merchantId = item.merchantId;
        if (!acc[merchantId]) {
          acc[merchantId] = {
            merchant: {
              id: merchantId,
              name: item.merchantName,
              logo_image: item.merchantLogo,
            },
            items: [],
          };
        }
        acc[merchantId].items.push(item);
        return acc;
      },
      {} as Record<
        string,
        {
          merchant: { id: string; name: string; logo_image: any };
          items: SearchItem[];
        }
      >
    );

    return Object.values(groups);
  }, [items]);

  if (groupedItems.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {groupedItems.map((group) => (
        <div
          key={group.merchant.id}
          className="bg-white rounded-lg shadow-sm overflow-hidden"
        >
          {/* Merchant Header */}
          <MerchantHeader merchant={group.merchant} />

          {/* Food Items */}
          <div className="divide-y divide-gray-50">
            {group.items.map((item) => (
              <div key={item.id} className="px-2 pl-10">
                <ItemSearch
                  item={item}
                  onSelectItem={() => onSelectItem(item)}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
