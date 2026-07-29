import type { FoodItem } from "@/features/merchants/api/food-court.types";

export interface SearchItem extends FoodItem {
  merchantId: string;
  merchantName: string;
  merchantLogo: string;
  categoryId: string;
  categoryName: string;
}

export interface MerchantInfo {
  id: string;
  name: string;
  logo_image?: any;
}
