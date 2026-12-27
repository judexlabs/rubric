import { Link, createFileRoute, notFound } from '@tanstack/react-router';
import type { ReactElement, ReactNode } from 'react';
import { getLazyDemoEntry } from '~/catalog/demos/loaders';
import { loadHighlightBundle } from '~/catalog/highlight-bundles';
import { getBlockBySlug } from '~/catalog/index';
import { ItemDetailView } from '~/components/item-detail-view';
import { SITE_ORIGIN, getMarkdownPathForRoute } from '~/config/routes';

function renderRouterLink({
  href,
  className,
  children,
  'aria-current': ariaCurrent,
  rel,
  onClick,
}: {
  readonly href: string;
  readonly className: string;
  readonly children: ReactNode;
  readonly 'aria-current'?: 'page';
  readonly rel?: 'prev' | 'next';
  readonly onClick?: () => void;
}): ReactElement {
  const hashIndex = href.indexOf('#');
  const to = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
  const hash = hashIndex >= 0 ? href.slice(hashIndex + 1) : undefined;
  return (
    <Link
      to={to}
      hash={hash}
      className={className}
      aria-current={ariaCurrent}
      rel={rel}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}

export const Route = createFileRoute('/_site/blocks/$slug')({
  loader: async ({ params }) => {
    const item = getBlockBySlug(params.slug);
    if (item === undefined) {
      throw notFound();
    }
    return { item, highlights: await loadHighlightBundle(item.slug) };
  },
  head: ({ loaderData }) => {
    const item = loaderData?.item;
    if (item === undefined) {
      return {
        meta: [{ title: 'Block Not Found — Rubric' }],
      };
    }
    const routePath = `/blocks/${item.slug}`;
    const mdPath = getMarkdownPathForRoute(routePath) ?? `${routePath}.md`;
    return {
      meta: [
        { title: `${item.title} — Blocks — Rubric` },
        { name: 'description', content: item.summary },
      ],
      links: [
        { rel: 'canonical', href: `${SITE_ORIGIN}${routePath}` },
        { rel: 'alternate', type: 'text/markdown', href: mdPath },
      ],
    };
  },
  component: BlockDetailRouteComponent,
});

function BlockDetailRouteComponent(): ReactElement {
  const { item, highlights } = Route.useLoaderData();
  return (
    <ItemDetailView
      item={item}
      highlights={highlights}
      demoEntry={getLazyDemoEntry(item.slug, item.examples.length)}
      renderLink={renderRouterLink}
    />
  );
}
