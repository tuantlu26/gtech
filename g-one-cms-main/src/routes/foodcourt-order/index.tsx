import { createFileRoute } from '@tanstack/react-router';
import { FoodOrderListPage } from '~/components/ticket/food-orders/FoodOrderListPage';
import { ROUTES } from '~/constants/routes';

export const Route = createFileRoute(ROUTES.FOODCOURT_ORDER as never)({
  component: FoodOrderListPage,
});
