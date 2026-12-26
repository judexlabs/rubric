import { BookOpenIcon, SearchIcon } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { Callout } from '@/components/rubric/docs/callout';
import { DocsCard, DocsCardGrid } from '@/components/rubric/docs/card-grid';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import { DocsBreadcrumbs } from '@/components/rubric/docs/docs-breadcrumbs';
import { DocsLayout } from '@/components/rubric/docs/docs-layout';
import { DocsPagination } from '@/components/rubric/docs/docs-pagination';
import {
  DocsSearchDialog,
  type DocsSearchResult,
} from '@/components/rubric/docs/docs-search-dialog';
import { DocsSidebar, type DocsSidebarGroup } from '@/components/rubric/docs/docs-sidebar';
import { DocsTabItem, DocsTabs } from '@/components/rubric/docs/docs-tabs';
import { ResponsiveTable } from '@/components/rubric/docs/responsive-table';
import {
  normalizeSafeDocsUrl,
  renderSafeMarkedExcerpt,
} from '@/components/rubric/docs/search-helpers';
import { Steps } from '@/components/rubric/docs/steps';
import { ThemeSwitcher } from '@/components/rubric/docs/theme-switcher';
import { Button } from '@/components/ui/button';
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useTheme } from '@/lib/theme';

const SIDEBAR_GROUPS: readonly DocsSidebarGroup[] = [
  {
    id: 'guide',
    label: 'Getting Started',
    items: [
      { label: 'Install', href: '#docs-install' },
      { label: 'Primitives', href: '#docs-primitives' },
    ],
  },
];

const BREADCRUMBS = [
  { label: 'Docs', href: '#docs-install' },
  { label: 'Kit', href: null },
] as const;

const TAB_ITEMS = [
  { value: 'cards', label: 'Cards' },
  { value: 'table', label: 'Table' },
] as const;

const SEARCH_ENTRIES = [
  {
    id: 'install',
    title: 'Install @rubric/docs',
    badge: 'guide',
    url: '#docs-install',
    excerpt: 'Add the <mark>docs</mark> shell and MDX primitives in one command.',
  },
] as const;

function runMiniDocsSearch(query: string): Promise<readonly DocsSearchResult[]> {
  const needle = query.trim().toLowerCase();
  const matches = SEARCH_ENTRIES.filter(
    (item) => needle.length === 0 || item.title.toLowerCase().includes(needle),
  );
  return Promise.resolve(
    matches.map((item) => ({
      ...item,
      url: normalizeSafeDocsUrl(item.url) ?? '#docs-install',
      excerpt: renderSafeMarkedExcerpt(item.excerpt),
    })),
  );
}

function DocsShellPrimaryDemo(): ReactElement {
  const { theme, setTheme } = useTheme();
  const [activeHref, setActiveHref] = useState('#docs-install');
  const [searchOpen, setSearchOpen] = useState(false);

  const sidebar = (
    <DocsSidebar
      groups={SIDEBAR_GROUPS}
      currentHref={activeHref}
      renderLink={({ href, className, children, onClick, ...rest }) => (
        <a
          href={href}
          className={className}
          onClick={(event) => {
            event.preventDefault();
            setActiveHref(href);
            onClick?.();
          }}
          {...rest}
        >
          {children}
        </a>
      )}
    />
  );

  return (
    <div className="min-h-[32rem] w-full bg-background text-foreground">
      <DocsLayout
        title="Documentation Kit"
        description="Three-column shell with sidebar, TOC, safe search, and MDX primitives."
        sidebar={sidebar}
        toc={[
          { id: 'docs-install', text: 'Install', depth: 2 },
          { id: 'docs-primitives', text: 'Primitives', depth: 2 },
        ]}
        breadcrumbs={<DocsBreadcrumbs items={BREADCRUMBS} />}
        headerActions={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setSearchOpen(true)}>
              <SearchIcon className="size-3.5" aria-hidden="true" />
              Search
            </Button>
            <ThemeSwitcher value={theme} onValueChange={setTheme} />
          </>
        }
        pagination={
          <DocsPagination
            prev={{ label: 'Install', href: '#docs-install' }}
            next={{ label: 'Primitives', href: '#docs-primitives' }}
          />
        }
      >
        <h2 id="docs-install">Install</h2>
        <Steps>
          <ol>
            <li>
              Add the documentation block from the Rubric registry.
              <CodeBlock data-title="pnpm" data-lang="bash">
                <code>pnpm dlx shadcn@latest add https://rubric.judexlabs.com/r/docs.json</code>
              </CodeBlock>
            </li>
          </ol>
        </Steps>
        <Callout type="tip">DocsLayout pairs sticky sidebars with a mobile Sheet drawer.</Callout>
        <h2 id="docs-primitives">Primitives</h2>
        <DocsTabs items={TAB_ITEMS}>
          <DocsTabItem value="cards">
            <DocsCardGrid>
              <DocsCard
                title="DocsLayout"
                description="Three-column layout with TOC and pagination."
                icon={<BookOpenIcon aria-hidden="true" />}
              />
            </DocsCardGrid>
          </DocsTabItem>
          <DocsTabItem value="table">
            <ResponsiveTable label="Docs modules">
              <TableHeader>
                <TableRow>
                  <TableHead>Module</TableHead>
                  <TableHead>Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-mono text-xs">DocsLayout</TableCell>
                  <TableCell>Three-column shell</TableCell>
                </TableRow>
              </TableBody>
            </ResponsiveTable>
          </DocsTabItem>
        </DocsTabs>
      </DocsLayout>
      <DocsSearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onSearch={runMiniDocsSearch}
        onNavigate={setActiveHref}
      />
    </div>
  );
}

function DocsSearchAndPrimitivesDemo(): ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full max-w-lg items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
      <span className="text-sm text-muted-foreground">Launch the safe search dialog</span>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        <SearchIcon className="size-3.5" aria-hidden="true" />
        Open Search
      </Button>
      <DocsSearchDialog
        open={open}
        onOpenChange={setOpen}
        onSearch={runMiniDocsSearch}
        onNavigate={() => setOpen(false)}
      />
    </div>
  );
}

export const DOCS_DEMO = {
  primary: DocsShellPrimaryDemo,
  examples: [DocsSearchAndPrimitivesDemo],
} as const;
