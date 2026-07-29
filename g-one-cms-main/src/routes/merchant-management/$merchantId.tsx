import { createFileRoute } from '@tanstack/react-router';
import { MerchantDetailPage } from '~/components/merchant/MerchantDetailPage';
import { ROUTES } from '~/constants/routes';

export const Route = createFileRoute(ROUTES.MERCHANT_MANAGEMENT_DETAIL)({
  component: MerchantDetailPage,
});
