import { LayersIcon, PaletteIcon, SearchIcon, SlidersHorizontalIcon } from 'lucide-react';
import { useCallback, useEffect, useState, type ReactElement } from 'react';
import { CopyButton } from '@/components/rubric/docs/copy-button';
import { DocsBreadcrumbs } from '@/components/rubric/docs/docs-breadcrumbs';
import { DocsLayout } from '@/components/rubric/docs/docs-layout';
import { DocsPagination } from '@/components/rubric/docs/docs-pagination';
import { DocsSearchDialog } from '@/components/rubric/docs/docs-search-dialog';
import { DocsSidebar } from '@/components/rubric/docs/docs-sidebar';
import { ThemeSwitcher } from '@/components/rubric/docs/theme-switcher';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { Separator } from '@/components/ui/separator';
import { TooltipProvider } from '@/components/ui/tooltip';
import { RubricMotionProvider } from '@/lib/motion';
import { ThemeProvider, useTheme } from '@/lib/theme';
import { REGISTRY_URL, runStaticSearch, SIDEBAR_GROUPS, TOC_ENTRIES } from './playground-data';
import { PlaygroundSections } from './playground-sections';

type PresetMode = 'neutral' | 'paper';
type DensityMode = 'default' | 'compact';

function RubricPreviewShell(): ReactElement {
  const { theme, setTheme } = useTheme();
  const [preset, setPreset] = useState<PresetMode>('neutral');
  const [density, setDensity] = useState<DensityMode>('default');
  const [activeHref, setActiveHref] = useState('#overview');
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (preset === 'paper') {
      root.setAttribute('data-preset', 'paper');
    } else {
      root.removeAttribute('data-preset');
    }
  }, [preset]);

  useEffect(() => {
    const root = document.documentElement;
    if (density === 'compact') {
      root.setAttribute('data-density', 'compact');
    } else {
      root.removeAttribute('data-density');
    }
  }, [density]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNavigate = useCallback((url: string): void => {
    const hashIndex = url.indexOf('#');
    const targetHash = hashIndex >= 0 ? url.slice(hashIndex) : '#overview';
    setActiveHref(targetHash);
    const targetId = targetHash.replace(/^#/, '');
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const toggleDensity = useCallback((): void => {
    setDensity((prev) => (prev === 'compact' ? 'default' : 'compact'));
  }, []);

  const togglePreset = useCallback((): void => {
    setPreset((prev) => (prev === 'paper' ? 'neutral' : 'paper'));
  }, []);

  const sidebarNode = (
    <DocsSidebar
      groups={SIDEBAR_GROUPS}
      currentHref={activeHref}
      renderLink={({ href, className, children, onClick, ...rest }) => (
        <a
          href={href}
          className={className}
          onClick={() => {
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
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 w-full max-w-[88rem] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <a
              href="#overview"
              onClick={() => {
                setActiveHref('#overview');
              }}
              className="inline-flex items-center gap-2 font-semibold tracking-[-0.02em] text-foreground no-underline"
            >
              <LayersIcon className="size-4 shrink-0" aria-hidden="true" />
              <span>Rubric</span>
            </a>
            <Badge variant="outline" className="hidden font-mono text-[0.6875rem] sm:inline-flex">
              v1
            </Badge>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="Open documentation search"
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

      <DocsLayout
        title="Rubric UI Registry"
        description="Standalone React 19 primitives and documentation blocks built on Base UI, Motion, Tailwind CSS v4, and pure OKLCH tokens."
        sidebar={sidebarNode}
        toc={TOC_ENTRIES}
        breadcrumbs={
          <DocsBreadcrumbs
            items={[
              { label: 'Rubric', href: '#overview' },
              { label: 'Playground', href: null },
            ]}
          />
        }
        mobileSheetTopSlot={
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={togglePreset}>
              {preset === 'paper' ? 'Preset: Paper' : 'Preset: Neutral'}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={toggleDensity}>
              {density === 'compact' ? 'Density: Compact' : 'Density: Default'}
            </Button>
          </div>
        }
        pagination={
          <DocsPagination
            prev={{ label: 'Overview', href: '#overview' }}
            next={{ label: 'Docs Kit', href: '#docs-kit' }}
          />
        }
        footerSlot={
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground">
            <span>MIT Licensed · Judex Labs · Self-hosted variable fonts</span>
            <span className="inline-flex items-center gap-2 font-mono">
              <span>{REGISTRY_URL}</span>
              <CopyButton text={REGISTRY_URL} label="Copy registry URL" />
            </span>
          </footer>
        }
      >
        <PlaygroundSections
          preset={preset}
          density={density}
          onPresetChange={setPreset}
          onDensityChange={setDensity}
          onOpenSearch={() => {
            setSearchOpen(true);
          }}
          onSelectSection={setActiveHref}
        />
      </DocsLayout>

      <DocsSearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onSearch={runStaticSearch}
        onNavigate={handleNavigate}
      />
    </div>
  );
}

export function App(): ReactElement {
  return (
    <ThemeProvider>
      <RubricMotionProvider>
        <TooltipProvider>
          <RubricPreviewShell />
        </TooltipProvider>
      </RubricMotionProvider>
    </ThemeProvider>
  );
}
