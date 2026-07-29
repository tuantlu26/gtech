import { createFileRoute } from '@tanstack/react-router';
import { ROUTES } from '~/constants/routes';
import { FoodOrderDetailPage } from '~/components/ticket/food-orders/FoodOrderDetailPage';

export const Route = createFileRoute(ROUTES.FOODCOURT_ORDER_DETAIL)({
  component: FoodOrderDetailPage,
});
