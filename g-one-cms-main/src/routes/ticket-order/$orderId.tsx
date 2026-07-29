import { createFileRoute } from '@tanstack/react-router';
import { TicketOrderDetailPage } from '~/components/ticket/ticket-orders/TicketOrderDetailPage';
import { ROUTES } from '~/constants/routes';

export const Route = createFileRoute(ROUTES.TICKET_ORDER_DETAIL)({
  component: TicketOrderDetailPage,
});
