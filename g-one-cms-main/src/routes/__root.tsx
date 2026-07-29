/// <reference types="vite/client" />
import { Outlet, createRootRoute, redirect, useLocation } from '@tanstack/react-router';
import { DefaultCatchBoundary } from '~/components/DefaultCatchBoundary';
import { NotFound } from '~/components/NotFound';
import { Sidebar } from '~/components/Sidebar';
import '~/styles/app.css';
import { useAuthSelector, authActions } from '~/store/auth.store';
import { Toaster } from '~/components/ui/toaster';
import { ROUTES } from '~/constants/routes';
import * as React from 'react';

export const Route = createRootRoute({
  component: RootComponent,
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  beforeLoad: ({ location }) => {
    if (
      location.pathname === '/' &&
      typeof window !== 'undefined' &&
      localStorage.getItem('access_token')
    ) {
      throw redirect({ to: ROUTES.USER_MANAGEMENT as never });
    }
    if (
      location.pathname !== ROUTES.LOGIN &&
      typeof window !== 'undefined' &&
      !localStorage.getItem('access_token')
    ) {
      throw redirect({ to: ROUTES.LOGIN as never });
    }
  },
});

function RootComponent() {
  const location = useLocation();
  const isAuthenticated = useAuthSelector((state) => state.isAuthenticated);

  // Sync auth state khi component mount để đảm bảo state consistency
  React.useEffect(() => {
    authActions.syncAuthState();
  }, []);

  if (location.pathname === ROUTES.LOGIN && !isAuthenticated) {
    return <Outlet />;
  }

  return (
    <>
      <div className="flex min-h-screen">
        <Sidebar />
        <Outlet />
      </div>
      <Toaster />
    </>
  );
}
