import { createFileRoute } from '@tanstack/react-router';
import { useEffect, type ReactElement } from 'react';
import { ThemeProvider, useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { getLazyDemoEntry } from '~/catalog/demos/loaders';
import type { DemoEntry } from '~/catalog/demos/types';
import { getCatalogItemBySlug } from '~/catalog/index';
import { parsePreviewSearch, type PreviewSearchState } from '~/lib/theme-init';

interface PreviewCanvasProps {
  readonly slug: string;
  readonly search: PreviewSearchState;
  readonly demoEntry?: DemoEntry;
}

function PreviewCanvasInner({ slug, search, demoEntry }: PreviewCanvasProps): ReactElement {
  const { setTheme } = useTheme();

  useEffect(() => {
    setTheme(search.theme);
  }, [search.theme, setTheme]);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    if (search.preset === 'paper') {
      root.setAttribute('data-preset', 'paper');
    } else {
      root.removeAttribute('data-preset');
    }
  }, [search.preset]);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    if (search.density === 'compact') {
      root.setAttribute('data-density', 'compact');
    } else {
      root.removeAttribute('data-density');
    }
  }, [search.density]);

  const item = getCatalogItemBySlug(slug);

  if (item === undefined || demoEntry === undefined) {
    return (
      <main className="flex min-h-svh w-full flex-col items-center justify-center gap-2 overflow-x-clip bg-background p-6 text-center text-foreground">
        <p className="font-mono text-xs text-muted-foreground">404</p>
        <h1 className="text-base font-semibold tracking-[-0.02em]">Preview not found</h1>
        <p className="text-sm text-muted-foreground">
          No interactive preview is registered for <code className="font-mono">{slug}</code>.
        </p>
      </main>
    );
  }

  const PrimaryDemo = demoEntry.primary;
  const isFullBleed = item.previewMode === 'iframe-always';

  return (
    <main
      className={cn(
        'min-h-svh w-full overflow-x-clip bg-background text-foreground',
        !isFullBleed && 'flex items-center justify-center p-6',
      )}
    >
      <PrimaryDemo />
    </main>
  );
}

export function PreviewCanvas({ slug, search, demoEntry }: PreviewCanvasProps): ReactElement {
  return (
    <ThemeProvider storage={null} initialTheme={search.theme}>
      <PreviewCanvasInner slug={slug} search={search} demoEntry={demoEntry} />
    </ThemeProvider>
  );
}

function PreviewRouteComponent(): ReactElement {
  const { slug } = Route.useParams();
  const search = Route.useSearch();
  const item = getCatalogItemBySlug(slug);
  const demoEntry =
    item !== undefined ? getLazyDemoEntry(item.slug, item.examples.length) : undefined;

  return <PreviewCanvas slug={slug} search={search} demoEntry={demoEntry} />;
}

export const Route = createFileRoute('/preview/$slug')({
  validateSearch: (raw) => parsePreviewSearch(raw),
  head: () => ({
    meta: [{ name: 'robots', content: 'noindex' }],
  }),
  component: PreviewRouteComponent,
});
