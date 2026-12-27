import type { DocsSearchResult } from '@/components/rubric/docs/docs-search-dialog';
import { renderSafeMarkedExcerpt } from '@/components/rubric/docs/search-helpers';
import {
  COLOR_TOKENS,
  DENSITY_TOKENS,
  FORBIDDEN_PATTERNS,
  MOTION_SPECS,
  RESPONSIVE_RULES,
  TYPOGRAPHY_SPECS,
} from '~/catalog/design-system-data';
import { BLOCK_SCENES, COMPONENT_GROUPS } from '~/catalog/groups';
import { ICON_CATALOG_META } from '~/catalog/icons-meta';
import { CATALOG_ITEMS } from '~/catalog/index';

interface SearchDocument {
  readonly id: string;
  readonly url: string;
  readonly title: string;
  readonly badge: string;
  readonly summary: string;
  readonly keywords: string;
}

const GROUP_LABELS = new Map<string, string>([
  ...COMPONENT_GROUPS.map((group): readonly [string, string] => [group.id, group.label]),
  ...BLOCK_SCENES.map((scene): readonly [string, string] => [scene.id, scene.label]),
]);

const STATIC_SEARCH_DOCUMENTS: readonly SearchDocument[] = [
  {
    id: 'portal',
    url: '/',
    title: 'Rubric',
    badge: 'Portal',
    summary:
      'Standalone React UI registry built on Base UI, Motion, Tailwind CSS v4, and pure neutral OKLCH tokens.',
    keywords:
      'home portal rubric registry shadcn base-ui motion oklch neutral paper compact layer 1 layer 2 llms.txt markdown',
  },
  {
    id: 'design-system',
    url: '/design-system',
    title: 'Design System',
    badge: 'Foundation',
    summary:
      'All 21 semantic OKLCH color tokens, Neutral and Paper presets, typography and tabular-nums rhythm, density control heights, Motion springs, responsive contracts, and architectural invariants.',
    keywords: [
      'oklch tokens colors neutral paper obsidian typography inter jetbrains mono rubric-prose rubric-numeric tabular-nums density compact radii motion spring tween responsive overflow-x clip invariants forbidden',
      ...COLOR_TOKENS.map((item) => `${item.token} ${item.cssVar}`),
      ...TYPOGRAPHY_SPECS.map((item) => `${item.name} ${item.tokenOrClass}`),
      ...DENSITY_TOKENS.map((item) => item.token),
      ...MOTION_SPECS.map((item) => item.name),
      ...RESPONSIVE_RULES.map((item) => item.title),
      ...FORBIDDEN_PATTERNS.map((item) => item.pattern),
    ].join(' '),
  },
  {
    id: 'icons',
    url: '/icons',
    title: 'Animated Icons',
    badge: 'Icons',
    summary:
      'Browse 32 curated Motion-animated Lucide icon components distributed via @rubric/icon-<name> and @rubric/icons-lucide.',
    keywords:
      'icons animated motion lucide svg hover ambient replay trash-2 bell loader-circle volume-2 icon-motion icons-lucide',
  },
  {
    id: 'docs',
    url: '/docs',
    title: 'Documentation',
    badge: 'Guide',
    summary:
      'CLI setup with shadcn, ThemeProvider and compact density runtime, RubricMotionProvider, and deterministic Agent Markdown mirrors.',
    keywords:
      'docs documentation guide install cli setup shadcn pnpm npx bunx ThemeProvider RubricMotionProvider data-preset data-density llms.txt markdown mirror',
  },
];

const CATALOG_SEARCH_DOCUMENTS: readonly SearchDocument[] = CATALOG_ITEMS.map((item) => {
  const url = item.kind === 'component' ? `/components/${item.slug}` : `/blocks/${item.slug}`;
  const groupLabel = GROUP_LABELS.get(item.group) ?? item.group;
  const keywordParts = [
    item.slug,
    item.title,
    item.kind,
    item.group,
    groupLabel,
    item.scope ?? '',
    item.summary,
    ...item.apis.map((api) => api.name),
    ...item.examples.map((example) => example.title),
    ...item.registryDependencies,
    ...(item.bundledModules ?? []),
  ];

  return {
    id: `${item.kind}-${item.slug}`,
    url,
    title: item.title,
    badge: item.kind === 'component' ? 'Component' : 'Block',
    summary: item.summary,
    keywords: keywordParts.join(' '),
  };
});

const ICON_SEARCH_DOCUMENTS: readonly SearchDocument[] = ICON_CATALOG_META.map((meta) => ({
  id: `icon-${meta.name}`,
  url: '/icons',
  title: `${meta.name} (${meta.componentName})`,
  badge: 'Icon',
  summary: meta.description,
  keywords: [
    meta.name,
    meta.registryName,
    meta.componentName,
    meta.archetype,
    meta.defaultTrigger,
    ...meta.aliases,
    ...meta.parts,
  ].join(' '),
}));

const ALL_SEARCH_DOCUMENTS: readonly SearchDocument[] = [
  ...STATIC_SEARCH_DOCUMENTS,
  ...CATALOG_SEARCH_DOCUMENTS,
  ...ICON_SEARCH_DOCUMENTS,
];

function escapeHtmlText(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildMarkedSummary(summary: string, tokens: readonly string[]): string {
  const uniqueTokens = Array.from(
    new Set(tokens.map((token) => token.trim()).filter((token) => token.length > 0)),
  ).toSorted((left, right) => right.length - left.length);

  if (uniqueTokens.length === 0) {
    return escapeHtmlText(summary);
  }

  const pattern = new RegExp(uniqueTokens.map(escapeRegExp).join('|'), 'gi');
  let result = '';
  let lastIndex = 0;

  for (const match of summary.matchAll(pattern)) {
    const matchIndex = match.index;
    const matchedText = match[0];
    if (matchIndex === undefined || matchedText.length === 0) {
      continue;
    }
    if (matchIndex > lastIndex) {
      result += escapeHtmlText(summary.slice(lastIndex, matchIndex));
    }
    result += `<mark>${escapeHtmlText(matchedText)}</mark>`;
    lastIndex = matchIndex + matchedText.length;
  }

  if (lastIndex < summary.length) {
    result += escapeHtmlText(summary.slice(lastIndex));
  }

  return result;
}

function scoreDocument(doc: SearchDocument, query: string, tokens: readonly string[]): number {
  const titleLower = doc.title.toLowerCase();
  const urlLower = doc.url.toLowerCase();
  const summaryLower = doc.summary.toLowerCase();
  const haystack = `${titleLower} ${urlLower} ${summaryLower} ${doc.keywords.toLowerCase()}`;

  for (const token of tokens) {
    if (!haystack.includes(token)) {
      return 0;
    }
  }

  let score = 10;
  const slugSegment = urlLower.split('/').pop() ?? '';

  if (slugSegment === query || titleLower === query) {
    score += 100;
  } else if (titleLower.startsWith(query) || slugSegment.startsWith(query)) {
    score += 60;
  } else if (titleLower.includes(query) || urlLower.includes(query)) {
    score += 35;
  }

  if (summaryLower.includes(query)) {
    score += 15;
  }

  return score;
}

export async function runSiteSearch(query: string): Promise<readonly DocsSearchResult[]> {
  const normalized = query.trim().toLowerCase();
  if (normalized.length === 0) {
    return [];
  }

  const tokens = normalized.split(/\s+/).filter((token) => token.length > 0);
  if (tokens.length === 0) {
    return [];
  }

  const ranked = ALL_SEARCH_DOCUMENTS.map((doc) => ({
    doc,
    score: scoreDocument(doc, normalized, tokens),
  }))
    .filter((entry) => entry.score > 0)
    .toSorted((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }
      return left.doc.title.localeCompare(right.doc.title);
    });

  return ranked.map(({ doc }) => ({
    id: doc.id,
    url: doc.url,
    title: doc.title,
    badge: doc.badge,
    excerpt: renderSafeMarkedExcerpt(buildMarkedSummary(doc.summary, tokens)),
  }));
}
