import { createFileRoute } from '@tanstack/react-router';
import type { ReactElement } from 'react';
import { NotFoundView } from '~/components/not-found-view';

export const Route = createFileRoute('/_site/404')({
  head: () => ({
    meta: [{ name: 'robots', content: 'noindex' }, { title: 'Page not found — Rubric' }],
  }),
  component: NotFoundRoute,
});

function NotFoundRoute(): ReactElement {
  return <NotFoundView />;
}
