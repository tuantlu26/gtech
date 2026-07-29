import React from "react";
import type { MerchantInfo } from "@/features/merchants/types/search.types";

interface MerchantHeaderProps {
  merchant: MerchantInfo;
}

export const MerchantHeader: React.FC<MerchantHeaderProps> = ({ merchant }) => {
  return (
    <div className="flex items-center gap-3 p-3 bg-gray-25 border-b border-gray-100">
      {/* Merchant Logo */}
      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
        {merchant.logo_image?.sizes?.large ? (
          <img
            src={merchant.logo_image.sizes.large}
            alt={merchant.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-orange-100 flex items-center justify-center">
            <span className="text-orange-600 text-lg font-bold">
              {merchant.name.charAt(0)}
            </span>
          </div>
        )}
      </div>

      <div className="flex-1">
        {/* Merchant Name with Badges */}
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold text-gray-900 text-sm">
            {merchant.name}
          </h3>
        </div>
      </div>
    </div>
  );
};
