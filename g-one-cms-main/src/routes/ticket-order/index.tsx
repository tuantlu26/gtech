import { createFileRoute } from '@tanstack/react-router';
import { TicketOrderListPage } from '~/components/ticket/ticket-orders/TicketOrderListPage';
import { ROUTES } from '~/constants/routes';

export const Route = createFileRoute(ROUTES.TICKET_ORDER as never)({
  component: TicketOrderListPage,
});
