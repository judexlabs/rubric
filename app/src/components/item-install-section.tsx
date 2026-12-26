import type { ReactElement, ReactNode } from 'react';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import { DocsTabItem, DocsTabs } from '@/components/rubric/docs/docs-tabs';
import { Badge } from '@/components/ui/badge';
import { plainResult } from '@/lib/code-tokens/result';
import type { EnrichedCatalogItem } from '~/catalog/catalog-types';
import type { CatalogHighlightBundle } from '~/catalog/highlight-bundle-types';
import { getBlockBySlug, getComponentBySlug } from '~/catalog/index';
import { getInstallCommands } from '~/catalog/install-commands';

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
  readonly renderLink?: RenderDetailLink;
}

const REGISTRY_DEP_FALLBACK_ROUTES: Readonly<Record<string, string>> = {
  style: '/design-system#colors',
  'theme-paper': '/design-system#colors',
  motion: '/design-system#motion',
  theme: '/docs#theming-density',
  utils: '/docs#cli-setup',
  'code-tokens': '/docs#code-highlighting',
  highlight: '/docs#code-highlighting',
  'rehype-code': '/docs#code-highlighting',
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

export function ItemInstallSection({
  item,
  installTokens,
  renderLink,
}: ItemInstallSectionProps): ReactElement {
  const commands = getInstallCommands(item.installUrl);

  return (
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
  );
}
