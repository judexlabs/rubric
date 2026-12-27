import { Link, createFileRoute } from '@tanstack/react-router';
import type { ReactElement, ReactNode } from 'react';
import { DocsBreadcrumbs } from '@/components/rubric/docs/docs-breadcrumbs';
import { DocsLayout } from '@/components/rubric/docs/docs-layout';
import { DocsSidebar, type DocsSidebarGroup } from '@/components/rubric/docs/docs-sidebar';
import { ICON_CATALOG_META } from '~/catalog/icons-meta';
import { IconsGallery } from '~/components/icons-gallery';
import { PageMdActions } from '~/components/page-md-actions';
import { DocsMobileSheetTop } from '~/components/site-shell';
import { SITE_ORIGIN } from '~/config/routes';
import { useDocsMobileNavRegistration, useSiteState } from '~/lib/site-state';

const ICONS_SIDEBAR_GROUPS: readonly DocsSidebarGroup[] = [
  {
    id: 'registry',
    label: 'Registry',
    items: [
      { label: 'Overview', href: '/' },
      { label: 'Design System', href: '/design-system' },
      { label: 'Components', href: '/components' },
      { label: 'Blocks', href: '/blocks' },
      { label: 'Animated Icons', href: '/icons' },
      { label: 'Docs', href: '/docs' },
    ],
  },
];

function renderRouterLink({
  href,
  className,
  children,
  'aria-current': ariaCurrent,
  onClick,
}: {
  readonly href: string;
  readonly className: string;
  readonly children: ReactNode;
  readonly 'aria-current'?: 'page';
  readonly onClick?: () => void;
}): ReactElement {
  return (
    <Link to={href} className={className} aria-current={ariaCurrent} onClick={onClick}>
      {children}
    </Link>
  );
}

export const Route = createFileRoute('/_site/icons')({
  head: () => ({
    meta: [
      { title: 'Icons — Rubric' },
      {
        name: 'description',
        content:
          'Browse 32 curated Motion-animated Lucide icon components distributed via @rubric with zero runtime dependency on Miter.',
      },
    ],
    links: [
      { rel: 'canonical', href: `${SITE_ORIGIN}/icons` },
      { rel: 'alternate', type: 'text/markdown', href: '/icons.md' },
    ],
  }),
  component: IconsRouteComponent,
});

function IconsRouteComponent(): ReactElement {
  return <IconsIndexView renderLink={renderRouterLink} />;
}

export function IconsIndexView({
  renderLink,
}: {
  readonly renderLink?: typeof renderRouterLink;
}): ReactElement {
  useDocsMobileNavRegistration();
  const { mobileNavOpen, setMobileNavOpen } = useSiteState();

  return (
    <DocsLayout
      title="Animated Icons"
      description={`${ICON_CATALOG_META.length} curated Motion-powered Lucide icon components compiled into readable React 19 TSX and distributed via @rubric/icon-<name>.`}
      prose={false}
      contentWidth="wide"
      toc={[]}
      hideMobileBar
      mobileNavOpen={mobileNavOpen}
      onMobileNavOpenChange={setMobileNavOpen}
      mobileSheetTopSlot={<DocsMobileSheetTop currentHref="/icons" />}
      headerActions={<PageMdActions routePath="/icons" />}
      breadcrumbs={
        <DocsBreadcrumbs
          renderLink={renderLink}
          items={[
            { label: 'Home', href: '/' },
            { label: 'Icons', href: null },
          ]}
        />
      }
      sidebar={
        <DocsSidebar
          groups={ICONS_SIDEBAR_GROUPS}
          currentHref="/icons"
          ariaLabel="Icons navigation"
          renderLink={renderLink}
        />
      }
      labels={{ sidebarTitle: 'Icons' }}
    >
      <IconsGallery />
    </DocsLayout>
  );
}
