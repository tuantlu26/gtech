import { createFileRoute } from '@tanstack/react-router';
import { UserDetailPage } from '../../components/user/UserDetailPage';
import { ROUTES } from '~/constants/routes';

export const Route = createFileRoute(ROUTES.USER_DETAIL as never)({
  component: UserDetailPage,
});
