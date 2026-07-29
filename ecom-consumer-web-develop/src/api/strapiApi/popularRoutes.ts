import { axiosInstanceStrapi } from "@/shared/api/axiosInstance";
import type { StrapiPopularRoutesResponse } from "@/shared/types/strapi";

/**
 * Fetch popular routes from Strapi CMS
 */
export const getPopularRoutes =
  async (): Promise<StrapiPopularRoutesResponse> => {
    const response = await axiosInstanceStrapi.get("popular-routes");
    return response.data;
  };
