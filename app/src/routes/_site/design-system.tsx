import { createFileRoute } from '@tanstack/react-router';
import type { ReactElement } from 'react';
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
  return <DesignSystemView />;
}

export function DesignSystemView(): ReactElement {
  useDocsMobileNavRegistration();
  const { mobileNavOpen, setMobileNavOpen } = useSiteState();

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
          items={[
            { label: 'Home', href: '/' },
            { label: 'Design System', href: null },
          ]}
        />
      }
      sidebar={
        <DocsSidebar
          groups={DESIGN_SYSTEM_SIDEBAR_GROUPS}
          currentHref="/design-system#colors"
          ariaLabel="Design system sections"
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
