import { Link, createFileRoute, useRouterState } from '@tanstack/react-router';
import { useCallback, type ReactElement, type ReactNode } from 'react';
import { DocsBreadcrumbs } from '@/components/rubric/docs/docs-breadcrumbs';
import { DocsLayout } from '@/components/rubric/docs/docs-layout';
import { DocsSidebar, type DocsSidebarGroup } from '@/components/rubric/docs/docs-sidebar';
import type { DocsTocEntry } from '@/components/rubric/docs/docs-toc';
import { CodeSyntaxSection } from '~/components/code-syntax-section';
import {
  ArchitecturalInvariantsSection,
  ColorTokensSection,
  DensityRadiiSection,
  MotionPlaygroundSection,
  ResponsiveContractsSection,
  TypographySection,
} from '~/components/design-system-sections';
import { PageMdActions } from '~/components/page-md-actions';
import { DocsMobileSheetTop } from '~/components/site-shell';
import { SITE_ORIGIN } from '~/config/routes';
import { useActiveSection } from '~/lib/use-active-section';
import { useDocsMobileNavRegistration, useSiteState } from '~/lib/site-state';

const DESIGN_SYSTEM_TOC: readonly DocsTocEntry[] = [
  { id: 'colors', text: 'Color & Surface Tokens', depth: 2 },
  { id: 'typography', text: 'Typography & Numeric Rhythm', depth: 2 },
  { id: 'density', text: 'Density & Radii', depth: 2 },
  { id: 'motion', text: 'Motion System', depth: 2 },
  { id: 'responsive', text: 'Responsive Contracts', depth: 2 },
  { id: 'code-syntax', text: 'Code Syntax', depth: 2 },
  { id: 'invariants', text: 'Architectural Invariants', depth: 2 },
];

const DESIGN_SYSTEM_SECTION_IDS: readonly string[] = DESIGN_SYSTEM_TOC.map((entry) => entry.id);

type RenderSidebarLink = (props: {
  readonly href: string;
  readonly className: string;
  readonly children: ReactNode;
  readonly 'aria-current'?: 'page';
  readonly onClick?: () => void;
}) => ReactElement;

interface DesignSystemViewProps {
  readonly activeHash?: string;
  readonly renderLink?: RenderSidebarLink;
}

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

const DESIGN_SYSTEM_SIDEBAR_GROUPS: readonly DocsSidebarGroup[] = [
  {
    id: 'foundations',
    label: 'Design System',
    items: [
      { label: 'Color & Surface Tokens', href: '/design-system#colors' },
      { label: 'Typography & Numeric Rhythm', href: '/design-system#typography' },
      { label: 'Density & Radii', href: '/design-system#density' },
      { label: 'Motion System', href: '/design-system#motion' },
      { label: 'Responsive Contracts', href: '/design-system#responsive' },
      { label: 'Code Syntax', href: '/design-system#code-syntax' },
      { label: 'Architectural Invariants', href: '/design-system#invariants' },
    ],
  },
  {
    id: 'explore',
    label: 'Registry',
    items: [
      { label: 'Components Catalog', href: '/components' },
      { label: 'Blocks Catalog', href: '/blocks' },
      { label: 'Documentation', href: '/docs' },
    ],
  },
];

export const Route = createFileRoute('/_site/design-system')({
  head: () => ({
    meta: [
      { title: 'Design System — Rubric' },
      {
        name: 'description',
        content:
          'Standalone OKLCH token architecture, density-bound control heights, Motion spring presets, responsive viewport contracts, and architectural invariants.',
      },
    ],
    links: [
      { rel: 'canonical', href: `${SITE_ORIGIN}/design-system` },
      { rel: 'alternate', type: 'text/markdown', href: '/design-system.md' },
    ],
  }),
  component: DesignSystemRouteComponent,
});

function DesignSystemRouteComponent(): ReactElement {
  const activeHash = useRouterState({ select: (state) => state.location.hash });
  return <DesignSystemView activeHash={activeHash} renderLink={renderRouterLink} />;
}

export function DesignSystemView({ activeHash, renderLink }: DesignSystemViewProps): ReactElement {
  useDocsMobileNavRegistration();
  const { mobileNavOpen, setMobileNavOpen } = useSiteState();
  const { activeId, selectSection } = useActiveSection(DESIGN_SYSTEM_SECTION_IDS, activeHash);

  const handleSidebarLink = useCallback<RenderSidebarLink>(
    ({ href, className, children, 'aria-current': ariaCurrent, onClick }) => {
      if (href.startsWith('/design-system#')) {
        const sectionId = href.slice('/design-system#'.length);
        return (
          <a
            href={href}
            className={className}
            aria-current={ariaCurrent}
            data-active={ariaCurrent === 'page' ? 'true' : undefined}
            onClick={() => {
              selectSection(sectionId);
              onClick?.();
            }}
          >
            {children}
          </a>
        );
      }
      if (renderLink !== undefined) {
        return renderLink({ href, className, children, 'aria-current': ariaCurrent, onClick });
      }
      return (
        <a
          href={href}
          className={className}
          aria-current={ariaCurrent}
          data-active={ariaCurrent === 'page' ? 'true' : undefined}
          onClick={onClick}
        >
          {children}
        </a>
      );
    },
    [renderLink, selectSection],
  );

  return (
    <DocsLayout
      title="Design System"
      description="Standalone OKLCH token architecture, density-bound control heights, Motion spring presets, responsive viewport contracts, and non-negotiable architectural invariants."
      prose={false}
      contentWidth="wide"
      hideMobileBar
      mobileNavOpen={mobileNavOpen}
      onMobileNavOpenChange={setMobileNavOpen}
      mobileSheetTopSlot={<DocsMobileSheetTop currentHref="/design-system" />}
      headerActions={<PageMdActions routePath="/design-system" />}
      breadcrumbs={
        <DocsBreadcrumbs
          renderLink={renderLink}
          items={[
            { label: 'Home', href: '/' },
            { label: 'Design System', href: null },
          ]}
        />
      }
      sidebar={
        <DocsSidebar
          groups={DESIGN_SYSTEM_SIDEBAR_GROUPS}
          currentHref={`/design-system#${activeId}`}
          ariaLabel="Design system sections"
          renderLink={handleSidebarLink}
        />
      }
      toc={DESIGN_SYSTEM_TOC}
      labels={{ sidebarTitle: 'Design System' }}
    >
      <div className="flex flex-col gap-12">
        <ColorTokensSection />
        <TypographySection />
        <DensityRadiiSection />
        <MotionPlaygroundSection />
        <ResponsiveContractsSection />
        <CodeSyntaxSection />
        <ArchitecturalInvariantsSection />
      </div>
    </DocsLayout>
  );
}
