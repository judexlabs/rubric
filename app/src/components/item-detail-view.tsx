'use client';

import type { ReactElement, ReactNode } from 'react';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import { DocsBreadcrumbs } from '@/components/rubric/docs/docs-breadcrumbs';
import { DocsLayout } from '@/components/rubric/docs/docs-layout';
import { DocsPagination, type DocsPaginationItem } from '@/components/rubric/docs/docs-pagination';
import { DocsSidebar, type DocsSidebarGroup } from '@/components/rubric/docs/docs-sidebar';
import { DocsTabItem, DocsTabs } from '@/components/rubric/docs/docs-tabs';
import type { DocsTocEntry } from '@/components/rubric/docs/docs-toc';
import { ResponsiveTable } from '@/components/rubric/docs/responsive-table';
import { Badge } from '@/components/ui/badge';
import { Kbd } from '@/components/ui/kbd';
import type { EnrichedCatalogItem } from '~/catalog/catalog-types';
import { getDemoEntry } from '~/catalog/demos/index';
import { BLOCK_SCENES, COMPONENT_GROUPS } from '~/catalog/groups';
import { BLOCK_ITEMS, COMPONENT_ITEMS, getBlockBySlug, getComponentBySlug } from '~/catalog/index';
import { DemoStage } from '~/components/demo-stage';
import { DocsMobileSheetTop } from '~/components/design-system-sections';
import { PageMdActions } from '~/components/page-md-actions';
import { useDocsMobileNavRegistration, useSiteState } from '~/lib/site-state';

type RenderDetailLink = (props: {
  readonly href: string;
  readonly className: string;
  readonly children: ReactNode;
  readonly 'aria-current'?: 'page';
  readonly rel?: 'prev' | 'next';
  readonly onClick?: () => void;
}) => ReactElement;

interface ItemDetailViewProps {
  readonly item: EnrichedCatalogItem;
  readonly renderLink?: RenderDetailLink;
}

const REGISTRY_DEP_FALLBACK_ROUTES: Readonly<Record<string, string>> = {
  style: '/design-system#colors',
  'theme-paper': '/design-system#colors',
  motion: '/design-system#motion',
  theme: '/docs#theming-density',
  utils: '/docs#cli-setup',
};

function resolveRegistryDependencyHref(dependency: string): string {
  const slug = dependency.startsWith('@rubric/') ? dependency.slice('@rubric/'.length) : dependency;
  if (getComponentBySlug(slug) !== undefined) {
    return `/components/${slug}`;
  }
  if (getBlockBySlug(slug) !== undefined) {
    return `/blocks/${slug}`;
  }
  return REGISTRY_DEP_FALLBACK_ROUTES[slug] ?? '/docs#cli-setup';
}

function getAdjacentPagination(item: EnrichedCatalogItem): {
  readonly prev: DocsPaginationItem | null;
  readonly next: DocsPaginationItem | null;
} {
  const collection = item.kind === 'component' ? COMPONENT_ITEMS : BLOCK_ITEMS;
  const prefix = item.kind === 'component' ? '/components' : '/blocks';
  const index = collection.findIndex((entry) => entry.slug === item.slug);
  const prevItem = index > 0 ? collection[index - 1] : undefined;
  const nextItem = index >= 0 && index + 1 < collection.length ? collection[index + 1] : undefined;

  return {
    prev:
      prevItem !== undefined ? { label: prevItem.title, href: `${prefix}/${prevItem.slug}` } : null,
    next:
      nextItem !== undefined ? { label: nextItem.title, href: `${prefix}/${nextItem.slug}` } : null,
  };
}

function buildDetailToc(item: EnrichedCatalogItem): readonly DocsTocEntry[] {
  const entries: DocsTocEntry[] = [
    { id: 'preview', text: 'Preview', depth: 2 },
    { id: 'installation', text: 'Installation', depth: 2 },
  ];

  if (item.bundledModules !== undefined && item.bundledModules.length > 0) {
    entries.push({ id: 'bundled-modules', text: 'Bundled Modules', depth: 2 });
  }

  entries.push(
    { id: 'examples', text: 'Examples', depth: 2 },
    { id: 'props', text: 'API & Props', depth: 2 },
    { id: 'accessibility', text: 'Accessibility', depth: 2 },
  );

  return entries;
}

export function buildComponentsSidebar(): readonly DocsSidebarGroup[] {
  return [
    {
      id: 'components-overview',
      label: 'Overview',
      items: [{ label: 'All Components', href: '/components' }],
    },
    ...COMPONENT_GROUPS.map((group) => ({
      id: group.id,
      label: group.label,
      items: COMPONENT_ITEMS.filter((item) => item.group === group.id).map((item) => ({
        label: item.title,
        href: `/components/${item.slug}`,
      })),
    })),
  ];
}

export function buildBlocksSidebar(): readonly DocsSidebarGroup[] {
  return [
    {
      id: 'blocks-overview',
      label: 'Overview',
      items: [{ label: 'All Blocks', href: '/blocks' }],
    },
    ...BLOCK_SCENES.map((scene) => ({
      id: scene.id,
      label: scene.label,
      items: BLOCK_ITEMS.filter((item) => item.group === scene.id).map((item) => ({
        label: item.title,
        href: `/blocks/${item.slug}`,
      })),
    })),
  ];
}

export function ItemDetailView({ item, renderLink }: ItemDetailViewProps): ReactElement {
  useDocsMobileNavRegistration();
  const { mobileNavOpen, setMobileNavOpen } = useSiteState();

  const isComponent = item.kind === 'component';
  const sectionLabel = isComponent ? 'Components' : 'Blocks';
  const sectionHref = isComponent ? '/components' : '/blocks';
  const routePath = `${sectionHref}/${item.slug}`;
  const sidebarGroups = isComponent ? buildComponentsSidebar() : buildBlocksSidebar();
  const { prev, next } = getAdjacentPagination(item);
  const toc = buildDetailToc(item);
  const demoEntry = getDemoEntry(item.slug);
  const PrimaryDemo = demoEntry?.primary;
  const primaryCode = item.examples[0]?.code ?? '';

  return (
    <DocsLayout
      title={item.title}
      description={item.summary}
      prose={false}
      contentWidth="wide"
      hideMobileBar
      mobileNavOpen={mobileNavOpen}
      onMobileNavOpenChange={setMobileNavOpen}
      mobileSheetTopSlot={<DocsMobileSheetTop currentHref={routePath} />}
      headerActions={<PageMdActions routePath={routePath} />}
      breadcrumbs={
        <DocsBreadcrumbs
          renderLink={renderLink}
          items={[
            { label: 'Home', href: '/' },
            { label: sectionLabel, href: sectionHref },
            { label: item.title, href: null },
          ]}
        />
      }
      sidebar={
        <DocsSidebar
          groups={sidebarGroups}
          currentHref={routePath}
          ariaLabel={`${sectionLabel} navigation`}
          renderLink={renderLink}
        />
      }
      pagination={<DocsPagination prev={prev} next={next} renderLink={renderLink} />}
      toc={toc}
      labels={{ sidebarTitle: sectionLabel }}
    >
      <div className="flex flex-col gap-12">
        <section id="preview" className="scroll-mt-20 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">Preview</h2>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="outline" className="font-mono text-xs">
                {item.registryType}
              </Badge>
              {item.scope !== undefined ? (
                <Badge variant="secondary" className="text-xs">
                  {item.scope === 'kit' ? 'Full Page Kit' : 'Standalone Module'}
                </Badge>
              ) : null}
            </div>
          </div>

          <DemoStage
            slug={item.slug}
            title={item.title}
            code={primaryCode}
            previewMode={item.previewMode}
          >
            {PrimaryDemo !== undefined ? <PrimaryDemo /> : null}
          </DemoStage>
        </section>

        <section id="installation" className="scroll-mt-20 space-y-4">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">Installation</h2>

          <DocsTabs
            items={[
              { value: 'pnpm', label: 'pnpm' },
              { value: 'npx', label: 'npx' },
              { value: 'bunx', label: 'bunx' },
            ]}
          >
            <DocsTabItem value="pnpm">
              <CodeBlock data-title="Terminal" data-lang="bash" className="my-0">
                <code>{`pnpm dlx shadcn@latest add ${item.installUrl}`}</code>
              </CodeBlock>
            </DocsTabItem>
            <DocsTabItem value="npx">
              <CodeBlock data-title="Terminal" data-lang="bash" className="my-0">
                <code>{`npx shadcn@latest add ${item.installUrl}`}</code>
              </CodeBlock>
            </DocsTabItem>
            <DocsTabItem value="bunx">
              <CodeBlock data-title="Terminal" data-lang="bash" className="my-0">
                <code>{`bunx shadcn@latest add ${item.installUrl}`}</code>
              </CodeBlock>
            </DocsTabItem>
          </DocsTabs>

          <div className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="font-mono text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
                Registry Dependencies
              </p>
              {item.registryDependencies.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {item.registryDependencies.map((dependency) => {
                    const href = resolveRegistryDependencyHref(dependency);
                    const depClassName =
                      'inline-flex items-center rounded-md border border-border bg-muted/50 px-2 py-0.5 font-mono text-xs text-foreground no-underline transition-colors hover:border-foreground/30 hover:bg-muted';
                    return renderLink !== undefined ? (
                      <span key={dependency}>
                        {renderLink({ href, className: depClassName, children: dependency })}
                      </span>
                    ) : (
                      <a key={dependency} href={href} className={depClassName}>
                        {dependency}
                      </a>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">None</p>
              )}
            </div>

            <div className="space-y-2">
              <p className="font-mono text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
                Package Dependencies
              </p>
              {item.dependencies.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {item.dependencies.map((pkg) => (
                    <Badge key={pkg} variant="secondary" className="font-mono text-xs">
                      {pkg}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">None</p>
              )}
            </div>
          </div>
        </section>

        {item.bundledModules !== undefined && item.bundledModules.length > 0 ? (
          <section id="bundled-modules" className="scroll-mt-20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
                Bundled Modules
              </h2>
              <Badge variant="outline" className="font-mono text-xs">
                {item.bundledModules.length} files
              </Badge>
            </div>
            <ul className="grid gap-2 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
              {item.bundledModules.map((modulePath) => (
                <li key={modulePath} className="min-w-0">
                  <code className="block truncate rounded bg-muted px-2 py-1 font-mono text-xs text-foreground">
                    {modulePath}
                  </code>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section id="examples" className="scroll-mt-20 space-y-6">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">Examples</h2>
          <div className="flex flex-col gap-6">
            {item.examples.map((example, index) => {
              const ExampleDemo =
                index === 0
                  ? item.previewMode === 'iframe-always'
                    ? undefined
                    : demoEntry?.primary
                  : demoEntry?.examples[index - 1];
              return (
                <div
                  key={example.id}
                  data-example-id={example.id}
                  className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5"
                >
                  <div>
                    <h3 className="text-base font-semibold text-foreground">{example.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{example.description}</p>
                  </div>
                  {ExampleDemo !== undefined ? (
                    <div className="flex min-h-24 items-center justify-center rounded-lg border border-border bg-background p-4">
                      <ExampleDemo />
                    </div>
                  ) : null}
                  <CodeBlock data-title={`${example.id}.tsx`} data-lang="tsx" className="my-0">
                    <code>{example.code}</code>
                  </CodeBlock>
                </div>
              );
            })}
          </div>
        </section>

        <section id="props" className="scroll-mt-20 space-y-6">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
            API &amp; Props
          </h2>
          <div className="flex flex-col gap-6">
            {item.apis.map((api) => (
              <div key={api.name} className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-mono text-base font-semibold text-foreground">{api.name}</h3>
                  {api.inherits !== undefined ? (
                    <span className="font-mono text-xs text-muted-foreground">
                      Inherits: {api.inherits}
                    </span>
                  ) : null}
                </div>
                <p className="text-sm text-muted-foreground">{api.description}</p>

                {api.props.length > 0 ? (
                  <ResponsiveTable label={`${api.name} props`}>
                    <thead>
                      <tr className="border-b border-border bg-muted/50 text-left text-xs text-muted-foreground">
                        <th className="px-3 py-2.5 font-medium">Prop</th>
                        <th className="px-3 py-2.5 font-medium">Type</th>
                        <th className="px-3 py-2.5 font-medium">Default</th>
                        <th className="px-3 py-2.5 font-medium">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {api.props.map((prop) => (
                        <tr key={prop.name} className="border-b border-border last:border-b-0">
                          <td className="px-3 py-2.5 font-mono text-xs font-medium text-foreground">
                            {prop.name}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">
                            {prop.type}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">
                            {prop.defaultValue ?? '—'}
                          </td>
                          <td className="px-3 py-2.5 text-sm text-muted-foreground">
                            {prop.description}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </ResponsiveTable>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <section id="accessibility" className="scroll-mt-20 space-y-5">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
            Accessibility
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-border bg-card p-4">
              <h3 className="font-mono text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                Roles &amp; Landmarks
              </h3>
              <ul className="list-disc space-y-1.5 pl-4 text-sm text-muted-foreground">
                {item.accessibility.roles.map((role) => (
                  <li key={role}>{role}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-card p-4">
              <h3 className="font-mono text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                ARIA Notes
              </h3>
              <ul className="list-disc space-y-1.5 pl-4 text-sm text-muted-foreground">
                {item.accessibility.ariaNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          </div>

          <ResponsiveTable label={`${item.title} keyboard interactions`}>
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs text-muted-foreground">
                <th className="px-3 py-2.5 font-medium">Key</th>
                <th className="px-3 py-2.5 font-medium">Behavior</th>
              </tr>
            </thead>
            <tbody>
              {item.accessibility.keyboard.map((binding) => (
                <tr key={binding.key} className="border-b border-border last:border-b-0">
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <Kbd>{binding.key}</Kbd>
                  </td>
                  <td className="px-3 py-2.5 text-sm text-muted-foreground">{binding.behavior}</td>
                </tr>
              ))}
            </tbody>
          </ResponsiveTable>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-border bg-card p-4">
              <h3 className="font-mono text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                Focus &amp; Reduced Motion
              </h3>
              <ul className="list-disc space-y-1.5 pl-4 text-sm text-muted-foreground">
                {item.accessibility.focusAndMotion.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-card p-4">
              <h3 className="font-mono text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                Narrow Screen Behavior
              </h3>
              <ul className="list-disc space-y-1.5 pl-4 text-sm text-muted-foreground">
                {item.accessibility.narrowScreenNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </DocsLayout>
  );
}
