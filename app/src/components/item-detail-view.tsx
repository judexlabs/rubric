'use client';

import type { ReactElement } from 'react';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import { DocsBreadcrumbs } from '@/components/rubric/docs/docs-breadcrumbs';
import { DocsLayout } from '@/components/rubric/docs/docs-layout';
import { DocsPagination, type DocsPaginationItem } from '@/components/rubric/docs/docs-pagination';
import { DocsSidebar, type DocsSidebarGroup } from '@/components/rubric/docs/docs-sidebar';
import type { DocsTocEntry } from '@/components/rubric/docs/docs-toc';
import { ResponsiveTable } from '@/components/rubric/docs/responsive-table';
import { Badge } from '@/components/ui/badge';
import { Kbd } from '@/components/ui/kbd';
import { plainResult } from '@/lib/code-tokens/result';
import type { EnrichedCatalogItem } from '~/catalog/catalog-types';
import { getDemoEntry } from '~/catalog/demos/index';
import { BLOCK_SCENES, COMPONENT_GROUPS } from '~/catalog/groups';
import type { CatalogHighlightBundle } from '~/catalog/highlight-bundle-types';
import { BLOCK_ITEMS, COMPONENT_ITEMS } from '~/catalog/index';
import { DemoStage } from '~/components/demo-stage';
import { ItemInstallSection, type RenderDetailLink } from '~/components/item-install-section';
import { DocsMobileSheetTop } from '~/components/site-shell';
import { PageMdActions } from '~/components/page-md-actions';
import { useDocsMobileNavRegistration, useSiteState } from '~/lib/site-state';

interface ItemDetailViewProps {
  readonly item: EnrichedCatalogItem;
  readonly highlights?: CatalogHighlightBundle;
  readonly renderLink?: RenderDetailLink;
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

export function ItemDetailView({
  item,
  highlights,
  renderLink,
}: ItemDetailViewProps): ReactElement {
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
  const primaryExample = item.examples[0];
  const primaryCode = primaryExample?.code ?? '';
  const primaryTokens =
    primaryExample !== undefined &&
    highlights !== undefined &&
    Object.hasOwn(highlights.examples, primaryExample.id)
      ? highlights.examples[primaryExample.id]
      : undefined;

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
            tokens={primaryTokens}
            previewMode={item.previewMode}
          >
            {PrimaryDemo !== undefined ? <PrimaryDemo /> : null}
          </DemoStage>
        </section>

        <ItemInstallSection
          item={item}
          installTokens={highlights?.install}
          renderLink={renderLink}
        />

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
              const exampleTokens =
                highlights !== undefined && Object.hasOwn(highlights.examples, example.id)
                  ? highlights.examples[example.id]
                  : undefined;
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
                  <CodeBlock
                    data-title={`${example.id}.tsx`}
                    data-lang="tsx"
                    tokens={exampleTokens ?? plainResult(example.code, 'tsx')}
                    className="my-0"
                  />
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
