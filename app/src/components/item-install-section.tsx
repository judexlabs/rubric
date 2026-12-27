'use client';

import type { ReactElement, ReactNode } from 'react';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import { DocsTabItem, DocsTabs } from '@/components/rubric/docs/docs-tabs';
import { Steps } from '@/components/rubric/docs/steps';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { plainResult } from '@/lib/code-tokens/result';
import type { EnrichedCatalogItem } from '~/catalog/catalog-types';
import type { CatalogHighlightBundle } from '~/catalog/highlight-bundle-types';
import { getBlockBySlug, getComponentBySlug } from '~/catalog/index';
import { getDependencyInstallCommands, getInstallCommands } from '~/catalog/install-commands';
import { ManualCodeViewer } from '~/components/manual-code-viewer';

export type RenderDetailLink = (props: {
  readonly href: string;
  readonly className: string;
  readonly children: ReactNode;
  readonly 'aria-current'?: 'page';
  readonly rel?: 'prev' | 'next';
  readonly onClick?: () => void;
}) => ReactElement;

interface ItemInstallSectionProps {
  readonly item: EnrichedCatalogItem;
  readonly installTokens?: CatalogHighlightBundle['install'];
  readonly manualTokens?: CatalogHighlightBundle['manual'];
  readonly renderLink?: RenderDetailLink;
}

const REGISTRY_DEP_FALLBACK_ROUTES: Readonly<Record<string, string>> = {
  style: '/design-system#colors',
  'theme-paper': '/design-system#colors',
  motion: '/design-system#motion',
  theme: '/docs#theming-density',
  'use-mobile': '/docs#cli-setup',
  utils: '/docs#cli-setup',
  'code-tokens': '/docs#code-highlighting',
  highlight: '/docs#code-highlighting',
  'rehype-code': '/docs#code-highlighting',
};

const DEPENDENCY_LINK_CLASS =
  'inline-flex min-h-6 items-center rounded-md border border-border bg-muted/50 px-2 py-0.5 font-mono text-xs text-foreground no-underline transition-colors hover:border-foreground/30 hover:bg-muted';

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

function RegistryDependencyLinks({
  dependencies,
  renderLink,
}: {
  readonly dependencies: readonly string[];
  readonly renderLink?: RenderDetailLink;
}): ReactElement {
  return (
    <div className="flex flex-wrap gap-1.5">
      {dependencies.map((dependency) => {
        const href = resolveRegistryDependencyHref(dependency);
        return renderLink !== undefined ? (
          <span key={dependency}>
            {renderLink({ href, className: DEPENDENCY_LINK_CLASS, children: dependency })}
          </span>
        ) : (
          <a key={dependency} href={href} className={DEPENDENCY_LINK_CLASS}>
            {dependency}
          </a>
        );
      })}
    </div>
  );
}

export function ItemInstallSection({
  item,
  installTokens,
  manualTokens,
  renderLink,
}: ItemInstallSectionProps): ReactElement {
  const commands = getInstallCommands(item.installUrl);
  const depCommands = getDependencyInstallCommands(item.dependencies);

  return (
    <section id="installation" className="scroll-mt-20 space-y-4">
      <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">Installation</h2>

      <Tabs defaultValue="command" className="gap-4">
        <TabsList>
          <TabsTrigger value="command">Command</TabsTrigger>
          <TabsTrigger value="manual">Manual</TabsTrigger>
        </TabsList>

        <TabsContent value="command" className="space-y-4">
          <DocsTabs
            className="my-0"
            items={[
              { value: 'pnpm', label: 'pnpm' },
              { value: 'npx', label: 'npx' },
              { value: 'bunx', label: 'bunx' },
            ]}
          >
            <DocsTabItem value="pnpm">
              <CodeBlock
                data-title="Terminal"
                data-lang="bash"
                tokens={installTokens?.pnpm ?? plainResult(commands.pnpm, 'bash')}
                className="my-0"
              />
            </DocsTabItem>
            <DocsTabItem value="npx">
              <CodeBlock
                data-title="Terminal"
                data-lang="bash"
                tokens={installTokens?.npm ?? plainResult(commands.npm, 'bash')}
                className="my-0"
              />
            </DocsTabItem>
            <DocsTabItem value="bunx">
              <CodeBlock
                data-title="Terminal"
                data-lang="bash"
                tokens={installTokens?.bun ?? plainResult(commands.bun, 'bash')}
                className="my-0"
              />
            </DocsTabItem>
          </DocsTabs>

          <div className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="font-mono text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
                Registry Dependencies
              </p>
              {item.registryDependencies.length > 0 ? (
                <RegistryDependencyLinks
                  dependencies={item.registryDependencies}
                  renderLink={renderLink}
                />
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
        </TabsContent>

        <TabsContent value="manual">
          <Steps className="my-0">
            <ol>
              {depCommands !== null ? (
                <li className="min-w-0 space-y-3">
                  <h3 className="text-sm font-semibold text-foreground">
                    Install the following dependencies
                  </h3>
                  <DocsTabs
                    className="my-0"
                    items={[
                      { value: 'pnpm', label: 'pnpm' },
                      { value: 'npm', label: 'npm' },
                      { value: 'bun', label: 'bun' },
                    ]}
                  >
                    <DocsTabItem value="pnpm">
                      <CodeBlock
                        data-title="Terminal"
                        data-lang="bash"
                        tokens={
                          manualTokens?.dependencies?.pnpm ?? plainResult(depCommands.pnpm, 'bash')
                        }
                        className="my-0"
                      />
                    </DocsTabItem>
                    <DocsTabItem value="npm">
                      <CodeBlock
                        data-title="Terminal"
                        data-lang="bash"
                        tokens={
                          manualTokens?.dependencies?.npm ?? plainResult(depCommands.npm, 'bash')
                        }
                        className="my-0"
                      />
                    </DocsTabItem>
                    <DocsTabItem value="bun">
                      <CodeBlock
                        data-title="Terminal"
                        data-lang="bash"
                        tokens={
                          manualTokens?.dependencies?.bun ?? plainResult(depCommands.bun, 'bash')
                        }
                        className="my-0"
                      />
                    </DocsTabItem>
                  </DocsTabs>
                </li>
              ) : null}

              {item.registryDependencies.length > 0 ? (
                <li className="min-w-0 space-y-2.5">
                  <h3 className="text-sm font-semibold text-foreground">
                    Add required Rubric dependencies
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Make sure these registry modules are already available in your project:
                  </p>
                  <RegistryDependencyLinks
                    dependencies={item.registryDependencies}
                    renderLink={renderLink}
                  />
                </li>
              ) : null}

              <li className="min-w-0 space-y-3">
                <h3 className="text-sm font-semibold text-foreground">
                  Copy and paste the following code into your project
                </h3>
                <ManualCodeViewer files={manualTokens?.files} fallbackFiles={item.manualFiles} />
              </li>

              <li className="min-w-0 space-y-1.5">
                <h3 className="text-sm font-semibold text-foreground">
                  Update the import paths to match your project setup
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Adjust aliases such as{' '}
                  <code className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
                    @/components/ui/*
                  </code>
                  ,{' '}
                  <code className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
                    @/components/rubric/*
                  </code>
                  , and{' '}
                  <code className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
                    @/lib/*
                  </code>{' '}
                  to match your{' '}
                  <code className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
                    tsconfig.json
                  </code>{' '}
                  configuration.
                </p>
              </li>
            </ol>
          </Steps>
        </TabsContent>
      </Tabs>
    </section>
  );
}
