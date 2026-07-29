import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "~/lib/queryKeys";
import { getOrders } from "~/api/orders/orders.api";

export const useOrders = () => {
  return useQuery({
    queryKey: queryKeys.orders.lists(),
    queryFn: getOrders,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
