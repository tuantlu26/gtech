import { axiosInstanceStrapi } from "@/shared/api/axiosInstance";
import type { StrapiDiscountPlacesResponse } from "@/shared/types/strapi";

/**
 * Fetch discount places from Strapi CMS
 */
export const getDiscountPlaces =
  async (): Promise<StrapiDiscountPlacesResponse> => {
    const response = await axiosInstanceStrapi.get("discount-places");
    return response.data;
  };
