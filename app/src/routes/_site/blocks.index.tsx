import { Link, createFileRoute } from '@tanstack/react-router';
import type { ReactElement, ReactNode } from 'react';
import { DocsCard, DocsCardGrid } from '@/components/rubric/docs/card-grid';
import { DocsBreadcrumbs } from '@/components/rubric/docs/docs-breadcrumbs';
import { DocsLayout } from '@/components/rubric/docs/docs-layout';
import { DocsSidebar } from '@/components/rubric/docs/docs-sidebar';
import { Badge } from '@/components/ui/badge';
import { BLOCK_SCENES } from '~/catalog/groups';
import { BLOCK_ITEMS } from '~/catalog/index';
import { DocsMobileSheetTop } from '~/components/site-shell';
import { buildBlocksSidebar } from '~/components/item-detail-view';
import { PageMdActions } from '~/components/page-md-actions';
import { SITE_ORIGIN } from '~/config/routes';
import { useDocsMobileNavRegistration, useSiteState } from '~/lib/site-state';

type RenderIndexLink = (props: {
  readonly href: string;
  readonly className: string;
  readonly children: ReactNode;
  readonly 'aria-current'?: 'page';
  readonly onClick?: () => void;
}) => ReactElement;

interface BlocksIndexViewProps {
  readonly renderLink?: RenderIndexLink;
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

export const Route = createFileRoute('/_site/blocks/')({
  head: () => ({
    meta: [
      { title: 'Blocks — Rubric' },
      {
        name: 'description',
        content:
          'Composable Layer 2 scene modules spanning Documentation and Application scenes—including the 16-file Documentation Kit, Application Sidebar, and Data Table.',
      },
    ],
    links: [
      { rel: 'canonical', href: `${SITE_ORIGIN}/blocks` },
      { rel: 'alternate', type: 'text/markdown', href: '/blocks.md' },
    ],
  }),
  component: BlocksIndexRouteComponent,
});

function BlocksIndexRouteComponent(): ReactElement {
  return <BlocksIndexView renderLink={renderRouterLink} />;
}

export function BlocksIndexView({ renderLink }: BlocksIndexViewProps): ReactElement {
  useDocsMobileNavRegistration();
  const { mobileNavOpen, setMobileNavOpen } = useSiteState();

  return (
    <DocsLayout
      title="Blocks"
      description={`Explore ${BLOCK_ITEMS.length} composable Layer 2 modules organized by application scene—install a full page kit or individual standalone modules.`}
      prose={false}
      contentWidth="wide"
      toc={[]}
      hideMobileBar
      mobileNavOpen={mobileNavOpen}
      onMobileNavOpenChange={setMobileNavOpen}
      mobileSheetTopSlot={<DocsMobileSheetTop currentHref="/blocks" />}
      headerActions={<PageMdActions routePath="/blocks" />}
      breadcrumbs={
        <DocsBreadcrumbs
          renderLink={renderLink}
          items={[
            { label: 'Home', href: '/' },
            { label: 'Blocks', href: null },
          ]}
        />
      }
      sidebar={
        <DocsSidebar
          groups={buildBlocksSidebar()}
          currentHref="/blocks"
          ariaLabel="Blocks navigation"
          renderLink={renderLink}
        />
      }
      labels={{ sidebarTitle: 'Blocks' }}
    >
      <div className="flex flex-col gap-10">
        {BLOCK_SCENES.map((scene) => {
          const sceneItems = BLOCK_ITEMS.filter((item) => item.group === scene.id);
          const kits = sceneItems.filter((item) => item.scope === 'kit');
          const modules = sceneItems.filter((item) => item.scope !== 'kit');

          return (
            <section key={scene.id} id={scene.id} className="scroll-mt-20 space-y-6">
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
                  {scene.label}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{scene.description}</p>
              </div>

              {kits.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h3 className="font-mono text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                      Full Page Kit
                    </h3>
                    <Badge variant="secondary" className="text-xs">
                      Complete shell
                    </Badge>
                  </div>

                  <DocsCardGrid className="my-0 sm:grid-cols-1">
                    {kits.map((item) => (
                      <DocsCard
                        key={item.slug}
                        title={item.title}
                        description={item.summary}
                        href={`/blocks/${item.slug}`}
                        renderLink={renderLink}
                      >
                        {item.bundledModules !== undefined ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="font-mono text-xs">
                              {item.bundledModules.length} bundled files
                            </Badge>
                            <Badge variant="outline" className="font-mono text-xs">
                              {item.registryDependencies.length} @rubric dependencies
                            </Badge>
                          </div>
                        ) : null}
                      </DocsCard>
                    ))}
                  </DocsCardGrid>
                </div>
              ) : null}

              {modules.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h3 className="font-mono text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                      Standalone Modules
                    </h3>
                    <Badge variant="outline" className="font-mono text-xs">
                      {modules.length} {modules.length === 1 ? 'module' : 'modules'}
                    </Badge>
                  </div>

                  <DocsCardGrid className="my-0">
                    {modules.map((item) => (
                      <DocsCard
                        key={item.slug}
                        title={item.title}
                        description={item.summary}
                        href={`/blocks/${item.slug}`}
                        renderLink={renderLink}
                      />
                    ))}
                  </DocsCardGrid>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </DocsLayout>
  );
}
