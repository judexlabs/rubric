import { Outlet, createFileRoute, useNavigate, useRouterState } from '@tanstack/react-router';
import { useCallback, useEffect, type MouseEvent, type ReactElement, type ReactNode } from 'react';
import {
  DocsSearchDialog,
  type DocsSearchResult,
} from '@/components/rubric/docs/docs-search-dialog';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ThemeProvider } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { NotFoundView } from '~/components/not-found-view';
import { SiteFooter } from '~/components/site-footer';
import { SiteHeader } from '~/components/site-header';
import { SiteStateProvider, useSiteState } from '~/lib/site-state';

const MOBILE_NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Design System', href: '/design-system' },
  { label: 'Components', href: '/components' },
  { label: 'Blocks', href: '/blocks' },
  { label: 'Docs', href: '/docs' },
] as const;

async function emptySearch(): Promise<readonly DocsSearchResult[]> {
  return [];
}

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export const Route = createFileRoute('/_site')({
  component: SiteLayout,
  notFoundComponent: SiteNotFound,
});

function SiteNotFound(): ReactElement {
  return <NotFoundView />;
}

function SiteShellInner({
  pathname,
  onNavigate,
  children,
}: {
  readonly pathname: string;
  readonly onNavigate: (href: string) => void;
  readonly children: ReactNode;
}): ReactElement {
  const {
    preset,
    togglePreset,
    density,
    toggleDensity,
    searchOpen,
    setSearchOpen,
    mobileNavOpen,
    setMobileNavOpen,
    docsNavRegistered,
  } = useSiteState();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(!searchOpen);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [searchOpen, setSearchOpen]);

  const handleMobileLinkClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, href: string): void => {
      if (!isPlainLeftClick(event)) {
        return;
      }
      event.preventDefault();
      setMobileNavOpen(false);
      onNavigate(href);
    },
    [onNavigate, setMobileNavOpen],
  );

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:border focus:border-border focus:bg-background focus:px-3.5 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-ring"
      >
        Skip to content
      </a>

      <SiteHeader pathname={pathname} onNavigate={onNavigate} />

      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>

      <SiteFooter />

      <DocsSearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onSearch={emptySearch}
        onNavigate={onNavigate}
      />

      {!docsNavRegistered ? (
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetContent side="left" className="gap-5">
            <SheetHeader>
              <SheetTitle>Rubric</SheetTitle>
              <SheetDescription>Navigate the Rubric registry.</SheetDescription>
            </SheetHeader>

            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {MOBILE_NAV_LINKS.map((item) => {
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={(event) => {
                      handleMobileLinkClick(event, item.href);
                    }}
                    className={cn(
                      'rounded-md px-3 py-2 text-sm font-medium no-underline transition-colors',
                      active
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              <Button type="button" variant="outline" size="sm" onClick={togglePreset}>
                {preset === 'paper' ? 'Preset: Paper' : 'Preset: Neutral'}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={toggleDensity}>
                {density === 'compact' ? 'Density: Compact' : 'Density: Default'}
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      ) : null}
    </>
  );
}

export function SiteShell({
  pathname,
  onNavigate,
  children,
}: {
  readonly pathname: string;
  readonly onNavigate: (href: string) => void;
  readonly children: ReactNode;
}): ReactElement {
  return (
    <ThemeProvider>
      <SiteStateProvider>
        <SiteShellInner pathname={pathname} onNavigate={onNavigate}>
          {children}
        </SiteShellInner>
      </SiteStateProvider>
    </ThemeProvider>
  );
}

function SiteLayout(): ReactElement {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();

  const handleNavigate = useCallback(
    (href: string): void => {
      void navigate({ href });
    },
    [navigate],
  );

  return (
    <SiteShell pathname={pathname} onNavigate={handleNavigate}>
      <Outlet />
    </SiteShell>
  );
}
