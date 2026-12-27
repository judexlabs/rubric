import { Link, createFileRoute, useRouterState } from '@tanstack/react-router';
import { BlocksIcon, ComponentIcon, FileTextIcon, PaletteIcon } from 'lucide-react';
import { useCallback, type ReactElement, type ReactNode } from 'react';
import { Callout } from '@/components/rubric/docs/callout';
import { DocsCard, DocsCardGrid } from '@/components/rubric/docs/card-grid';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import { DocsBreadcrumbs } from '@/components/rubric/docs/docs-breadcrumbs';
import { DocsLayout } from '@/components/rubric/docs/docs-layout';
import { DocsSidebar, type DocsSidebarGroup } from '@/components/rubric/docs/docs-sidebar';
import { DocsTabItem, DocsTabs } from '@/components/rubric/docs/docs-tabs';
import type { DocsTocEntry } from '@/components/rubric/docs/docs-toc';
import { ResponsiveTable } from '@/components/rubric/docs/responsive-table';
import { Steps } from '@/components/rubric/docs/steps';
import { plainResult } from '@/lib/code-tokens/result';
import {
  RUBRIC_TOKEN_KINDS,
  type RubricHighlightResult,
  type RubricToken,
  type RubricTokenKind,
  type RubricTokenLine,
} from '@/lib/code-tokens/types';
import docsHighlights from '~/catalog/docs-highlighted.json';
import { DOCS_CODE_SNIPPETS, type DocsCodeSnippetId } from '~/catalog/docs-snippets';
import { DocsMobileSheetTop } from '~/components/site-shell';
import { PageMdActions } from '~/components/page-md-actions';
import { SITE_ORIGIN } from '~/config/routes';
import { useActiveSection } from '~/lib/use-active-section';
import { useDocsMobileNavRegistration, useSiteState } from '~/lib/site-state';

const DOCS_TOC: readonly DocsTocEntry[] = [
  { id: 'cli-setup', text: 'CLI Setup & Installation', depth: 2 },
  { id: 'theming-density', text: 'Theme & Density Runtime', depth: 2 },
  { id: 'motion-provider', text: 'Motion Provider', depth: 2 },
  { id: 'code-highlighting', text: 'Code Highlighting', depth: 2 },
  { id: 'agent-mirrors', text: 'Agent Markdown Mirrors', depth: 2 },
];

const DOCS_SECTION_IDS: readonly string[] = DOCS_TOC.map((entry) => entry.id);

type RenderSidebarLink = (props: {
  readonly href: string;
  readonly className: string;
  readonly children: ReactNode;
  readonly 'aria-current'?: 'page';
  readonly onClick?: () => void;
}) => ReactElement;

interface DocsGuideViewProps {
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

const DOCS_SIDEBAR_GROUPS: readonly DocsSidebarGroup[] = [
  {
    id: 'guides',
    label: 'Guides',
    items: [
      { label: 'CLI Setup & Installation', href: '/docs#cli-setup' },
      { label: 'Theme & Density Runtime', href: '/docs#theming-density' },
      { label: 'Motion Provider', href: '/docs#motion-provider' },
      { label: 'Code Highlighting', href: '/docs#code-highlighting' },
      { label: 'Agent Markdown Mirrors', href: '/docs#agent-mirrors' },
    ],
  },
  {
    id: 'reference',
    label: 'Reference',
    items: [
      { label: 'Design System', href: '/design-system' },
      { label: 'Components', href: '/components' },
      { label: 'Blocks', href: '/blocks' },
    ],
  },
];

const MIRROR_ENDPOINTS = [
  { path: '/llms.txt', purpose: 'Compact machine-readable registry index (< 150 lines).' },
  { path: '/index.md', purpose: 'Portal overview, quick start commands, and site map.' },
  { path: '/design-system.md', purpose: 'All 26 OKLCH tokens, density, motion, and invariants.' },
  { path: '/components.md', purpose: 'Component catalog index plus /components/{slug}.md.' },
  { path: '/blocks.md', purpose: 'Block catalog index plus /blocks/{slug}.md.' },
  { path: '/docs.md', purpose: 'Complete setup guide in plain UTF-8 Markdown.' },
] as const;

const TOKEN_KIND_SET: ReadonlySet<string> = new Set(RUBRIC_TOKEN_KINDS);

function isTokenKind(value: string): value is RubricTokenKind {
  return TOKEN_KIND_SET.has(value);
}

function parseHighlightResult(value: unknown): RubricHighlightResult | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }
  if (!('lang' in value) || typeof value.lang !== 'string') {
    return undefined;
  }
  if (!('lines' in value) || !Array.isArray(value.lines)) {
    return undefined;
  }
  const lines: RubricTokenLine[] = [];
  for (const rawLine of value.lines) {
    if (!Array.isArray(rawLine)) {
      return undefined;
    }
    const line: RubricToken[] = [];
    for (const rawToken of rawLine) {
      if (
        !Array.isArray(rawToken) ||
        rawToken.length !== 2 ||
        typeof rawToken[0] !== 'string' ||
        typeof rawToken[1] !== 'string' ||
        !isTokenKind(rawToken[1])
      ) {
        return undefined;
      }
      line.push([rawToken[0], rawToken[1]]);
    }
    lines.push(line);
  }
  return { lang: value.lang, lines };
}

function parseDocsHighlights(raw: object): ReadonlyMap<string, RubricHighlightResult> {
  const map = new Map<string, RubricHighlightResult>();
  for (const [key, value] of Object.entries(raw)) {
    const parsed = parseHighlightResult(value);
    if (parsed !== undefined) {
      map.set(key, parsed);
    }
  }
  return map;
}

const DOCS_HIGHLIGHTS = parseDocsHighlights(docsHighlights);

function getDocsTokens(id: DocsCodeSnippetId): RubricHighlightResult {
  const snippet = DOCS_CODE_SNIPPETS[id];
  return DOCS_HIGHLIGHTS.get(id) ?? plainResult(snippet.code, snippet.lang);
}

export const Route = createFileRoute('/_site/docs')({
  head: () => ({
    meta: [
      { title: 'Documentation — Rubric' },
      {
        name: 'description',
        content:
          'Install @rubric components via shadcn CLI, configure ThemeProvider and compact density, apply Motion presets, and read Agent Markdown mirrors.',
      },
    ],
    links: [
      { rel: 'canonical', href: `${SITE_ORIGIN}/docs` },
      { rel: 'alternate', type: 'text/markdown', href: '/docs.md' },
    ],
  }),
  component: DocsRouteComponent,
});

function DocsRouteComponent(): ReactElement {
  const activeHash = useRouterState({ select: (state) => state.location.hash });
  return <DocsGuideView activeHash={activeHash} renderLink={renderRouterLink} />;
}

export function DocsGuideView({ activeHash, renderLink }: DocsGuideViewProps): ReactElement {
  useDocsMobileNavRegistration();
  const { mobileNavOpen, setMobileNavOpen } = useSiteState();
  const { activeId, selectSection } = useActiveSection(DOCS_SECTION_IDS, activeHash);

  const handleSidebarLink = useCallback<RenderSidebarLink>(
    ({ href, className, children, 'aria-current': ariaCurrent, onClick }) => {
      if (href.startsWith('/docs#')) {
        const sectionId = href.slice('/docs#'.length);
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
      title="Documentation"
      description="Install @rubric components with the shadcn CLI, configure ThemeProvider and compact density, apply Motion presets, and consume deterministic Agent Markdown mirrors."
      prose
      hideMobileBar
      mobileNavOpen={mobileNavOpen}
      onMobileNavOpenChange={setMobileNavOpen}
      mobileSheetTopSlot={<DocsMobileSheetTop currentHref="/docs" />}
      headerActions={<PageMdActions routePath="/docs" />}
      breadcrumbs={
        <DocsBreadcrumbs
          renderLink={renderLink}
          items={[
            { label: 'Home', href: '/' },
            { label: 'Docs', href: null },
          ]}
        />
      }
      sidebar={
        <DocsSidebar
          groups={DOCS_SIDEBAR_GROUPS}
          currentHref={`/docs#${activeId}`}
          ariaLabel="Documentation sections"
          renderLink={handleSidebarLink}
        />
      }
      toc={DOCS_TOC}
      labels={{ sidebarTitle: 'Documentation' }}
    >
      <h2 id="cli-setup">CLI Setup &amp; Installation</h2>
      <p>
        Rubric ships as a standalone shadcn-compatible registry built on <code>@base-ui/react</code>
        , <code>motion</code>, Tailwind CSS v4, and pure neutral OKLCH tokens. Shared libraries (
        <code>@rubric/utils</code>, <code>@rubric/motion</code>, <code>@rubric/theme</code>,{' '}
        <code>@rubric/use-mobile</code>) resolve automatically when required by a component.
      </p>

      <Steps>
        <ol>
          <li>
            <h3>Install the base OKLCH token layer</h3>
            <p>
              Start with <code>@rubric/style</code> to register semantic light/dark colors, density
              control variables, and <code>.rubric-*</code> component utilities.
            </p>
            <DocsTabs
              items={[
                { value: 'pnpm', label: 'pnpm' },
                { value: 'npx', label: 'npx' },
                { value: 'bunx', label: 'bunx' },
              ]}
            >
              <DocsTabItem value="pnpm">
                <CodeBlock
                  data-title={DOCS_CODE_SNIPPETS['install-pnpm'].title}
                  tokens={getDocsTokens('install-pnpm')}
                />
              </DocsTabItem>
              <DocsTabItem value="npx">
                <CodeBlock
                  data-title={DOCS_CODE_SNIPPETS['install-npx'].title}
                  tokens={getDocsTokens('install-npx')}
                />
              </DocsTabItem>
              <DocsTabItem value="bunx">
                <CodeBlock
                  data-title={DOCS_CODE_SNIPPETS['install-bunx'].title}
                  tokens={getDocsTokens('install-bunx')}
                />
              </DocsTabItem>
            </DocsTabs>
          </li>

          <li>
            <h3>Add UI primitives or composable blocks</h3>
            <p>
              Pull individual Layer 1 primitives or the 16-file Layer 2 Documentation Kit directly
              into your repository.
            </p>
            <CodeBlock
              data-title={DOCS_CODE_SNIPPETS['install-primitives'].title}
              tokens={getDocsTokens('install-primitives')}
            />
          </li>
        </ol>
      </Steps>

      <h2 id="theming-density">Theme &amp; Density Runtime</h2>
      <p>
        Wrap your application root in <code>ThemeProvider</code> from <code>@/lib/theme</code> and
        read or update <code>light</code>, <code>dark</code>, or <code>system</code> preferences
        with <code>useTheme()</code>. Dark mode tokens bind to both <code>.dark</code> and{' '}
        <code>[data-theme=&quot;dark&quot;]</code>.
      </p>

      <CodeBlock
        data-title={DOCS_CODE_SNIPPETS['app-providers'].title}
        tokens={getDocsTokens('app-providers')}
      />

      <ul>
        <li>
          Apply <code>data-preset=&quot;paper&quot;</code> on <code>&lt;html&gt;</code> to activate
          the warm Paper light and Obsidian dark palette from <code>@rubric/theme-paper</code>.
        </li>
        <li>
          Apply <code>data-density=&quot;compact&quot;</code> on <code>&lt;html&gt;</code> or any
          container to scale <code>--control-h-xs</code> through <code>--control-h-lg</code>{' '}
          automatically.
        </li>
        <li>
          Self-host <code>@fontsource-variable/inter</code> and{' '}
          <code>@fontsource-variable/jetbrains-mono</code>—avoid external font CDNs.
        </li>
      </ul>

      <h2 id="motion-provider">Motion Provider</h2>
      <p>
        <code>RubricMotionProvider</code> wraps{' '}
        <code>MotionConfig reducedMotion=&quot;user&quot;</code> and pairs with{' '}
        <code>useRubricTransition()</code> so every named preset in <code>RUBRIC_MOTION</code> (
        <code>snappy</code>, <code>tactile</code>, <code>sheet</code>, <code>fade</code>) falls back
        to a 10ms transition when <code>prefers-reduced-motion: reduce</code> is active.
      </p>

      <Callout type="tip" title="Overlay exit choreography">
        Interactive overlays (<code>Dialog</code>, <code>Sheet</code>, <code>DropdownMenu</code>,{' '}
        <code>Popover</code>, <code>Tooltip</code>) coordinate Base UI open state with Motion{' '}
        <code>AnimatePresence</code> via <code>useControllableOpen</code> and{' '}
        <code>OverlayOpenProvider</code>.
      </Callout>

      <h2 id="code-highlighting">Code Highlighting</h2>
      <p>
        Every highlighting path emits the same DOM contract (
        <code>&lt;code&gt;&lt;span data-line=&quot;&quot;&gt;...&lt;/span&gt;&lt;/code&gt;</code>)
        using semantic <code>.rc-*</code> classes styled by <code>--rubric-code-*</code> tokens from{' '}
        <code>@rubric/style</code> and <code>@rubric/theme-paper</code>—with zero inline{' '}
        <code>style=&quot;color:&quot;</code> attributes and zero runtime Shiki on static pages.
      </p>

      <h3>Install combinations</h3>
      <DocsTabs
        items={[
          { value: 'runtime', label: 'Runtime only' },
          { value: 'mdx', label: 'MDX' },
          { value: 'tokens', label: 'Pre-tokenized only' },
        ]}
      >
        <DocsTabItem value="runtime">
          <CodeBlock
            data-title={DOCS_CODE_SNIPPETS['highlight-install-runtime'].title}
            tokens={getDocsTokens('highlight-install-runtime')}
          />
        </DocsTabItem>
        <DocsTabItem value="mdx">
          <CodeBlock
            data-title={DOCS_CODE_SNIPPETS['highlight-install-mdx'].title}
            tokens={getDocsTokens('highlight-install-mdx')}
          />
        </DocsTabItem>
        <DocsTabItem value="tokens">
          <CodeBlock
            data-title={DOCS_CODE_SNIPPETS['highlight-install-tokens'].title}
            tokens={getDocsTokens('highlight-install-tokens')}
          />
        </DocsTabItem>
      </DocsTabs>

      <h3>MDX integration</h3>
      <p>
        Attach <code>rehypeRubricCode</code> to your unified pipeline and map <code>pre</code> to{' '}
        <code>CodeBlock</code> in MDX components.
      </p>
      <CodeBlock
        data-title={DOCS_CODE_SNIPPETS['mdx-pipeline'].title}
        tokens={getDocsTokens('mdx-pipeline')}
      />

      <h3>Server pre-tokenization</h3>
      <p>
        Call <code>highlightCode</code> in a server function, route loader, or build script, then
        pass the serializable <code>RubricHighlightResult</code> as <code>tokens</code> to{' '}
        <a href="/blocks/code-block">CodeBlock</a>.
      </p>
      <CodeBlock
        data-title={DOCS_CODE_SNIPPETS['server-pretokenize'].title}
        tokens={getDocsTokens('server-pretokenize')}
      />

      <p>
        For interactive editors or streaming output, render{' '}
        <a href="/blocks/live-code-block">LiveCodeBlock</a> or call <code>useHighlightedCode</code>{' '}
        from <code>@/lib/highlight/use-highlighted-code</code>.
      </p>

      <h2 id="agent-mirrors">Agent Markdown Mirrors</h2>
      <p>
        Every content page on Rubric publishes a deterministic UTF-8 Markdown mirror alongside its
        HTML route, plus a compact <a href="/llms.txt">/llms.txt</a> index for coding agents and CLI
        tooling.
      </p>

      <ResponsiveTable label="Agent Markdown endpoints">
        <thead>
          <tr>
            <th>Endpoint</th>
            <th>Purpose</th>
          </tr>
        </thead>
        <tbody>
          {MIRROR_ENDPOINTS.map((endpoint) => (
            <tr key={endpoint.path}>
              <td>
                <a href={endpoint.path} className="inline-flex min-h-6 items-center">
                  <code>{endpoint.path}</code>
                </a>
              </td>
              <td>{endpoint.purpose}</td>
            </tr>
          ))}
        </tbody>
      </ResponsiveTable>

      <DocsCardGrid>
        <DocsCard
          title="Design System"
          description="Inspect all 26 OKLCH tokens, density heights, and interactive motion springs."
          href="/design-system"
          icon={<PaletteIcon aria-hidden="true" />}
        />
        <DocsCard
          title="Components"
          description="Browse 60 Layer 1 UI primitives with live previews and accessibility tables."
          href="/components"
          icon={<ComponentIcon aria-hidden="true" />}
        />
        <DocsCard
          title="Blocks"
          description="Explore composable Layer 2 modules including the 16-file Docs Kit."
          href="/blocks"
          icon={<BlocksIcon aria-hidden="true" />}
        />
        <DocsCard
          title="llms.txt"
          description="Fetch the compact machine-readable index for coding agents."
          href="/llms.txt"
          icon={<FileTextIcon aria-hidden="true" />}
        />
      </DocsCardGrid>
    </DocsLayout>
  );
}
