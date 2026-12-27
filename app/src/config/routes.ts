import { BLOCK_ITEMS, CATALOG_ITEMS, COMPONENT_ITEMS } from '../catalog/index.ts';

export const SITE_ORIGIN = 'https://rubric.judexlabs.com';

const COMPONENT_ROUTES: readonly string[] = COMPONENT_ITEMS.map(
  (item) => `/components/${item.slug}`,
);

const BLOCK_ROUTES: readonly string[] = BLOCK_ITEMS.map((item) => `/blocks/${item.slug}`);

const PREVIEW_ROUTES: readonly string[] = CATALOG_ITEMS.map((item) => `/preview/${item.slug}`);

export const ALL_MARKDOWN_ROUTES: readonly string[] = [
  '/',
  '/design-system',
  '/components',
  ...COMPONENT_ROUTES,
  '/blocks',
  ...BLOCK_ROUTES,
  '/icons',
  '/docs',
];

export const ALL_PRERENDER_ROUTES: readonly string[] = [
  ...ALL_MARKDOWN_ROUTES,
  ...PREVIEW_ROUTES,
  '/404',
];

const MARKDOWN_ROUTE_SET = new Set<string>(ALL_MARKDOWN_ROUTES);

function normalizeCanonicalPathname(pathname: string): string {
  if (pathname === '/') {
    return '/';
  }
  return pathname.replace(/\/+$/, '');
}

/**
 * Maps a canonical content pathname to its static Markdown mirror path.
 * Trailing slashes (except root `/`) are normalized before lookup; non-content
 * routes (`/preview/*`, `/404`, and unknown paths) return `null`.
 */
export function getMarkdownPathForRoute(pathname: string): string | null {
  const normalized = normalizeCanonicalPathname(pathname);
  if (!MARKDOWN_ROUTE_SET.has(normalized)) {
    return null;
  }
  return normalized === '/' ? '/index.md' : `${normalized}.md`;
}
