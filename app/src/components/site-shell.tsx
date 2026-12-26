'use client';

import {
  useCallback,
  useContext,
  useEffect,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { DocsSearchDialog } from '@/components/rubric/docs/docs-search-dialog';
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
import { EcosystemCatalogContext, EcosystemCatalogPanel } from '~/components/ecosystem-switcher';
import { SiteFooter } from '~/components/site-footer';
import { SiteHeader, TOP_LEVEL_NAV_LINKS } from '~/components/site-header';
import { STATIC_ECOSYSTEM_CATALOG } from '~/lib/ecosystem/catalog';
import { useEcosystemCatalog } from '~/lib/ecosystem/use-ecosystem-catalog';
import { runSiteSearch } from '~/lib/site-search';
import { SiteStateProvider, useSiteState } from '~/lib/site-state';

export { TOP_LEVEL_NAV_LINKS } from '~/components/site-header';

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function isTopLevelLinkActive(currentHref: string, href: string): boolean {
  return href === '/'
    ? currentHref === '/'
    : currentHref === href || currentHref.startsWith(`${href}/`);
}

export function DocsMobileSheetTop({
  currentHref,
}: {
  readonly currentHref: string;
}): ReactElement {
  const { preset, togglePreset, density, toggleDensity, setMobileNavOpen } = useSiteState();
  const ecosystemCatalog = useContext(EcosystemCatalogContext) ?? STATIC_ECOSYSTEM_CATALOG;

  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Primary mobile navigation" className="flex flex-col gap-0.5">
        {TOP_LEVEL_NAV_LINKS.map((item) => {
          const active = isTopLevelLinkActive(currentHref, item.href);
          return (
            <a
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-sm font-medium no-underline transition-colors',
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

      <div className="flex flex-wrap gap-1.5">
        <Button type="button" variant="outline" size="xs" onClick={togglePreset}>
          {preset === 'paper' ? 'Preset: Paper' : 'Preset: Neutral'}
        </Button>
        <Button type="button" variant="outline" size="xs" onClick={toggleDensity}>
          {density === 'compact' ? 'Density: Compact' : 'Density: Default'}
        </Button>
      </div>

      <div className="border-t border-border pt-3">
        <EcosystemCatalogPanel
          catalog={ecosystemCatalog}
          currentProductId="rubric"
          locale="en"
          hrefOverrides={{ rubric: '/' }}
          onNavigate={() => {
            setMobileNavOpen(false);
          }}
        />
      </div>
    </div>
  );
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
  const ecosystemCatalog = useContext(EcosystemCatalogContext) ?? STATIC_ECOSYSTEM_CATALOG;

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
        onSearch={runSiteSearch}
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
              {TOP_LEVEL_NAV_LINKS.map((item) => {
                const active = isTopLevelLinkActive(pathname, item.href);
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

            <div className="border-t border-border pt-4">
              <EcosystemCatalogPanel
                catalog={ecosystemCatalog}
                currentProductId="rubric"
                locale="en"
                hrefOverrides={{ rubric: '/' }}
                onNavigate={() => {
                  setMobileNavOpen(false);
                }}
              />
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
  const ecosystemCatalog = useEcosystemCatalog();

  return (
    <ThemeProvider>
      <SiteStateProvider>
        <EcosystemCatalogContext.Provider value={ecosystemCatalog}>
          <SiteShellInner pathname={pathname} onNavigate={onNavigate}>
            {children}
          </SiteShellInner>
        </EcosystemCatalogContext.Provider>
      </SiteStateProvider>
    </ThemeProvider>
  );
}
