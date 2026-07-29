import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createOrder,
  CreateOrderRequest,
  CreateOrderResponse,
} from "~/api/orders";
import { QUERY_KEYS } from "~/shared/hooks/queryKey";
import { queryKeys } from "~/lib/queryKeys";

export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation<CreateOrderResponse, Error, CreateOrderRequest>({
    mutationFn: createOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });

      // Refetch all bus schedule searches.
      // This is more robust than passing specific params, as it will refetch any
      // active bus schedule search query, making the hook more reusable.
      queryClient.refetchQueries({
        queryKey: [QUERY_KEYS.BUS_SCHEDULES, "search"],
      });
      queryClient.refetchQueries({
        queryKey: queryKeys.places.withSchedules(),
      });
    },
    onError: (error) => {
      console.error("Failed to create order:", error);
    },
  });
};
