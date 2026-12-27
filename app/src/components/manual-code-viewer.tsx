'use client';

import { useEffect, useState, type ReactElement } from 'react';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { EnrichedCatalogItem } from '~/catalog/catalog-types';
import type { ManualFileHighlight } from '~/catalog/highlight-bundle-types';

const COLLAPSE_LINE_THRESHOLD = 18;

export interface ManualCodeViewerProps {
  readonly files?: readonly ManualFileHighlight[];
  readonly fallbackFiles: EnrichedCatalogItem['manualFiles'];
}

function getFileBasename(target: string): string {
  const parts = target.split('/');
  return parts[parts.length - 1] ?? target;
}

export function ManualCodeViewer({
  files,
  fallbackFiles,
}: ManualCodeViewerProps): ReactElement | null {
  const firstPath = files?.[0]?.path ?? '';
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setSelectedIndex(0);
    setExpanded(false);
  }, [firstPath]);

  if (files === undefined || files.length === 0) {
    return (
      <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-3.5 text-sm">
        <p className="text-muted-foreground">
          Copy the source files listed below from the compiled registry JSON:
        </p>
        <ul className="space-y-1.5">
          {fallbackFiles.map((file) => (
            <li key={file.path} className="min-w-0">
              <code className="block truncate rounded border border-border bg-background px-2 py-1 font-mono text-xs text-foreground">
                {file.target}
              </code>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const activeIndex = selectedIndex >= 0 && selectedIndex < files.length ? selectedIndex : 0;
  const activeFile = files[activeIndex] ?? files[0];
  if (activeFile === undefined) {
    return null;
  }

  const isCollapsible = activeFile.tokens.lines.length > COLLAPSE_LINE_THRESHOLD;

  return (
    <div className="min-w-0 space-y-3">
      {files.length > 1 ? (
        <div className="space-y-2">
          <p className="font-mono text-xs text-muted-foreground">{files.length} files</p>
          <div
            role="group"
            aria-label="Select source file"
            className="rubric-scroll flex flex-wrap gap-1.5"
          >
            {files.map((file, index) => {
              const isSelected = index === activeIndex;
              return (
                <Button
                  key={file.path}
                  type="button"
                  size="xs"
                  variant={isSelected ? 'secondary' : 'outline'}
                  aria-pressed={isSelected}
                  title={file.target}
                  onClick={() => {
                    setSelectedIndex(index);
                    setExpanded(false);
                  }}
                  className="font-mono"
                >
                  {getFileBasename(file.target)}
                </Button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="relative min-w-0">
        <CodeBlock
          data-title={activeFile.target}
          data-lang={activeFile.tokens.lang}
          tokens={activeFile.tokens}
          showLineNumbers
          className={cn('my-0', isCollapsible && !expanded && 'max-h-72 overflow-hidden')}
        />
        {isCollapsible && !expanded ? (
          <div className="pointer-events-none absolute inset-x-px bottom-px flex h-24 items-end justify-center rounded-b-lg bg-linear-to-t from-(--rubric-code-bg) via-(--rubric-code-bg)/90 to-transparent pb-3">
            <Button
              type="button"
              variant="outline"
              size="xs"
              aria-expanded={false}
              onClick={() => {
                setExpanded(true);
              }}
              className="pointer-events-auto bg-background"
            >
              Expand code
            </Button>
          </div>
        ) : null}
      </div>

      {isCollapsible && expanded ? (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            aria-expanded={true}
            onClick={() => {
              setExpanded(false);
            }}
          >
            Collapse code
          </Button>
        </div>
      ) : null}
    </div>
  );
}
