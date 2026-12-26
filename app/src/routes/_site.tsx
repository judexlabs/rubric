import { Outlet, createFileRoute, useNavigate, useRouterState } from '@tanstack/react-router';
import { useCallback, type ReactElement } from 'react';
import { NotFoundView } from '~/components/not-found-view';
import { SiteShell } from '~/components/site-shell';

export const Route = createFileRoute('/_site')({
  component: SiteLayout,
  notFoundComponent: SiteNotFound,
});

function SiteNotFound(): ReactElement {
  return <NotFoundView />;
}

function SiteLayout(): ReactElement {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();

  const handleNavigate = useCallback(
    (href: string): void => {
      void navigate({ href });
    },
    [navigate],
  );

  return (
    <SiteShell pathname={pathname} onNavigate={handleNavigate}>
      <Outlet />
    </SiteShell>
  );
}
