import { createFileRoute } from '@tanstack/react-router';
import { UserListPage } from '~/components/user/UserListPage';
import { ROUTES } from '~/constants/routes';

export const Route = createFileRoute(ROUTES.USER_MANAGEMENT as never)({
  component: UserListPage,
});
