import type { CatalogItemMeta } from '../../catalog-types.ts';

export const DOCS_META: CatalogItemMeta = {
  slug: 'docs',
  title: 'Documentation Kit',
  kind: 'block',
  group: 'documentation',
  scope: 'kit',
  summary:
    'Complete 16-file documentation shell and MDX component suite featuring DocsLayout, motion-bridged sidebar and TOC rails, safe search dialog, and theme switcher.',
  previewMode: 'iframe-always',
  bundledModules: [
    'registry/default/blocks/docs/callout.tsx',
    'registry/default/blocks/docs/docs-badge.tsx',
    'registry/default/blocks/docs/copy-button.tsx',
    'registry/default/blocks/docs/code-block.tsx',
    'registry/default/blocks/docs/steps.tsx',
    'registry/default/blocks/docs/docs-tabs.tsx',
    'registry/default/blocks/docs/card-grid.tsx',
    'registry/default/blocks/docs/responsive-table.tsx',
    'registry/default/blocks/docs/docs-breadcrumbs.tsx',
    'registry/default/blocks/docs/docs-pagination.tsx',
    'registry/default/blocks/docs/docs-sidebar.tsx',
    'registry/default/blocks/docs/docs-toc.tsx',
    'registry/default/blocks/docs/docs-layout.tsx',
    'registry/default/blocks/docs/search-helpers.ts',
    'registry/default/blocks/docs/docs-search-dialog.tsx',
    'registry/default/blocks/docs/theme-switcher.tsx',
  ],
  examples: [
    {
      id: 'docs-shell-layout',
      title: 'Documentation Shell',
      description:
        'Three-column DocsLayout with sticky sidebar, prose or wide article column, headerActions slot, mobile Sheet drawer, and desktop/mobile TOC.',
      code: `import { DocsBreadcrumbs } from '@/components/rubric/docs/docs-breadcrumbs';
import { DocsLayout } from '@/components/rubric/docs/docs-layout';
import { DocsPagination } from '@/components/rubric/docs/docs-pagination';
import { DocsSidebar } from '@/components/rubric/docs/docs-sidebar';
import { Button } from '@/components/ui/button';

export function DocsShellExample() {
  return (
    <DocsLayout
      title="Getting Started"
      description="Install Rubric components and configure pure neutral OKLCH tokens."
      headerActions={<Button variant="outline" size="sm">Copy Markdown</Button>}
      contentWidth="prose"
      prose
      toc={[
        { id: 'install', text: 'Installation', depth: 2 },
        { id: 'tokens', text: 'Design tokens', depth: 2 },
      ]}
      sidebar={
        <DocsSidebar
          currentHref="/docs"
          groups={[
            {
              id: 'guide',
              label: 'Guide',
              items: [{ label: 'Getting Started', href: '/docs' }],
            },
          ]}
        />
      }
      breadcrumbs={
        <DocsBreadcrumbs items={[{ label: 'Docs', href: '/docs' }, { label: 'Start', href: null }]} />
      }
      pagination={
        <DocsPagination prev={null} next={{ label: 'Design System', href: '/design-system' }} />
      }
    >
      <h2 id="install">Installation</h2>
      <p>Add @rubric/docs to scaffold the full documentation shell.</p>
    </DocsLayout>
  );
}`,
    },
    {
      id: 'search-and-mdx-primitives',
      title: 'Search Dialog & MDX Primitives',
      description:
        'Combine DocsSearchDialog with normalizeSafeDocsUrl, renderSafeMarkedExcerpt, Steps, DocsTabs, and DocsCardGrid.',
      code: `import { useState } from 'react';
import { DocsCard, DocsCardGrid } from '@/components/rubric/docs/card-grid';
import { DocsSearchDialog } from '@/components/rubric/docs/docs-search-dialog';
import { renderSafeMarkedExcerpt } from '@/components/rubric/docs/search-helpers';
import { Button } from '@/components/ui/button';

export function DocsSearchExample() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>Search docs</Button>
      <DocsSearchDialog
        open={open}
        onOpenChange={setOpen}
        onSearch={async (query) => [
          {
            id: 'button',
            url: '/components/button',
            title: 'Button',
            badge: 'Component',
            excerpt: renderSafeMarkedExcerpt(\`Matches <mark>\${query}</mark> in actions\`),
          },
        ]}
      />
      <DocsCardGrid>
        <DocsCard title="Components" description="20 Base UI primitives" href="/components" />
        <DocsCard title="Blocks" description="4 composable documentation modules" href="/blocks" />
      </DocsCardGrid>
    </>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'DocsLayout',
      description:
        'Responsive three-column documentation shell with desktop sticky sidebar, collapsible mobile Sheet drawer, optional headerActions, prose/wide layout modes, and automatic TOC column.',
      props: [
        {
          name: 'title',
          type: 'string',
          description: 'Primary H1 page heading rendered in the article header.',
        },
        {
          name: 'description',
          type: 'string',
          description: 'Optional lead summary rendered beneath the page title.',
        },
        {
          name: 'headerActions',
          type: 'ReactNode',
          description: 'Optional right-aligned action controls rendered in the article header row.',
        },
        {
          name: 'prose',
          type: 'boolean',
          defaultValue: 'true',
          description:
            'Wraps children in .rubric-prose typography rules when true; renders children directly when false.',
        },
        {
          name: 'contentWidth',
          type: "'prose' | 'wide'",
          defaultValue: "'prose'",
          description:
            'Selects max-w-[68ch] for reading prose or max-w-4xl for wide catalogs and interactive previews.',
        },
        {
          name: 'toc',
          type: 'readonly DocsTocEntry[]',
          description:
            'Heading entries rendered in the mobile collapsible TOC and xl desktop rail.',
        },
        {
          name: 'sidebar',
          type: 'ReactNode',
          description:
            'Sidebar tree rendered in both the desktop sticky aside and mobile Sheet drawer.',
        },
        {
          name: 'breadcrumbs',
          type: 'ReactNode',
          description: 'Optional DocsBreadcrumbs rendered above the article header.',
        },
        {
          name: 'pagination',
          type: 'ReactNode',
          description: 'Optional DocsPagination rendered below the article.',
        },
        {
          name: 'mobileHeaderTitle',
          type: 'string',
          description: 'Label displayed inside the mobile drawer trigger button.',
        },
        {
          name: 'mobileSheetTopSlot',
          type: 'ReactNode',
          description: 'Optional header slot inside the mobile navigation Sheet.',
        },
        {
          name: 'mobileSheetFooterSlot',
          type: 'ReactNode',
          description: 'Optional footer slot inside the mobile navigation Sheet.',
        },
        {
          name: 'mobileNavOpen',
          type: 'boolean',
          description: 'Controlled open state for the mobile navigation Sheet.',
        },
        {
          name: 'onMobileNavOpenChange',
          type: '(open: boolean) => void',
          description: 'Callback fired when the mobile navigation Sheet opens or closes.',
        },
        {
          name: 'hideMobileBar',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'Hides the built-in mobile drawer trigger bar when a parent topbar controls mobileNavOpen.',
        },
        {
          name: 'articleMetaProps',
          type: 'HTMLAttributes<HTMLElement> & Readonly<Record<`data-${string}`, string | undefined>>',
          description:
            'Additional attributes (such as Pagefind metadata) spread onto the <article> element.',
        },
        {
          name: 'footerSlot',
          type: 'ReactNode',
          description: 'Optional footer content rendered below pagination.',
        },
        {
          name: 'labels',
          type: 'DocsLayoutLabels',
          description:
            'Localized strings for openNavigation, closeNavigation, sidebarTitle, and tocTitle.',
        },
        {
          name: 'children',
          type: 'ReactNode',
          description: 'Main documentation article or page body.',
        },
      ],
    },
    {
      name: 'DocsSidebar',
      description:
        'Grouped sidebar navigation with per-instance Motion layoutId active rail and router-agnostic renderLink.',
      props: [
        {
          name: 'groups',
          type: 'readonly DocsSidebarGroup[]',
          description: 'Ordered sections containing sidebar navigation items.',
        },
        {
          name: 'currentHref',
          type: 'string',
          description: 'Active route path matched after normalizing trailing slashes.',
        },
        {
          name: 'renderLink',
          type: '(props) => ReactElement',
          description: 'Optional framework link renderer (e.g. TanStack Router Link).',
        },
      ],
    },
    {
      name: 'DocsToc',
      description:
        'IntersectionObserver-driven desktop table of contents with Motion active rail and mobile Collapsible variant.',
      props: [
        {
          name: 'entries',
          type: 'readonly DocsTocEntry[]',
          description: 'Heading id, text, and depth (2 or 3) entries.',
        },
        {
          name: 'variant',
          type: "'desktop' | 'mobile'",
          defaultValue: "'desktop'",
          description:
            'Renders sticky rail on xl screens or collapsible card on smaller viewports.',
        },
      ],
    },
    {
      name: 'DocsSearchDialog',
      description:
        'Modal combobox search dialog built on Rubric Dialog with keyboard navigation and safe URL normalization.',
      props: [
        {
          name: 'open',
          type: 'boolean',
          description: 'Controlled open state of the search dialog.',
        },
        {
          name: 'onOpenChange',
          type: '(open: boolean) => void',
          description: 'Callback fired when the dialog opens or closes.',
        },
        {
          name: 'onSearch',
          type: '(query: string) => Promise<readonly DocsSearchResult[]>',
          description: 'Async search provider returning ranked document results.',
        },
        {
          name: 'onNavigate',
          type: '(url: string) => void',
          description: 'Optional SPA navigation handler receiving a sanitized internal path.',
        },
      ],
    },
    {
      name: 'DocsBreadcrumbs',
      description:
        'Accessible breadcrumb trail with chevron separators and aria-current="page" leaf.',
      props: [
        {
          name: 'items',
          type: 'readonly DocsBreadcrumbItem[]',
          description: 'Ordered trail items; the final item sets href: null.',
        },
      ],
    },
    {
      name: 'DocsPagination',
      description: 'Previous/Next documentation cards with rel="prev" and rel="next" semantics.',
      props: [
        {
          name: 'prev',
          type: 'DocsPaginationItem | null',
          description: 'Previous page link or null.',
        },
        {
          name: 'next',
          type: 'DocsPaginationItem | null',
          description: 'Next page link or null.',
        },
      ],
    },
    {
      name: 'DocsTabs',
      description:
        'MDX-friendly tab switcher wrapping Rubric Tabs with keepMounted DocsTabItem panels.',
      props: [
        {
          name: 'items',
          type: 'readonly DocsTabOption[]',
          description: 'Ordered tab value/label definitions.',
        },
        {
          name: 'defaultValue',
          type: 'string',
          description: 'Initial tab value; defaults to items[0].value.',
        },
      ],
    },
    {
      name: 'DocsCard',
      description: 'Linked or static documentation feature card composed inside DocsCardGrid.',
      props: [
        {
          name: 'title',
          type: 'string',
          description: 'Card heading rendered as an h3 inside CardTitle.',
        },
        {
          name: 'href',
          type: 'string',
          description: 'Optional destination URL; wraps the card in an interactive link.',
        },
      ],
    },
    {
      name: 'DocsBadge',
      description:
        'Documentation status badge mapping note/tip/caution/danger onto Rubric Badge variants.',
      props: [
        {
          name: 'text',
          type: 'string',
          description: 'Badge label text.',
        },
        {
          name: 'variant',
          type: "'default' | 'note' | 'tip' | 'caution' | 'danger'",
          defaultValue: "'default'",
          description: 'Semantic documentation badge tone.',
        },
      ],
    },
    {
      name: 'Steps',
      description: 'Numbered vertical step list container powered by .rubric-steps CSS counters.',
      props: [
        {
          name: 'children',
          type: 'ReactNode',
          description: 'Ordered list (<ol>) whose list items automatically receive step numerals.',
        },
      ],
    },
    {
      name: 'ResponsiveTable',
      description:
        'Keyboard-focusable horizontally scrollable table wrapper with tabular numerals.',
      props: [
        {
          name: 'label',
          type: 'string',
          defaultValue: "'Scrollable table'",
          description: 'Accessible aria-label for the scrollable table region.',
        },
      ],
    },
    {
      name: 'ThemeSwitcher',
      description: 'DropdownMenu radio switcher for Light, Dark, and System theme preferences.',
      props: [
        {
          name: 'value',
          type: 'ThemePreference',
          description: 'Current theme preference (light | dark | system).',
        },
        {
          name: 'onValueChange',
          type: '(next: ThemePreference) => void',
          description: 'Callback fired when the user selects a theme option.',
        },
      ],
    },
    {
      name: 'normalizeSafeDocsUrl',
      description:
        'Strips control characters, blocks unsafe schemes (javascript:/data:), and normalizes trailing slashes and .html suffixes.',
      props: [
        {
          name: 'rawUrl',
          type: 'string',
          description: 'Untrusted URL string from search index results.',
        },
      ],
    },
    {
      name: 'renderSafeMarkedExcerpt',
      description:
        'Safely parses <mark> highlights into React elements without dangerouslySetInnerHTML.',
      props: [
        {
          name: 'rawHtml',
          type: 'string',
          description: 'Search excerpt string containing optional <mark> tags.',
        },
      ],
    },
  ],
  accessibility: {
    roles: [
      'navigation (DocsSidebar, DocsBreadcrumbs, DocsPagination, DocsToc)',
      'combobox & listbox (DocsSearchDialog)',
      'dialog (mobile navigation Sheet and DocsSearchDialog)',
    ],
    ariaNotes: [
      'DocsSearchDialog implements full ARIA combobox semantics with aria-activedescendant, live status updates, and XSS-safe excerpt rendering.',
      'DocsSidebar sets aria-current="page" and DocsToc sets aria-current="location" on active entries.',
    ],
    keyboard: [
      { key: 'ArrowUp / ArrowDown', behavior: 'Navigates search results inside DocsSearchDialog.' },
      {
        key: 'Enter',
        behavior: 'Opens the highlighted search result or activates focused navigation links.',
      },
      { key: 'Escape', behavior: 'Closes DocsSearchDialog or the mobile navigation Sheet.' },
    ],
    focusAndMotion: [
      'Sidebar active rail, TOC active rail, and search active bar animate with isolated layoutIds and RUBRIC_MOTION.snappy.',
      'Mobile Sheet supports swipe-to-dismiss and closes automatically when any anchor inside the drawer is clicked.',
    ],
    narrowScreenNotes: [
      'Collapses the desktop sidebar into a left Sheet drawer below lg and moves the TOC into a Collapsible card below xl.',
    ],
  },
};
