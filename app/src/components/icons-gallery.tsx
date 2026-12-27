'use client';

import { PlayIcon, RotateCwIcon, SearchIcon, TerminalIcon } from 'lucide-react';
import { useCallback, useMemo, useRef, useState, type ReactElement } from 'react';
import { CopyButton } from '@/components/rubric/docs/copy-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { AnimatedIconHandle } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';
import {
  ICON_ARCHETYPES,
  ICON_CATALOG_META,
  LUCIDE_ICONS_VERSION,
  type IconArchetype,
  type IconCatalogMeta,
} from '~/catalog/icons-meta';
import { ICON_CATALOG_ENTRIES } from '~/catalog/icons-registry';
import { IconDetailDialog } from '~/components/icon-detail-dialog';
import { SITE_ORIGIN } from '~/config/routes';

type PreviewMode = 'hover' | 'active';

const BUNDLE_INSTALL_COMMAND = `npx shadcn@latest add ${SITE_ORIGIN}/r/icons-lucide.json`;

function matchesIconQuery(meta: IconCatalogMeta, normalizedQuery: string): boolean {
  if (normalizedQuery.length === 0) {
    return true;
  }
  const haystack = [
    meta.name,
    meta.componentName,
    meta.archetype,
    meta.description,
    ...meta.aliases,
    ...meta.parts,
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(normalizedQuery);
}

export function IconsGallery(): ReactElement {
  const [query, setQuery] = useState('');
  const [activeArchetype, setActiveArchetype] = useState<IconArchetype | 'all'>('all');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('hover');
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const iconRefs = useRef(new Map<string, AnimatedIconHandle>());

  const filteredIcons = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return ICON_CATALOG_META.filter((meta) => {
      if (activeArchetype !== 'all' && meta.archetype !== activeArchetype) {
        return false;
      }
      return matchesIconQuery(meta, normalized);
    });
  }, [query, activeArchetype]);

  const registerRef = useCallback(
    (name: string) =>
      (handle: AnimatedIconHandle | null): void => {
        if (handle !== null) {
          iconRefs.current.set(name, handle);
        } else {
          iconRefs.current.delete(name);
        }
      },
    [],
  );

  const handleReplayAll = useCallback((): void => {
    for (const meta of filteredIcons) {
      iconRefs.current.get(meta.name)?.startAnimation();
    }
  }, [filteredIcons]);

  const selectedMeta = useMemo(
    () =>
      selectedName !== null
        ? (ICON_CATALOG_META.find((item) => item.name === selectedName) ?? null)
        : null,
    [selectedName],
  );
  const selectedEntry =
    selectedMeta !== null ? (ICON_CATALOG_ENTRIES[selectedMeta.name] ?? null) : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <TerminalIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <code className="truncate font-mono text-xs text-foreground sm:text-[0.8125rem]">
            {BUNDLE_INSTALL_COMMAND}
          </code>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href="https://miter.judexlabs.com/icons"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Pure-SVG recipes (lucide-static@{LUCIDE_ICONS_VERSION})
          </a>
          <CopyButton text={BUNDLE_INSTALL_COMMAND} label="Copy bundle install command" />
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-sm">
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder="Filter icons, aliases (trash-2), or parts..."
            aria-label="Filter icons"
            className="pl-8"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant={previewMode === 'hover' ? 'secondary' : 'outline'}
            size="sm"
            aria-pressed={previewMode === 'hover'}
            onClick={() => {
              setPreviewMode('hover');
            }}
          >
            Hover
          </Button>
          <Button
            type="button"
            variant={previewMode === 'active' ? 'secondary' : 'outline'}
            size="sm"
            aria-pressed={previewMode === 'active'}
            onClick={() => {
              setPreviewMode('active');
            }}
            className="gap-1.5"
          >
            <PlayIcon className="size-3.5" aria-hidden="true" />
            <span>Active</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReplayAll}
            className="gap-1.5"
          >
            <RotateCwIcon className="size-3.5" aria-hidden="true" />
            <span>Replay All</span>
          </Button>
        </div>
      </div>

      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label="Icon archetypes"
      >
        <Button
          type="button"
          variant={activeArchetype === 'all' ? 'default' : 'outline'}
          size="xs"
          aria-pressed={activeArchetype === 'all'}
          onClick={() => {
            setActiveArchetype('all');
          }}
        >
          All ({ICON_CATALOG_META.length})
        </Button>
        {ICON_ARCHETYPES.map((archetype) => (
          <Button
            key={archetype.id}
            type="button"
            variant={activeArchetype === archetype.id ? 'default' : 'outline'}
            size="xs"
            aria-pressed={activeArchetype === archetype.id}
            onClick={() => {
              setActiveArchetype(archetype.id);
            }}
          >
            {archetype.label} ({archetype.count})
          </Button>
        ))}
      </div>

      {filteredIcons.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
          No icons matched your filter. Try clearing the search query or selecting All archetypes.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filteredIcons.map((meta) => {
            const entry = ICON_CATALOG_ENTRIES[meta.name];
            if (entry === undefined) {
              return null;
            }
            const IconComponent = entry.component;
            return (
              <button
                key={meta.name}
                type="button"
                aria-label={`${meta.name} (${meta.archetype})`}
                onClick={() => {
                  setSelectedName(meta.name);
                }}
                onMouseEnter={() => {
                  if (previewMode === 'hover') {
                    iconRefs.current.get(meta.name)?.startAnimation();
                  }
                }}
                className={cn(
                  'group flex flex-col items-center gap-2.5 rounded-xl border border-border bg-card p-4 text-center transition-colors',
                  'hover:border-foreground/25 hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                )}
              >
                <div className="flex size-12 items-center justify-center rounded-lg bg-muted/50 text-foreground">
                  <IconComponent
                    ref={registerRef(meta.name)}
                    size={26}
                    strokeWidth={1.75}
                    active={previewMode === 'active' ? true : undefined}
                  />
                </div>
                <div className="flex w-full min-w-0 flex-col items-center gap-1">
                  <span className="max-w-full truncate font-mono text-xs font-medium text-foreground">
                    {meta.name}
                  </span>
                  <Badge variant="outline" className="font-mono text-[0.625rem] capitalize">
                    {meta.archetype}
                  </Badge>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <IconDetailDialog
        meta={selectedMeta}
        entry={selectedEntry}
        open={selectedMeta !== null && selectedEntry !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setSelectedName(null);
          }
        }}
      />
    </div>
  );
}
