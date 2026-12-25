import type { DocsSearchResult } from '@/components/rubric/docs/docs-search-dialog';
import type { DocsSidebarGroup } from '@/components/rubric/docs/docs-sidebar';
import type { DocsTocEntry } from '@/components/rubric/docs/docs-toc';
import { renderSafeMarkedExcerpt } from '@/components/rubric/docs/search-helpers';

interface SearchEntry {
  readonly id: string;
  readonly title: string;
  readonly badge: string;
  readonly url: string;
  readonly summary: string;
}

export const REGISTRY_URL = 'https://rubric.judexlabs.com/r/docs.json';

export const SIDEBAR_GROUPS: readonly DocsSidebarGroup[] = [
  {
    id: 'foundation',
    label: 'Foundation',
    items: [
      { label: 'Overview', href: '#overview' },
      { label: 'Tokens & Status', href: '#tokens' },
    ],
  },
  {
    id: 'components',
    label: 'Components',
    items: [
      { label: 'Controls & Forms', href: '#controls' },
      { label: 'Overlays & Motion', href: '#overlays' },
      { label: 'Data & Navigation', href: '#data-display' },
    ],
  },
  {
    id: 'blocks',
    label: 'Layer 2 Blocks',
    items: [{ label: 'Docs Kit', href: '#docs-kit' }],
  },
];

export const TOC_ENTRIES: readonly DocsTocEntry[] = [
  { id: 'overview', text: 'Overview', depth: 2 },
  { id: 'tokens', text: 'Tokens & Status', depth: 2 },
  { id: 'controls', text: 'Controls & Forms', depth: 2 },
  { id: 'overlays', text: 'Overlays & Motion', depth: 2 },
  { id: 'data-display', text: 'Data & Navigation', depth: 2 },
  { id: 'docs-kit', text: 'Docs Kit', depth: 2 },
];

export const UI_PRIMITIVES = [
  'alert',
  'badge',
  'button',
  'card',
  'collapsible',
  'dialog',
  'dropdown-menu',
  'input',
  'kbd',
  'popover',
  'radio-group',
  'scroll-area',
  'separator',
  'sheet',
  'skeleton',
  'switch',
  'table',
  'tabs',
  'textarea',
  'tooltip',
] as const;

const SEARCH_INDEX: readonly SearchEntry[] = [
  {
    id: 'style',
    title: '@rubric/style',
    badge: 'style',
    url: '#tokens',
    summary: 'Pure neutral OKLCH design tokens, compact density variables, and prose styles.',
  },
  {
    id: 'paper',
    title: '@rubric/theme-paper',
    badge: 'theme',
    url: '#tokens',
    summary: 'Warm paper light and obsidian dark preset with vermilion destructive accent.',
  },
  {
    id: 'controls',
    title: 'Controls & Forms',
    badge: 'ui',
    url: '#controls',
    summary: 'Button, Input, Textarea, Switch, RadioGroup, Kbd, Card, and Skeleton primitives.',
  },
  {
    id: 'overlays',
    title: 'Overlays & Disclosures',
    badge: 'motion',
    url: '#overlays',
    summary: 'Motion-bridged Dialog, Sheet, DropdownMenu, Popover, Tooltip, and Collapsible.',
  },
  {
    id: 'docs',
    title: '@rubric/docs',
    badge: 'block',
    url: '#docs-kit',
    summary: 'DocsLayout, DocsSidebar, DocsToc, CodeBlock, Callout, Steps, and DocsSearchDialog.',
  },
];

function escapeMarkup(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function buildMarkedSummary(summary: string, query: string): string {
  const escapedSummary = escapeMarkup(summary);
  const needle = query.trim().toLowerCase();
  if (needle.length === 0) {
    return escapedSummary;
  }
  const index = summary.toLowerCase().indexOf(needle);
  if (index < 0) {
    return escapedSummary;
  }
  const before = escapeMarkup(summary.slice(0, index));
  const match = escapeMarkup(summary.slice(index, index + needle.length));
  const after = escapeMarkup(summary.slice(index + needle.length));
  return `${before}<mark>${match}</mark>${after}`;
}

export function runStaticSearch(query: string): Promise<readonly DocsSearchResult[]> {
  const needle = query.trim().toLowerCase();
  const matches = SEARCH_INDEX.filter(
    (entry) =>
      entry.title.toLowerCase().includes(needle) ||
      entry.badge.toLowerCase().includes(needle) ||
      entry.summary.toLowerCase().includes(needle),
  );
  const results: readonly DocsSearchResult[] = matches.map((entry) => ({
    id: entry.id,
    title: entry.title,
    badge: entry.badge,
    url: entry.url,
    excerpt: renderSafeMarkedExcerpt(buildMarkedSummary(entry.summary, query)),
  }));
  return Promise.resolve(results);
}
