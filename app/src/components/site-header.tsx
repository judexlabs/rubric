'use client';

import { LayersIcon, MenuIcon, PaletteIcon, SearchIcon, SlidersHorizontalIcon } from 'lucide-react';
import { useCallback, type MouseEvent, type ReactElement } from 'react';
import { ThemeSwitcher } from '@/components/rubric/docs/theme-switcher';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { Separator } from '@/components/ui/separator';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { EcosystemSwitcher } from '~/components/ecosystem-switcher';
import { useSiteState } from '~/lib/site-state';

export const TOP_LEVEL_NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Design System', href: '/design-system' },
  { label: 'Components', href: '/components' },
  { label: 'Blocks', href: '/blocks' },
  { label: 'Icons', href: '/icons' },
  { label: 'Docs', href: '/docs' },
] as const;

const HEADER_NAV_ITEMS = TOP_LEVEL_NAV_LINKS.filter((item) => item.href !== '/');

function isNavItemActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function SiteHeader({
  pathname,
  onNavigate,
}: {
  readonly pathname: string;
  readonly onNavigate: (href: string) => void;
}): ReactElement {
  const { theme, setTheme } = useTheme();
  const { preset, togglePreset, density, toggleDensity, setSearchOpen, setMobileNavOpen } =
    useSiteState();

  const handleLinkClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, href: string): void => {
      if (!isPlainLeftClick(event)) {
        return;
      }
      event.preventDefault();
      onNavigate(href);
    },
    [onNavigate],
  );

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 w-full max-w-[88rem] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Open navigation menu"
            onClick={() => {
              setMobileNavOpen(true);
            }}
            className="lg:hidden"
          >
            <MenuIcon className="size-4" aria-hidden="true" />
          </Button>

          <a
            href="/"
            onClick={(event) => {
              handleLinkClick(event, '/');
            }}
            className="inline-flex items-center gap-2 font-semibold tracking-[-0.02em] text-foreground no-underline"
          >
            <LayersIcon className="size-4 shrink-0" aria-hidden="true" />
            <span>Rubric</span>
          </a>

          <EcosystemSwitcher
            currentProductId="rubric"
            locale="en"
            hrefOverrides={{ rubric: '/' }}
            className="hidden sm:inline-flex"
          />

          <Badge variant="outline" className="hidden font-mono text-[0.6875rem] xl:inline-flex">
            @rubric
          </Badge>

          <nav aria-label="Primary" className="ml-3 hidden items-center gap-1 lg:flex">
            {HEADER_NAV_ITEMS.map((item) => {
              const active = isNavItemActive(pathname, item.href);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={(event) => {
                    handleLinkClick(event, item.href);
                  }}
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
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label="Open search"
            onClick={() => {
              setSearchOpen(true);
            }}
            className="gap-2 text-muted-foreground"
          >
            <SearchIcon className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <Kbd className="hidden md:inline-flex">⌘K</Kbd>
          </Button>

          <Button
            type="button"
            variant={preset === 'paper' ? 'secondary' : 'ghost'}
            size="sm"
            aria-pressed={preset === 'paper'}
            onClick={togglePreset}
            className="hidden gap-1.5 sm:inline-flex"
          >
            <PaletteIcon className="size-3.5" aria-hidden="true" />
            <span>{preset === 'paper' ? 'Paper' : 'Neutral'}</span>
          </Button>

          <Button
            type="button"
            variant={density === 'compact' ? 'secondary' : 'ghost'}
            size="sm"
            aria-pressed={density === 'compact'}
            onClick={toggleDensity}
            className="hidden gap-1.5 md:inline-flex"
          >
            <SlidersHorizontalIcon className="size-3.5" aria-hidden="true" />
            <span>{density === 'compact' ? 'Compact' : 'Default'}</span>
          </Button>

          <Separator orientation="vertical" className="mx-0.5 hidden h-5 sm:block" />
          <ThemeSwitcher value={theme} onValueChange={setTheme} />
        </div>
      </div>
    </header>
  );
}
