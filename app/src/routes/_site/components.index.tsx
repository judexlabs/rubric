import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import type { MouseEvent, ReactElement, ReactNode } from 'react';
import { DocsCard, DocsCardGrid } from '@/components/rubric/docs/card-grid';
import { DocsBreadcrumbs } from '@/components/rubric/docs/docs-breadcrumbs';
import { DocsLayout } from '@/components/rubric/docs/docs-layout';
import { DocsSidebar } from '@/components/rubric/docs/docs-sidebar';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ComponentGroupId } from '~/catalog/catalog-types';
import { COMPONENT_GROUPS } from '~/catalog/groups';
import { COMPONENT_ITEMS } from '~/catalog/index';
import { DocsMobileSheetTop } from '~/components/design-system-sections';
import { buildComponentsSidebar } from '~/components/item-detail-view';
import { PageMdActions } from '~/components/page-md-actions';
import { SITE_ORIGIN } from '~/config/routes';
import { useDocsMobileNavRegistration, useSiteState } from '~/lib/site-state';

const VALID_COMPONENT_GROUPS = new Set<string>(COMPONENT_GROUPS.map((group) => group.id));

interface ComponentsSearchParams {
  readonly group?: ComponentGroupId;
}

type RenderIndexLink = (props: {
  readonly href: string;
  readonly className: string;
  readonly children: ReactNode;
  readonly 'aria-current'?: 'page';
  readonly onClick?: () => void;
}) => ReactElement;

interface ComponentsIndexViewProps {
  readonly activeGroup?: ComponentGroupId;
  readonly onSelectGroup?: (group: ComponentGroupId | undefined) => void;
  readonly renderLink?: RenderIndexLink;
}

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function parseComponentGroupParam(raw: unknown): ComponentGroupId | undefined {
  if (typeof raw !== 'string') {
    return undefined;
  }
  return VALID_COMPONENT_GROUPS.has(raw) ? (raw as ComponentGroupId) : undefined;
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

export const Route = createFileRoute('/_site/components/')({
  validateSearch: (search: Record<string, unknown>): ComponentsSearchParams => ({
    group: parseComponentGroupParam(search.group),
  }),
  head: () => ({
    meta: [
      { title: 'Components — Rubric' },
      {
        name: 'description',
        content:
          'Browse 20 standalone Layer 1 UI primitives built on @base-ui/react, Motion, and pure neutral OKLCH tokens across five functional groups.',
      },
    ],
    links: [
      { rel: 'canonical', href: `${SITE_ORIGIN}/components` },
      { rel: 'alternate', type: 'text/markdown', href: '/components.md' },
    ],
  }),
  component: ComponentsIndexRouteComponent,
});

function ComponentsIndexRouteComponent(): ReactElement {
  const { group } = Route.useSearch();
  const navigate = useNavigate();

  const handleSelectGroup = (nextGroup: ComponentGroupId | undefined): void => {
    void navigate({
      to: '/components',
      search: nextGroup !== undefined ? { group: nextGroup } : {},
    });
  };

  return (
    <ComponentsIndexView
      activeGroup={group}
      onSelectGroup={handleSelectGroup}
      renderLink={renderRouterLink}
    />
  );
}

export function ComponentsIndexView({
  activeGroup,
  onSelectGroup,
  renderLink,
}: ComponentsIndexViewProps): ReactElement {
  useDocsMobileNavRegistration();
  const { mobileNavOpen, setMobileNavOpen } = useSiteState();

  const visibleGroups =
    activeGroup !== undefined
      ? COMPONENT_GROUPS.filter((group) => group.id === activeGroup)
      : COMPONENT_GROUPS;

  return (
    <DocsLayout
      title="Components"
      description={`Browse all ${COMPONENT_ITEMS.length} Layer 1 UI primitives built on @base-ui/react, Motion, and pure neutral OKLCH tokens.`}
      prose={false}
      contentWidth="wide"
      toc={[]}
      hideMobileBar
      mobileNavOpen={mobileNavOpen}
      onMobileNavOpenChange={setMobileNavOpen}
      mobileSheetTopSlot={<DocsMobileSheetTop currentHref="/components" />}
      headerActions={<PageMdActions routePath="/components" />}
      breadcrumbs={
        <DocsBreadcrumbs
          renderLink={renderLink}
          items={[
            { label: 'Home', href: '/' },
            { label: 'Components', href: null },
          ]}
        />
      }
      sidebar={
        <DocsSidebar
          groups={buildComponentsSidebar()}
          currentHref="/components"
          ariaLabel="Components navigation"
          renderLink={renderLink}
        />
      }
      labels={{ sidebarTitle: 'Components' }}
    >
      <div className="flex flex-col gap-10">
        <nav aria-label="Filter components by group" className="flex flex-wrap items-center gap-2">
          <a
            href="/components"
            aria-current={activeGroup === undefined ? 'page' : undefined}
            onClick={(event) => {
              if (onSelectGroup !== undefined && isPlainLeftClick(event)) {
                event.preventDefault();
                onSelectGroup(undefined);
              }
            }}
            className={cn(
              buttonVariants({
                variant: activeGroup === undefined ? 'default' : 'outline',
                size: 'sm',
              }),
            )}
          >
            All ({COMPONENT_ITEMS.length})
          </a>
          {COMPONENT_GROUPS.map((group) => {
            const count = COMPONENT_ITEMS.filter((item) => item.group === group.id).length;
            const isSelected = activeGroup === group.id;
            return (
              <a
                key={group.id}
                href={`/components?group=${group.id}`}
                aria-current={isSelected ? 'page' : undefined}
                onClick={(event) => {
                  if (onSelectGroup !== undefined && isPlainLeftClick(event)) {
                    event.preventDefault();
                    onSelectGroup(group.id);
                  }
                }}
                className={cn(
                  buttonVariants({
                    variant: isSelected ? 'default' : 'outline',
                    size: 'sm',
                  }),
                )}
              >
                {group.label} ({count})
              </a>
            );
          })}
        </nav>

        <div className="flex flex-col gap-10">
          {visibleGroups.map((group) => {
            const groupItems = COMPONENT_ITEMS.filter((item) => item.group === group.id);
            return (
              <section key={group.id} id={group.id} className="scroll-mt-20 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
                      {group.label}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">{group.description}</p>
                  </div>
                  <Badge variant="outline" className="font-mono text-xs">
                    {groupItems.length} components
                  </Badge>
                </div>

                <DocsCardGrid className="my-0">
                  {groupItems.map((item) => (
                    <DocsCard
                      key={item.slug}
                      title={item.title}
                      description={item.summary}
                      href={`/components/${item.slug}`}
                      renderLink={renderLink}
                    />
                  ))}
                </DocsCardGrid>
              </section>
            );
          })}
        </div>
      </div>
    </DocsLayout>
  );
}
